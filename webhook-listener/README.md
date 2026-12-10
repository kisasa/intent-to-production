# webhook-listener

An always-on worker implementing the shaping tier of the Kisasa AI PM
pipeline, and the entry point into the development tier through the
specialist-dispatch lane. See [`../docs/design-ledger.md`](../docs/design-ledger.md)
for the design this code follows. It receives Linear webhooks, routes them to
the lane whose trigger matches, and runs that lane's agent function.

Three lanes (Intake, Specification, Decompose) run an Anthropic activation:
Claude reads and writes the tracker itself during the run, and reads the
product codebase itself for lanes that need it — both via MCP servers
attached to the Anthropic call. This worker declares no tools of its own for
those lanes; its own tracker writes are kept to a "working on it" comment
posted right before opening the Anthropic call, that same comment refreshed
in place every couple of minutes for however long the run actually takes and
deleted once the run ends cleanly, and a fail-fast error comment on failure
(`src/tracker-notifier.ts`). On a failed run the "working on it" comment is
left in place as a record of how long the run went before it failed.

The fourth lane, specialist-dispatch, calls no Anthropic activation at all —
it starts a Temporal workflow (`dispatch-worker/`) that dispatches a
specialist against the specialist-sandbox. See "The lanes and their
triggers" below.

```
Linear webhook ──▶ adapters/linear.ts   parse the payload into a TrackerEvent
                         │
                         ▼
                 swim-lane-routing.ts    which lane fires, first pass or follow-up?
                         │
                         ▼
                 agent-scheduler.ts      dedupe deliveries, debounce follow-up bursts
                         │
                         ▼
                 activation-runner.ts    assemble the prompt, pre-load evidence
                         │                attachments, attach MCP servers, post +
                         │                refresh "working on it", open the stream,
                         │                error-report
                         ▼
                    Claude ◀──MCP──▶ Linear   (comments, labels, child issues, and the
                         │                     one status move each checkpoint authorized)
                         ▼
                        GitHub   (read-only — Specification and Decompose only)
```

## The lanes and their triggers

Routing matches on **labels and status, not column position** — agents move
labels, humans move statuses. Each lane in `swim-lanes.ts` declares its own
first-pass trigger and the label(s) that mark its thread "awaiting a reply":

| Lane | Entity | First pass fires on | Follow-up fires on |
|---|---|---|---|
| Intake | Project | `ready for intake` applied while status = Backlog | human comment on the project while `ready for intake` is present |
| Specification | Issue (epic) | status enters Evaluation **and no** `spec:*` label exists yet | human comment while `spec:awaiting-architect`, `spec:awaiting-designer`, or `spec:awaiting-answers` is present |
| Decompose | Issue (epic) | `spec:resolved` applied | human comment while `eval:awaiting-answers` or `eval:awaiting-approval` is present |
| specialist-dispatch | Issue (story) | status enters `In Progress` **and** a `surface:*` label is present | — (no follow-up state; a dispatch either starts or it doesn't) |

`In Progress` is the tracker's literal status name — the state the framework
calls In-Process. It is engagement-specific tracker configuration, so it lives
in `src/lanes/specialist-dispatch.ts`, not in the framework vocabulary.
`spec:awaiting-answers` covers a question Specification asks before any API
map exists, when the architect/designer labels aren't up yet to route the
reply.

Specification's first-pass trigger is the one case gated on label *absence*
rather than presence; specialist-dispatch's is the symmetric case gated on
label *presence* via the same mechanism
(`requireLabelsPresentPrefix`/`requireLabelsAbsentPrefix` in
`swim-lane-routing.ts`) — both epics and stories are Issues sharing one status
workflow, so presence of a `surface:*` label is what tells the router
this is a story, not an epic, entering that status. The self-comment guard
(routing ignores the agent's own comments) applies only to comments — an
agent's own label change is exactly how one lane hands off to the next, and
must never be filtered.

Intake's follow-up is a comment on the project. Linear now sends a
`Comment` webhook for project comments, and `adapters/linear.ts`'s comment
branch already reads a comment's `projectId` and maps it onto the same
`comment_added` event the issue lanes get. A Project Update ("status update")
post is not a trigger: the adapter ignores it, so leave the webhook's Project
updates subscription off.

## Run it locally

However you deploy it, run **exactly one instance**, always on. The
scheduler's dedupe set and debounce timers live in process memory
(`agent-scheduler.ts`), so a second instance would split that state and fire
agents twice. An activation also keeps running for up to 30 minutes after the
webhook's HTTP response has returned, which rules out platforms that freeze or
stop a process once its request is answered. Everything below is local.

To run this service alongside `dispatch-worker`, a local Temporal server, and
real specialist containers on your Docker engine — the whole dispatch loop,
not just this one service — see [`docs/local-development.pdf`](../docs/local-development.pdf)
instead (source: [`docs/source/local-development.md`](../docs/source/local-development.md)).
What follows here is this service in isolation.

```bash
cp .env.example .env.development   # fill in the required values
npm install
npm run dev                        # reads .env.development, restarts on change
```

`npm start` runs the same server once, without watching, and reads `.env`
instead.

Then expose it so Linear can reach it:

```bash
cloudflared tunnel --url http://localhost:8787
```

Put the resulting `https://…/webhooks/linear` URL into a Linear webhook
(Settings → API → Webhooks), subscribed to Issues, Projects, and Comments.

`npm run test:unit` covers routing, the scheduler, the adapter's payload
parsing, and the dispatch trigger. Claude's own MCP calls to Linear happen
server-side, between Anthropic and Linear, so no local mock can exercise them.

### Standing the pipeline up incrementally

Rather than pointing straight at a real Linear workspace and a real Anthropic
key, `TEST_STAGE` lets you verify one rung at a time, with `LOG_LEVEL=trace`
on so each rung's decisions are visible:

1. `TEST_STAGE=accept` — POST a webhook payload and confirm it's verified,
   deduped, and parsed correctly. The response echoes the parsed event; the
   trace log shows signature check → dedupe → parse. Stops before routing.
2. *(next rung, not yet wired up)* — stop after the routing decision, before
   dispatch, to confirm the right lane and pass get picked.
3. *(next rung, not yet wired up)* — stop after an activation's prompt is
   assembled, before the Anthropic call, to review exactly what would be sent.

Unset `TEST_STAGE` (or any other value) runs the full pipeline.

## Logging

Every module logs through `createLogger(scope)` (`src/logger.ts`) instead of
calling `console.*` directly, so output is consistently `[scope] message` and
verbosity is controlled by one env var, `LOG_LEVEL` — `trace` < `debug` <
`info` < `warn` < `error`, default `info`.

- `info` is what you want for normal operation: webhook fires, activation
  starts, startup banner.
- `debug` adds per-run token counts and routine "no-fire" routing decisions —
  noteworthy, but too noisy to keep on by default.
- `trace` is the full play-by-play: every decision and move in one webhook
  delivery and whatever activation it causes — signature check, dedupe,
  parsed event fields, the routing match, the debounce decision (including a
  coalesce or supersession), prompt assembly, which MCP servers got attached,
  the raw Anthropic response shape, and the error-detection outcome.
- `warn`/`error` narrow further to problems.

Every delivery gets a short correlation id (`src/trace-id.ts`), carried via
`Logger.child(traceId)` from the moment the webhook lands all the way into
the activation it eventually causes — even across the debounce boundary,
where the id that survives is whichever reply last reset the timer. Set
`LOG_LEVEL=trace` and grep one id (e.g. `[decompose:a1b2c3d4]`) to reconstruct
one request's entire path through the system.

**Which build is running.** The image carries the commit it was built from
(`BUILD_COMMIT`, set by `.github/workflows/publish-images.yml`; `src/build-info.ts`). The startup
banner logs it, `GET /version` returns it, and every comment the listener
posts on the tracker ends with it. After a deploy, check `/version` against
the commit you meant to ship. A process started outside the image reports
`unknown`.

## Files

| File | Role |
|---|---|
| `src/server.ts` | HTTP endpoint: verify signature, dedupe, route, dispatch |
| `src/adapters/linear.ts` | The only file that knows Linear's payload shape; produces `TrackerEvent`s |
| `src/tracker-event.ts` | The tracker-agnostic event contract adapters produce |
| `src/swim-lane-routing.ts` | Pure function: event + lane registry → fire decision |
| `src/swim-lanes.ts` | The lane registry — trigger rules paired with each lane's agent function |
| `src/agent-scheduler.ts` | In-memory dedupe + per-entity debounce |
| `src/agent-lane.ts` | The `AgentLaneConfig` shape every lane's config satisfies |
| `src/lanes/{intake,specification,decompose}.ts` | Per-lane identity: agent file, skills, codebase access, templates, placeholders |
| `src/lanes/specialist-dispatch.ts` | The one lane exporting a plain `LaneConfig` directly (not `AgentLaneConfig`) — its `agent` starts a Temporal workflow, not an activation |
| `src/dispatch-trigger.ts` | Gathers a story's dispatch context, sets the specialist's turn budget (`resolveMaxTurns`: 80 turns × a tier multiplier × a size multiplier, read from the story's labels), starts `dispatchStoryWorkflow` on `dispatch-worker`'s task queue, posts an error comment and moves the story back to Todo on a malformed story or a start failure — the workflow never gets a chance to run its own equivalent for either case |
| `src/story-context.ts` | Reads a story's `branchName`, `surface:<name>` label(s), tier and size labels (`parseTier`/`parseSize`, for the turn budget), and parent epic (`id`/`branchName`) from Linear directly — this lane's own small GraphQL client, same pattern as `tracker-notifier.ts`. `parseSurfaces` extracts every `surface:`-prefixed label (a story may carry more than one); the surface vocabulary itself is open, so whether the epic actually recognizes a given surface is `dispatch-worker`'s `resolveSurfaces` to catch, not this parse |
| `src/move-story-to-todo.ts` | Best-effort: moves a story back to To-Do when `dispatch-trigger.ts` can't proceed, before any workflow starts — mirrors `dispatch-worker/src/activities/move-story-to-todo.ts`, no shared lib between the two packages |
| `src/temporal-client.ts` | This process's `@temporalio/client` connection for *starting* workflows — distinct from `dispatch-worker`'s own `NativeConnection`, which executes them |
| `src/prompt-assembly.ts` + `src/prompt-templates/*.md` | Template lookup, placeholder substitution, system-block assembly |
| `src/activation-runner.ts` | Generic runner: assembles the prompt, attaches the Linear MCP server (+ GitHub's for codebase-access lanes), posts + refreshes "working on it", makes the Anthropic call (resuming past a paused server-side MCP tool-call loop, up to `maxPauseContinuations`), error-reports |
| `src/activation-config.ts` | Shared token/content/timing limits, effort, the pause-continuation cap, and the attachment pre-load limits (link depth, token budget, upload lifetime) |
| `src/attachments/attachment-preload.ts` | Attachment pre-load for the lanes that read evidence (`attachmentScope` on the lane config): walks the evidence links, downloads each file, puts it in the request the way a desktop session would (PDF as a document, image as an image, text as text, anything else into the code execution sandbox), uploads each once to the Files API, and writes the manifest Claude reads. See "Attachments" below |
| `src/attachments/evidence-walker.ts` + `evidence-links.ts` | Which files: follows issue and document links (URLs and mention tags, never bare identifiers) from the project and its documents, or from the epic, plus the `design:asset` issue — up to `maxHops`, across projects |
| `src/attachments/linear-evidence-source.ts` | The walker's read-only GraphQL lookups and the authenticated file download |
| `src/attachments/attachment-classifier.ts` + `attachment-budget.ts` | Where each file goes: by content type, then the token budget — over-budget files go to the sandbox, never truncated |
| `scripts/preview-attachment-preload.ts` | Operator script: runs the real pre-load for a lane and entity and prints the manifest and token counts; `--call` also sends one read-only request in the exact activation shape. Local only, not in CI |
| `scripts/probe-attachment-preload.ts` | Operator script: the live probe that settled what the API docs don't say (download auth, `countTokens` and file sources, code execution alongside MCP, the sandbox input path). Local only, not in CI |
| `src/tracker-notifier.ts` | The app's own tracker writes, kept small: post/refresh the "working on it" comment (states when it'll time out, plus a one-line patience quip), delete it after a clean run, and the fail-fast error comment |
| `src/skills.ts` | Resolves skill names to `skills/<name>/<name>.md` |
| `src/logger.ts` | Scoped, leveled logging (`LOG_LEVEL`) — every module logs through this instead of `console.*` directly |
| `src/trace-id.ts` | Mints the per-delivery correlation id threaded through `Logger.child()` |
| `src/env.ts` | `envOr(name, fallback)` and `requireEnv(name)` — both treat an env var present but empty (the `.env.example` default shape) the same as unset; `requireEnv` fails startup instead of falling back |

## Attachments

Intake and Specification read evidence that is often a file — a screens PDF,
screenshots, canvas HTML, a brand guide. The tracker connector can only hand
Claude a file as base64 text, which Claude can't read and which overflowed the
context window on 2026-10-06 (one PDF, 1.6M tokens). So the runner pre-loads
those files into the request before the call:

| File type | Reaches Claude as |
|---|---|
| PDF | a `document` block — every page as text and as an image |
| PNG, JPEG, GIF, WebP | an `image` block |
| text (md, json, html, csv, svg, …) | a `document` block of plain text |
| anything else (docx, xlsx, pptx, zip, …), or any file over the budget | a file in the code execution sandbox, packed with the others into one `evidence.tar` that the manifest says to extract |
| a link that isn't an upload (a PR, a prototype) | a manifest line only |

**Which files.** Not every file in the project — a project that runs several
business-requirements documents accumulates every delivered epic's assets. The
walker follows the evidence links instead: from the intake request (Intake)
or the epic (Specification), plus the `design:asset` issue, three hops deep,
across projects. The intake request is the latest top-level comment on the
engagement whose first line starts `Intake request:`. It links only this
run's requirements document and evidence, so another document's evidence
stays out. An engagement with no request is walked from its content and every
document in it. Every list it reads (an issue's
attachments, a project's documents, the design-issue lookup) is followed to
its last page; the tracker returns 50 at a time. A closed issue (state type
completed or canceled) is skipped with everything it links to, since it is
delivered work, unless it carries the `evidence` or `design:asset` label. Links
still unfollowed when the walk reaches its 40-lookup ceiling are named in the
manifest.

**The sandbox.** The API refuses a request that adds more than 16 files to the
sandbox, so every sandbox file goes into one tar archive, uploaded as a single
file. The manifest gives the command to extract it.

**Budget.** 250K tokens of attachments in the prompt, no text file over 100K,
and up to 100 images (`activation-config.ts`), the API's limit. Past 20
images the API rejects any image over 3000 px a side, so a request that large
carries only the images under that limit, and stays at 20 when too few are.
PDFs don't count toward the 20 on the Anthropic API.

**Images.** An image whose long edge is over 2576 px, the most any current
model sees, is shrunk to it before it is sent, keeping its format and shape
(`attachments/image-fit.ts`, `sharp`). The API would shrink it anyway before
the model looked, so nothing is lost, and every shrunk image fits under the
many-image limit. The manifest says when an image was shrunk and from what
size. GIFs and images that can't be read are sent as they are.
Anything over goes to the sandbox and the manifest says why. The pre-flight
ceiling is 600K for system prompt, attachments and template together. It adds
each file's own measured cost to a count of the text, because the counting
endpoint refuses file sources and has its own request size limit.

**Memory.** Downloads run one at a time, capped at 50 MB per file and 150 MB
per activation, because every file sits in this process's memory until it is
uploaded. The task is small (1 GB in the current deployments) and shared by
every concurrent activation. A file over the cap is listed as not loaded, with
a note that a smaller export would load.

**Caching.** Each file is uploaded once to the Files API (expiring after a
day, so nothing is ever deleted) and reused across activations while it has
six hours left, keyed on a hash of its bytes. The request carries three cache
breakpoints: the system prompt, the attachment manifest, and the conversation
tail. The code execution tool is attached only when a file went to the sandbox,
since preloaded sandbox files are billed even if unused.

Run `scripts/preview-attachment-preload.ts` to see exactly what an activation
on a given project or epic would be handed.

## State

Canonical state lives in **Linear** — statuses, and the `ready for intake` /
`spec:*` / `eval:*` labels. The worker holds only ephemeral state in memory:
webhook dedupe, per-entity debounce timers, and the attachment upload cache
(a lost cache only costs a re-upload). Safe at one instance; back
those two maps with a shared store if you need multi-instance or
crash-survival — the function signatures in `agent-scheduler.ts` don't change.

## Not yet built

- **A second issue tracker.** The write path is Linear-specific (MCP) — a
  Jira or GitHub Issues adapter would need its own MCP server to reach the
  same architecture, not just a webhook parser. (GitHub is already wired in,
  but only as the read-only codebase MCP server for Specification/Decompose —
  that's a different role from GitHub Issues as a tracker.)
- **A local e2e harness** that can exercise Claude's MCP calls, not just the
  webhook-to-dispatch path.

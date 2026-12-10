# dispatch-worker

Hosts the Temporal workflow that dispatches a story to a specialist, and
launches the specialist as a one-shot container through a launcher — Docker
by default, or one an operator supplies (see "Specialist launcher" below).
The workflow is started by `webhook-listener`'s
`specialist-dispatch` lane (`webhook-listener/src/dispatch-trigger.ts`) when a
story enters `In Progress` — the tracker's literal name for the state the
framework calls In-Process.

Covers the design ledger's full "dispatch → wait for the specialist →
trigger CI → wait for the result → gate on human review → proceed" chain.
"Trigger CI" needs no code of its own — it already runs automatically once
the specialist opens a PR; "wait for the result" and "gate on human review"
are collapsed into one long-poll activity (step 8 below) rather than two,
since a red CI check isn't a terminal state either (a human can push a fix
and CI goes green later) — the only two states that actually end a story's
dispatch are merged and closed-without-merging. The same poll also notices a
"request changes" review and runs a revision round (see below).

## What it does

`workflows/dispatch-story-workflow.ts`, one workflow execution per story:

1. **Check dependencies** — reads the story's "Blocking dependencies" section
   (tightened format, see below) and confirms every named blocker is Done via
   Linear. Not ready → posts a comment naming which blocker isn't done, moves
   the story back to To-Do, and returns `{ outcome: "not-ready" }`.
2. **Resolve the surfaces** — `resolveSurfaces` reads the surface registry
   (the project's `Surfaces` document, with the epic's `Surfaces (override)`
   document layered on top), finds each of the story's surfaces, and requires
   them to share one repo and ref. Also yields each surface's directory and
   mandatory skills for the specialist.
3. **Create the story branch** — mechanical: reads the epic branch's current
   commit sha via the GitHub API and creates the story branch ref from it.
   An existing branch with no commits of its own is reused (a retried
   attempt is not an error). An existing branch that carries commits the epic
   branch doesn't have (`ahead_by > 0` on GitHub's compare endpoint — not a
   head comparison, since the epic branch moves as sibling stories merge) is
   work from an abandoned attempt, and the activity refuses it, naming the
   branch deletion as the remedy. A re-dispatch is a fresh start. It never
   rebases, re-parents, or deletes a branch.

   The tracker rebuilds a branch name from the issue's current title, so a
   rename moves the name while the branch cut under the old one stays put.
   When a branch isn't under the tracker's name, the step looks for the one
   branch whose name starts with the issue's identifier (`proj-10-`) and
   uses it: the epic branch is read from it, and an older story branch is
   reused and checked for abandoned work like any other. Several matches
   fail the dispatch and name them; none is a guess. The step returns the
   names it settled on, and every later step (the specialist's environment,
   the PR lookup, revision rounds) uses those.
4. **Dispatch the specialist** — starts its container through the worker's
   launcher, with an environment matching
   [`specialist-runner`](../specialist-runner)'s documented
   `dispatch-context.ts` contract, plus this worker's own `LOG_LEVEL`
   propagated down as one more variable — the specialist's verbosity follows
   whatever this worker was configured with, no separate setting to keep in
   sync.
5. **Wait for it** — polls the container, through the launcher, until it
   stops (long-running
   activity, heartbeats every poll — a specialist run can take a long time).
6. **Check for a PR — this is the outcome check.** Mechanically, via GitHub's
   own head/base filter, not a label and not the specialist's free-prose "PR
   & branch" completion-report line: a PR's existence *is* the outcome.
   Checks `open` first, then the single most recent `closed` PR for the same
   pair, trusting it only if it was actually merged — a merge that happens
   faster than this check must still read as complete. No matching PR →
   moves the story back to To-Do and returns `{ outcome: "no-pr" }`. Waiting
   on a dependency, blocked, or crashed all look the same to this workflow;
   the specialist's own comment on the story is the record of which one it
   was.
7. **Request the reviewer-of-record** on the PR (see below). If the mover
   can't be mapped to a GitHub login, posts a notice on the PR saying nobody
   was asked to review it, and that a "request changes" review from anyone
   with write access still dispatches the specialist.
8. **Watch the PR** — polls it (re-reading its current head sha every poll,
   so a force-push can't leave it tracking a stale commit), heartbeating a
   CI/status summary each poll, until one of three things happens:
   - **Merged** → posts "PR merged" on the story and returns
     `{ outcome: "complete" }`. The story's status is left for a human to
     move to Done.
   - **Closed without merging** → posts "PR closed without merging" on the
     story, moves it back to To-Do, and returns `{ outcome: "complete" }`
     with `merged: false`. The comment tells the developer to delete the
     story branch before re-dispatching, since step 3 refuses one carrying
     the abandoned attempt's commits.
   - **A new "request changes" review from a reviewer with write access** →
     runs a revision round, then goes back to watching.

## Revision rounds

When a reviewer with write access to the repository submits a GitHub "request
changes" review on the open PR, the workflow dispatches the specialist again
at the same story, branch and PR. `dispatch-story-workflow.ts` sets two constants:

- `REVISION_ROUND_CAP = 3` — at most three rounds per PR. Every round needs a
  human to submit a review first, so the loop can't run on its own; reaching
  the cap is a sign the story was mis-shaped, not a cost guard.
- `REVISION_MAX_TURNS = 25` — each round's turn budget, deliberately
  unrelated to the initial build's `resolveMaxTurns`. It is a scope fence:
  feedback that won't fit in it was a story change, not a review comment.

Changing either constant changes workflow control flow, so treat it as a
versioned change (`patched()`) if any dispatch is live.

**The trigger is an unactioned review, never the review state.** A
"changes requested" decision stays on the PR until the reviewer clears it,
so the workflow carries the id of the last review it acted on
(`afterReviewId`) and only a newer review counts. Keying on the state would
re-fire on every poll.

**Who may ask is the repository's own permission on the review's author, not
the mover's login.** For each unactioned review the poll reads
`GET /repos/{owner}/{repo}/collaborators/{login}/permission` and accepts
`admin` or `write` (GitHub folds `maintain` into `write` and `triage` into
`read` in that field). A review from anyone below that is ignored, logged once
per review (not once per poll), and remembered for the rest of the watch; a
failed permission read is asked again next poll rather than treated as a no.
The `GITHUB_TOKEN` therefore needs push access to read other users'
permissions, which the specialist's own account already has. Without the gate
a drive-by reviewer on a public repository could spend a specialist run and
put text in front of the specialist. Detection is
part of the existing poll rather than a GitHub webhook: the workflow is
already fetching this PR, and GitHub doesn't redeliver a failed webhook, so a
review submitted while the single-task listener is mid-deploy would be lost.

A round runs `dispatchSpecialist` with `REVISION_MAX_TURNS` and a `revision`
block (round, cap, PR number, review id), which `specialist-runner` passes to
the specialist as its revision-round assignment. The specialist reads the
review itself from the PR. The progress comment on the story is posted and
removed the same way as the first build (see below).

The app's own lines on the PR (`activities/pull-request-notice.ts`, wording in
`workflows/revision-notices.ts`) say that a round started, that it finished
with how many remain, that the rounds are used up, or that a round failed.
They never say what the specialist did — that is the specialist's own reply,
in the thread the review was left in.

- The "rounds used up" notice is posted as soon as the last round finishes,
  not when a fourth review arrives. After that the workflow keeps watching
  for merge or close only; the story stays In Progress, since a PR is still
  open.
- A round that fails posts the failure on the PR as well as the story (see
  the catch-all below), and the story moves back to To-Do.
- A mover with no GitHub login mapping gets no reviewer request, which step 7
  says on the PR up front. Revision rounds are unaffected: they are gated on
  write access, not on the mapping.

## Two tightened content formats — why they exist

Two pieces of data this workflow reads mechanically have a required format,
so a mechanical reader can trust them:

- **Blocking dependencies** (`skills/story-contract/story-contract.md`): each
  entry is its own line with the blocker's bare identifier as the first token
  (`- PROJ-42 — <title>`; the bullet marker is optional), so
  `activities/check-dependencies.ts` can extract it without depending on any
  particular wording after it.
- **Surface registry** (`agents/specification-agent.md`, step 1): where each
  surface lives is recorded as a fenced `surfaces` block in a Linear document
  — the project's `Surfaces`, optionally overridden per epic by
  `Surfaces (override)` — written by the agents, never typed by a human.
  `activities/surface-registry.ts` parses and merges it;
  `activities/resolve-surfaces.ts` reads the documents and resolves a
  story's surfaces.

## Env vars

| Var | Required? | Meaning |
|---|---|---|
| `TEMPORAL_HOST`, `TEMPORAL_NAMESPACE`, `TEMPORAL_TASK_QUEUE` | yes | The Temporal server and namespace to poll, and the queue `webhook-listener` starts workflows on |
| `TEMPORAL_API_KEY` | no | For a namespace that requires one, such as Temporal Cloud. A local dev server has no namespace auth |
| `TEMPORAL_TLS` | no | Defaults on. Only the literal `false` turns it off, for a local dev server |
| `GITHUB_TOKEN`, `LINEAR_AGENT_API_KEY` | yes | Used directly by the activities (branches, PRs, tracker reads and writes) |
| `REVIEWER_EMAIL_TO_GITHUB_LOGIN` | no | Reviewer-of-record's static Linear-email -> GitHub-login table, JSON object string. Unset or missing an entry skips the reviewer request for that dispatch; it does not affect revision rounds — see `activities/request-pull-request-reviewer.ts` |
| `LINEAR_API_URL` | no | Default `https://api.linear.app/graphql` |
| `LOG_LEVEL` | no | Default `info`. Also passed down to the specialist container |

The Docker launcher's own variables (`worker.ts` only — a custom entry file
configures its launcher however it likes):

| Var | Required? | Meaning |
|---|---|---|
| `SPECIALIST_IMAGE` | yes | Image each dispatch runs. Pulled once if the engine does not have it |
| `SPECIALIST_FORWARD_ENV` | no | Comma-separated names of this worker's own variables every specialist also gets — typically `ANTHROPIC_API_KEY,GITHUB_TOKEN,LINEAR_AGENT_API_KEY,FRAMEWORK_REPO,FRAMEWORK_REF,CLAUDE_MODEL,CLAUDE_EFFORT`. A named variable that is unset stops the worker at startup |
| `DOCKER_SOCKET_PATH` | no | Default `/var/run/docker.sock` |
| `SPECIALIST_DOCKER_NETWORK` | no | A user-defined network to attach each specialist to. Default: the engine's default bridge |

## Specialist launcher

The framework assumes nothing about where a specialist container runs.
`src/launchers/specialist-launcher.ts` is the whole contract: `launch` starts
one container with the dispatch's environment and returns an opaque handle,
and `describe` says whether the container behind a handle has stopped. The
workflow only ever carries the handle, so it never changes with the launcher.

`src/worker.ts` runs the worker with the Docker launcher
(`src/launchers/docker-launcher.ts`), which talks to the Docker Engine API over
its socket. It labels each container `itp.role=specialist` and
`itp.story=<id>`, and leaves exited containers in place, since `docker logs`
is the only record of a run that never reached the tracker. Clear them with
`docker container prune --filter label=itp.role=specialist`.

Mounting the engine socket into the worker gives it root-equivalent access to
that host. Run it where that is acceptable.

To run specialists somewhere else — a cloud container service, a Kubernetes
Job — write a `SpecialistLauncher` for that platform and an entry file that
builds it and calls `runWorker(config, launcher)` from `src/run-worker.ts`.
Build an image `FROM` the published dispatch-worker image that adds those two
files and points `CMD` at the new entry file. Every activity and the workflow
stay exactly as published.

## Reviewer-of-record

`dispatchStoryWorkflow`'s input carries `mover` — the tracker actor
`webhook-listener` read off the very webhook that moved the story to
In Progress (Linear's own `actor` field, present on every event kind, not
just comments). Once `findPullRequest` locates the specialist's PR,
`requestPullRequestReviewer` resolves `mover.email` through
`REVIEWER_EMAIL_TO_GITHUB_LOGIN` and requests that login as a GitHub
reviewer — preserving "the person who reviews decides when it gets written"
under app-driven dispatch.

The request itself is best-effort: a null `mover`, a missing mapping entry,
or a GitHub error never fails the workflow — the PR already exists and a
human is going to review it regardless. When no login resolves, the workflow
posts a notice on the PR saying nobody was asked to review it, so a PR nobody
was asked to review is not mistaken for one the pipeline forgot. The login is
not what starts a revision round: any reviewer with write access can.

## Never silent — `dispatchStoryWorkflow`'s own catch-all

`dispatchStoryWorkflow`'s entire body is wrapped in one try/catch. Any
unhandled failure — anticipated or not — calls `postDispatchFailed` once,
naming the real cause, and then re-throws so Temporal still records the
workflow as failed. Activities don't post their own failure comments; their
thrown messages are specific enough to reuse as-is. If the failure happened
during a revision round, the same message is also posted on the PR, since
that is where the person waiting on the round is reading.

`describeFailure` (`workflows/describe-failure.ts`) unwraps Temporal's own
activity-failure wrapping — the workflow only ever sees a generic "Activity
task failed" on the top-level caught error; the activity's real message
lives one level down, on `.cause` — so the posted comment says the same
specific thing a developer reading the raw Event History would see.

## Moving back to Todo — the next step is always the developer's

Every path through `dispatchStoryWorkflow` that ends with no specialist
running and no open PR to watch — dependencies not ready, no PR after the
specialist's run, a PR closed without merging, or the catch-all failure
above — also calls `moveStoryToTodo`. Status is human-moved in the forward
direction; a workflow that can't proceed hands the next move back to a
developer rather than leaving a story looking like work is still happening.

`moveStoryToTodo` (`activities/move-story-to-todo.ts`) is best-effort like
every other courtesy activity here: it resolves the story's team's "Todo"
status by name (`findStateIdByName`/`updateIssueState` in `tracker.ts` —
state ids are per-team, so this is a two-step lookup, not a literal), and a
missing/renamed status or a Linear error is logged and swallowed rather than
failing the dispatch outcome it's just trying to reflect. "Todo" is the
tracker's literal state name — the same engagement-specific category as
`specialist-dispatch.ts`'s own "In Progress", not the framework's "To-Do".

## Specialist-progress comment

The shaping tier's own courtesy comment (`webhook-listener/src/
tracker-notifier.ts` — "working on this," edited every couple of minutes,
deleted on a clean run), carried over to the specialist tier:
`postSpecialistStarted` posts once the specialist container is dispatched,
`awaitSpecialistTask` edits it in place every ~2 minutes with an elapsed-time
line while it polls, and `deleteSpecialistProgressComment` removes it once
the container exits — before the PR check that follows, so the specialist's
own completion report is the only thing left narrating what happened. The
same happens for each revision round.

None of the three ever throw. A failure to post/update/delete this comment
must never fail an otherwise-successful dispatch. It is left on the tracker
(not deleted) whenever `dispatchSpecialist` or `awaitSpecialistTask` itself
fails, as a trace of how long the run went.

## What this does NOT do

- **Does not advance the story's Linear status to Done on merge — by
  design.** Status is human-moved, always, and this workflow doesn't relax
  that for a seemingly-mechanical case. Its own job ends at "merged"; a human
  moves the story to Done, the same way `check-dependencies.ts`'s
  `stateType !== "completed"` check expects for every story that depends on
  this one. The consequence is deliberate: a dependent story's own dispatch
  waits until a human notices the merge and moves the status.
- No `dispatch:blocked` label — `check-dependencies.ts` posts a comment
  naming the incomplete blocker, but doesn't apply the label, since Linear's
  label-write API replaces an issue's entire label set and applying one
  correctly needs its current labels read first — a small subsystem not
  built for the marginal gain over a comment.
- Only `github` is a supported repo-base host — see
  `activities/create-story-branch.ts`.
- No epic-completion or BRD-closure orchestration (per-epic three-way
  sign-off, E2E execution, closing-epic E2E) — this is the per-story loop
  only. Epic completion is a human procedure for now; see
  [`docs/engagement-readiness.pdf`](../docs/engagement-readiness.pdf)
  (source: [`docs/source/engagement-readiness.md`](../docs/source/engagement-readiness.md)).

## Production bundling — `workflowBundle`, not `workflowsPath`

`workflowsPath` (bundling the workflow with webpack at Worker startup) is
fine for local development but the wrong choice for production per the
Temporal TypeScript SDK's own guidance — it's slow and repeats every time the
container starts. `scripts/build-workflow-bundle.mjs` pre-builds
`dist/workflow-bundle.js` once (the Dockerfile runs it at image build time,
not container start); `worker.ts` prefers that bundle when present and falls
back to `workflowsPath` only when running straight from source without a
build step.

## Testing

`workflows/dispatch-story-workflow.test.ts` runs the real workflow code
against a real (local, in-memory) Temporal test server —
`TestWorkflowEnvironment.createLocal()` plus a `Worker` with every activity
mocked — not just unit tests of the activities' own pure helper functions.
It covers the not-ready short-circuit, a specialist run that leaves no PR,
the full sequence ending in a merged PR (asserting both the returned result
and the exact call order), the catch-all failure, a PR closed without
merging, a revision round with its own turn budget and watermark, the round
cap, and the unmapped-reviewer notice. `createLocal()` over
`createTimeSkipping()`: this workflow has no workflow-level timers to skip
through (the only sleeps live inside `awaitSpecialistTask`'s and
`awaitPullRequestOutcome`'s activity code, invisible to the workflow
sandbox), so time-skipping buys nothing here.

`activities/await-specialist-task.test.ts` and
`activities/await-pull-request-outcome.test.ts` test the two activities that
call `heartbeat()`/`sleep()` from `@temporalio/activity` — both need a real
Activity Context to do anything (heartbeat emits an event only a Context
provides; `sleep()` is cancellation-aware and needs one to reject through).
They use `@temporalio/testing`'s `MockActivityEnvironment`: `env.run(fn,
...args)` runs `fn` inside a real Context, `env.on('heartbeat', ...)`
observes heartbeat calls, `env.cancel()` drives cancellation. Both cover
polling to their terminal state with the right heartbeat sequence, resolving
immediately when already terminal, and mid-poll cancellation actually
rejecting the activity. `await-pull-request-outcome.test.ts` also confirms a
failing CI conclusion on an intermediate poll doesn't end the loop, and
covers change-request detection: only a "request changes" review from an
author with write access counts, a refused review is judged once and a failed
permission read is asked again, only above the watermark, a merge wins over a
same-poll change request, and nothing is looked for once the cap is spent.
Each activity takes its own lookups as injected functions
(`DescribeTaskStatus` / `GetPullRequestState` / `GetChangeRequest`) rather
than constructing a client internally, specifically so tests can substitute
fakes — the same "explicit parameter, not read internally" discipline
`create-story-branch.ts` uses for its GitHub token.

`activities/create-story-branch.test.ts` covers the abandoned-work refusal:
a reused branch with no commits of its own passes, one carrying commits is
refused with the remedy named, and an unreadable comparison doesn't block
the story. It also covers renames: an epic or story branch found under its
old name by identifier, an identifier that only shares digits (`proj-10-`
against `proj-101-`) never matching, and several matches refused. `activities/find-pull-request.test.ts` tests `pickPullRequest`
only — the pure selection logic, not the fetch call around it, the same
"parse/select is pure and tested, the IO wrapper isn't" split as
`parseBlockingDependencyIds`. `workflows/revision-notices.test.ts` pins the
PR notice wording, including that none of them claims what the specialist
did.

Retry classification also matters, and isn't left to defaults everywhere:
permanent failures throw `ApplicationFailure.nonRetryable` rather than a
plain `Error` — a missing or malformed surface registry, or a surface it
can't resolve, in `resolveSurfaces`;
an unsupported host, a 4xx from GitHub, or an abandoned-work branch in
`createStoryBranch`; and an unreadable PR list in `findPullRequest` (no PR
at all is not a failure — it returns `null`, which is the `no-pr` outcome).
Temporal's default retry policy is generous (up to 100 attempts), and
retrying a config problem would just re-fetch and re-post the same failure on
every attempt. The short activities also get a domain-specific
`retry: { maximumAttempts: 3 }` in the workflow's `proxyActivities` call, so
a persistent failure against Linear, GitHub or the launcher surfaces as a failed workflow
rather than hammering those APIs for hours. `awaitPullRequestOutcome` gets
its own, much longer `startToCloseTimeout` (14 days, vs.
`awaitSpecialistTask`'s 4 hours) — a PR can sit unreviewed for days in a way
a specialist run never sits unfinished.

## Working with it

```bash
npm install
npm run typecheck
npm run test:unit
```

The Docker launcher also has an opt-in test against a real engine, which
pulls `busybox:1.36` and runs two short-lived containers:

```bash
ITP_DOCKER_TESTS=1 npx vitest run src/launchers/docker-launcher.integration.test.ts
```

```bash
npm run build:bundle       # writes dist/workflow-bundle.js
docker build -f Dockerfile .
```

The workflow tests above are real Temporal execution, just against a local
test server and mocked activities. A real end-to-end run — this worker, a
local Temporal server, and a real `specialist-runner` container launched on
your Docker engine against a real story — is the repo-root
`docker-compose.yml`; see
[`docs/local-development.pdf`](../docs/local-development.pdf) (source:
[`docs/source/local-development.md`](../docs/source/local-development.md)).

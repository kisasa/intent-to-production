# specialist-runner

Runs **the Specialist** — one generic developer definition
(`agents/specialist.md`) — against one story, in whichever surface(s) that
story is labelled with, in a one-shot container that `dispatch-worker`'s
launcher starts per dispatch. The automated replacement
for the human half of
[`docs/development-tier-dispatch.pdf`](../docs/development-tier-dispatch.pdf) —
same specialist definition, same MCP-driven orientation and hand-back, just
triggered by a dispatch instead of a developer pasting a prompt into
Claude Code.

What the specialist may write in is set by `SURFACES`, a comma-separated
list rather than a single value: a story may carry more than one `surface:`
label, all resolving to the same repo and ref, and this runner passes every
one of them through. How to build on each surface — selector strategy, ORM
patterns, test levels — is that surface's own `CONVENTIONS.md`, not this
package's concern.

**This doesn't execute the integration or E2E tests it writes.** The
specialist writes tests and opens a PR; this container is not assumed to be
able to run a privileged docker-compose stack, so a running-stack suite can't
execute here. The
decided design has a GitHub Actions workflow, triggered by the epic's own PR
into the BRD branch, stand up docker-compose and run them. That workflow is
deliberately parked: humans stand the BRD branch up after each epic's stories
merge, run the suite by hand, and sign the epic off in its thread before it
merges. See [`docs/engagement-readiness.pdf`](../docs/engagement-readiness.pdf)
(source: [`docs/source/engagement-readiness.md`](../docs/source/engagement-readiness.md))
for the procedure and `docs/design-ledger.md` for the decision.

A run also clones exactly one target repo (see Known gaps), so integration
testing is covered only *within* one repo — not an engagement whose backend
and frontend are separate GitHub repos that both need checking out.

## What it does

1. Reads its dispatch context from env vars (below) — nothing is handed to it
   beyond that, same as the manually-dispatched specialist.
2. Clones the framework repo (`agents/`, `skills/`) and the one target surface
   repo fresh, every run — see `src/workspace.ts`. Checks out the story branch
   the tracker already assigned; does not create or repair one.
3. Builds a system prompt from the specialist's own `.md` definition, the
   three framework skills every specialist reads (`story-contract`,
   `epic-writing`, `tracker-writing`), and the surfaces' mandatory skills
   from `SURFACE_SKILLS`, plus an initial user message naming the story,
   epic, branches, and surface(s). On a revision round (the `REVISION_*` vars below are set) that
   message is instead the revision assignment: which PR and review to answer,
   which round of how many, and to follow the definition's revision
   lifecycle. The review itself is not passed in — the specialist reads it
   from the PR.
4. Runs one [Claude Agent SDK](https://github.com/anthropics/claude-agent-sdk-typescript)
   session (`@anthropic-ai/claude-agent-sdk`) with the Linear and GitHub MCP
   servers attached, local Read/Write/Edit/Bash/Grep/Glob tools,
   `permissionMode: "bypassPermissions"` (unattended container, no human to
   approve tool calls), and an explicit model + effort (see below — never the
   SDK's own default).
5. Exits. **This runner reports no outcome.** The specialist's completion
   report is its own tracker write, through its own Linear MCP calls, and
   what `dispatch-worker` acts on is whether a PR exists afterwards. This
   process only guarantees the container doesn't hang and something is
   visible if it crashes before Claude gets a turn (see
   `src/tracker-fallback.ts`).

## Dispatch context — the contract for whoever calls this

`src/dispatch-context.ts` validates all of these at startup and fails fast
naming whatever's missing. Most come from `dispatch-worker/src/activities/
dispatch-specialist.ts`'s per-dispatch environment; `FRAMEWORK_REPO`/
`FRAMEWORK_REF` don't — the launcher supplies them from its own configuration
(the Docker launcher forwards `dispatch-worker`'s own values through
`SPECIALIST_FORWARD_ENV`), since which agents/skills repo and ref a
specialist run uses is a deployment-level setting, not something that varies
per story:

| Var | Required | Meaning | Set by |
|---|---|---|---|
| `STORY_ID`, `STORY_TITLE` | yes | The story | `dispatch-specialist.ts` (per dispatch) |
| `EPIC_ID` | yes | Parent epic | `dispatch-specialist.ts` (per dispatch) |
| `SURFACES` | yes | Comma-separated `surface:<name>` label(s) the story carries, e.g. `backend` or `web,e2e` | `dispatch-specialist.ts` (per dispatch) |
| `SURFACE_REPO` | yes | `org/name` on GitHub — the one repo this run writes to | `dispatch-specialist.ts` (per dispatch) |
| `SURFACE_PATHS` | no | Comma-separated directory per surface, same order as `SURFACES` (`/` for the root), from the surface registry. Defaults to `/` for each | `dispatch-specialist.ts` (per dispatch) |
| `SURFACE_SKILLS` | no | Comma-separated mandatory skills from the registry; resolved surface-repo `.claude/skills/` first, then the framework catalog, and inlined into the system prompt. A name that resolves nowhere fails the run before it starts | `dispatch-specialist.ts` (per dispatch) |
| `STORY_BRANCH`, `EPIC_BRANCH` | yes | Branch names the tracker already assigned | `dispatch-specialist.ts` (per dispatch) |
| `MAX_TURNS` | yes | Hard cap on Agent SDK turns — a session doesn't time out on its own. A first build gets `webhook-listener`'s `resolveMaxTurns` budget; a revision round gets a fixed 25 | `dispatch-specialist.ts` (per dispatch) |
| `REVISION_ROUND`, `REVISION_ROUND_CAP`, `PULL_REQUEST_NUMBER`, `REVIEW_ID` | revision rounds only | Set together or not at all; a partial set fails at startup. Their presence is the only thing that makes a run a revision round rather than a first build | `dispatch-specialist.ts` (per dispatch) |
| `FRAMEWORK_REPO` | yes | `org/name` on GitHub for the framework (agents/skills) repo | the launcher's configuration |
| `FRAMEWORK_REF` | yes | Git ref of the framework repo to clone | the launcher's configuration |

Plus, from the launcher's configuration the same way, the credentials
`ANTHROPIC_API_KEY`, `LINEAR_AGENT_API_KEY` and `GITHUB_TOKEN`, and the model
`CLAUDE_MODEL` and `CLAUDE_EFFORT` (both required, no default). Optional URL
overrides: `LINEAR_MCP_URL`, `GITHUB_MCP_URL`, `LINEAR_API_URL` (used by the
fallback-comment path and the evidence download). `WORKSPACE_ROOT` (default
`/workspace`) sets where the two repos are cloned.

## Evidence files on disk

Before the specialist starts, `src/evidence/evidence-download.ts` downloads
the epic's evidence into `<WORKSPACE_ROOT>/<run>/evidence/`, beside the surface
checkout and never inside it. These are the same files the Specification Agent
was handed: the epic, the issues it links to (three hops, across projects), and
the `design:asset` issue. It writes a `MANIFEST.md` there, and the assignment
message names that file. The specialist opens PDFs and images with its Read
tool, which shows them natively, and anything else with Bash. It never calls
the tracker connector's attachment tool, which hands a file over as base64
text. Caps: 50 MB per file and 150 MB per run. A file over either cap, or one
that fails to download, is listed as not downloaded. A walk that fails
outright is written into the manifest rather than failing the run. The walker,
link parser and Linear client mirror `webhook-listener/src/attachments/`; the
packages share no library.

`LOG_LEVEL` is set too, but it isn't part of `dispatch-context.ts`'s own
contract above — `src/logger.ts` reads it independently, same as every other
package's logger. `dispatch-specialist.ts` propagates `dispatch-worker`'s own
configured `LOG_LEVEL` down in the environment of every dispatch, so this runner's
verbosity follows the worker that launched it without a second setting to
keep in sync.

## Model and effort — always explicit, never the SDK's own default

`src/claude-config.ts` reads `CLAUDE_MODEL` and `CLAUDE_EFFORT` (validated
against the SDK's own `low`/`medium`/`high`/`xhigh`/`max`) and passes both to
every `query()` call. **Neither has a code-level default** — both go through
`requireEnv`, and an unset one fails the run at startup rather than falling
back. The values come from the `specialist-sandbox.claude-model` /
`.claude-effort` context keys.
Deliberately not left unset: an unset `model`/`effort` would silently track
whatever the Agent SDK's CLI default happens to be on a given build, drifting
the specialist's behavior out from under this codebase without a line
changing here. `webhook-listener/src/activation-config.ts` follows the same
rule: its `CLAUDE_EFFORT` is required too, with no code-level default.

A model can require a newer Claude Code than the one the pinned
`@anthropic-ai/claude-agent-sdk` bundles (SDK 0.3.N bundles Claude Code 2.1.N).
The run then fails at its first call, and the fallback comment on the story
names the Claude Code version that model needs; raising the SDK past it is the
fix.

## Local git and GitHub's MCP — which does what

Local git handles clone/checkout/commit/push (needed for real test execution,
and for verifying branch ancestry against actual history — a shallow clone
can't do that, which is why `workspace.ts` uses `--filter=blob:none` for the
surface repo instead of `--depth`). GitHub's MCP server is attached for
what local git without `gh` can't do: opening the pull request, and on a
revision round reading the review and replying in its threads.

## Playwright/Chromium support

The image installs Chromium's OS-level shared libraries
(`npx playwright@latest install-deps chromium`) at build time, as root,
before the runtime switch to `USER node`. They have to be baked in: the
specialist has no root access at runtime, and without them Chromium fails to
launch ("error while loading shared libraries"). The browser *binary* itself
is deliberately not baked in — a specialist downloads it fresh per run
(`npx playwright install chromium`) inside whichever surface repo's browser
test project it's working in, matching that project's own pinned
`@playwright/test` version rather than whatever was current when this image
was built. As the non-root `node` user, installing and launching
`chromium-headless-shell` against a `data:` URL works in the built image.

## Toolchains

The image carries `node`, `python3` + Poetry, and the .NET SDK, plus `git` and
`curl`. Versions are matched to the reference CI workflows rather than chosen
here, and verified in the built image as the runtime `node` user:

| | version | how it is pinned |
|---|---|---|
| Node | 22 | the base image, `node:22-slim` |
| Python | 3.11.2 | the base image's Debian release (bookworm), not an apt pin |
| Poetry | 2.4.3 | `POETRY_VERSION` build arg, installed via `pipx` |
| .NET SDK | 10.0.401 | `DOTNET_CHANNEL` build arg (`10.0`) |

Every surface's toolchain has to be in the image, because the specialist runs
the surface's existing unit tests, not only its own, in this same sandbox. A
surface whose toolchain is missing gets tests nobody ran before CI, so CI stops
being an independent check on the specialist's own green.

The two build args exist so an engagement can retarget the image without
editing the Dockerfile. Python is the deliberate exception: it comes from the
base image's Debian release, because an apt pin on top of that installs a
second interpreter and leaves `python3` meaning the wrong one. A surface
needing a different minor is a base-image decision.

### Extending the image

The framework does not know which tools a repository needs, and does not try
to: that is the deployment's to provide. A deployment whose surfaces need more
than this image carries builds its own image `FROM` this one, the same pattern
as an operator's own `dispatch-worker` image, and runs it for every dispatch:
`SPECIALIST_IMAGE` for the Docker launcher, or the task definition's image for
a launcher of your own. Nothing in the framework or the surface registry names
it.

One image per deployment, holding every tool any of its surfaces needs. Tools
sitting together in one image give the specialist no extra reach: its reach
comes from the credentials it is given and the repository it clones. A
repository's dev container, its CI workflows and any installer script it
carries are the usual list of what to add, and at which versions.

```dockerfile
# Pin this to the release your dispatch-worker runs.
ARG ITP_VERSION
FROM ghcr.io/kisasa/intent-to-production/specialist-runner:${ITP_VERSION}

USER root

# Terraform from HashiCorp's release archive. The signing key must match the
# fingerprint keybase.io/hashicorp publishes; it then verifies the signed
# SHA256SUMS the archive is checked against.
ARG TERRAFORM_VERSION=1.15.8
ARG HASHICORP_KEY_FINGERPRINT=C874011F0AB405110D02105534365D9472D7468F
RUN set -eux; \
    apt-get update; \
    apt-get install -y --no-install-recommends gnupg unzip; \
    rm -rf /var/lib/apt/lists/*; \
    arch="$(dpkg --print-architecture)"; \
    release="terraform_${TERRAFORM_VERSION}"; \
    base="https://releases.hashicorp.com/terraform/${TERRAFORM_VERSION}"; \
    work="$(mktemp -d)"; \
    cd "$work"; \
    export GNUPGHOME="$work/gnupg"; \
    mkdir -m 700 "$GNUPGHOME"; \
    curl -fsSL -o hashicorp.asc https://www.hashicorp.com/.well-known/pgp-key.txt; \
    gpg --batch --import hashicorp.asc; \
    gpg --batch --with-colons --fingerprint | grep -q "^fpr:::::::::${HASHICORP_KEY_FINGERPRINT}:"; \
    curl -fsSLO "$base/${release}_SHA256SUMS"; \
    curl -fsSLO "$base/${release}_SHA256SUMS.sig"; \
    curl -fsSLO "$base/${release}_linux_${arch}.zip"; \
    gpg --batch --verify "${release}_SHA256SUMS.sig" "${release}_SHA256SUMS"; \
    grep " ${release}_linux_${arch}.zip\$" "${release}_SHA256SUMS" | sha256sum -c -; \
    unzip -q "${release}_linux_${arch}.zip" terraform -d /usr/local/bin; \
    cd /; \
    rm -rf "$work"

# Terraform otherwise prints an "out of date" notice on each command, which
# the specialist reads as something to act on.
ENV CHECKPOINT_DISABLE=1

USER node
RUN terraform version
```

What an extension must keep:

- **End on `USER node`.** The specialist runs unprivileged, as this image does.
- **Install onto the `node` user's `PATH`,** meaning `/usr/local/bin` or a
  directory you add to `PATH` with `ENV`. A tool installed into root's home
  directory at build time is not there at run time.
- **Leave `NODE_ENV`, `WORKDIR` and `CMD` as they are.** `NODE_ENV=development`
  is what makes `npm` install a target repository's dev dependencies; see the
  comment in the `Dockerfile`.
- **Bake in no copy of `agents/` or `skills/`.** The runner clones them fresh
  for each run.
- **End the build by running what you added, as `node`.** A tool that fails
  to start then fails the build, not a dispatch.

Some needs are less obvious than a missing command:

- **A different Node major** replaces this image's Node rather than adding a
  second one, so `node` on the `PATH` is the one the repository declares; the
  runner then runs on it too. Copy `node`, `npm` and `corepack` from the
  official `node:<version>-bookworm-slim` image, removing the old `npm` and
  `corepack` directories first, because `COPY` merges into a directory. Run
  this package's own tests in the result before you rely on it.
- **An older .NET target** needs its runtime, not only an SDK that can build
  it. The .NET 10 SDK here builds a `net8.0` project, but the result will not
  start without the 8.0 runtime, so its tests fail to launch. Add the runtime
  with the same `dotnet-install.sh` and `DOTNET_ROOT` the `Dockerfile` uses.
- **A private package feed** can be configured in the image with its
  credential read from the environment at restore time, so that no secret is
  baked in. A NuGet `ClearTextPassword` of `%GITHUB_TOKEN%`, for example, uses
  the token the runner already receives.
- **A tool a repository's script installs for itself when missing,** such as
  an `npm install -g`, fails as the `node` user, so it belongs in the image.

### Locked-mode restore

The specialist restores from committed lock files and never resolves fresh
(`agents/specialist.md`, "Do the work"). The three ecosystems do not behave
alike, and the difference is worth knowing before trusting any of them:

| | no lock file | lock present, drifted |
|---|---|---|
| `npm ci` | fails | fails |
| `poetry check --lock` | fails | fails |
| `dotnet restore --locked-mode` | **silently passes** | fails `NU1004` |

Verified in the built image, all six cells. The .NET cell is the trap: with no
`packages.lock.json` the flag restores normally and reports success, so a
solution that carries no lock file gets a check that means nothing. Enabling it
for real needs `RestorePackagesWithLockFile` set in the target repo and the
resulting lock files committed — a change in that repository, not this one.

## Known gaps

- **The toolchain set is a default, not a promise.** Node, Python and .NET are
  here because the surfaces in front of this framework first used them. What a
  given deployment's surfaces need is that deployment's image to provide (see
  "Extending the image"); this image never learns which tools a repository
  declares. A tool the image lacks is found when a command fails, and the
  specialist reports what it could not run.
- **No Docker, deliberately, and not coming.** The specialist cannot assume
  whatever launches it grants privileged mode or a socket mount, which is why integration and E2E execution live in
  GitHub Actions (design ledger, "Integration and E2E run in GitHub Actions").
  A criterion that needs a running stack cannot be closed in this sandbox at
  any toolchain level — it needs a CI check or a human at a terminal.
- **No sibling-repo reads (parked).** `workspace.ts` clones only
  `SURFACE_REPO`. A full-stack epic's frontend story confirming the real
  backend contract, or integration tests spanning two repos, would need the
  app to know which sibling repos exist for a given epic — nothing does.

## Working with it

```bash
npm install
npm run typecheck
npm run test:unit
```

```bash
docker build -f Dockerfile .
```

`./smoke-test.sh` builds the image and verifies it against the claims this
file makes about it — the toolchain versions, the unprivileged runtime user,
the continued absence of Docker, and all six locked-restore cells. Local only,
deliberately not in CI: it needs a Docker daemon, and what it guards changes
only when someone edits the Dockerfile. Run it then. `--image <tag>` skips the
build and checks an image already built.

No live run is possible from this repo alone — it needs real credentials and
an actual story/epic/branch chain against a live target repo.

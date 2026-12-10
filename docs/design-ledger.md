# Design Ledger

The framework's settled design decisions, in one place, appended in date order
across every session since the first. This is the record the drafted artifacts
encode and the reference for future sessions. The earliest sections (through
"Guiding phrasing") are undated and were written in the first design session;
where a later entry superseded one, a note under its heading says where to
read on.

**This ledger records settled decisions only (added 2026-09-24).** It is not a
to-do list. A decision that needs a build is entered when the build lands; a
deferral is entered as a settled decision not to build yet, naming the
condition that would reopen it. Publication, admin and verification chores do
not belong here at all. The two "Open items" sections below are closed and kept
as history; see "The ledger stops keeping a to-do list" at the end of the file.

**Provenance contract (maintenance rule for this document):** every rule
entry preserves three things — the rule, the specific observation that forced
it (which run, which activation, what the agent or human actually did), and
what it superseded. The "why" is the expensive part: rules are re-derivable,
the failures that justified them are not. This ledger is the primary evidence
feed for the experience report — its core results section presents design
elements with the breakages that shaped them, and entries here should be
written so they can be lifted into that section with dates and sequence
intact.

**On the substrate the early entries were derived against (added 2026-08-03).**
The decisions below were worked out against a **framework-development sandbox** —
a tracker team and a synthetic engagement built to exercise the pipeline, not a
real client engagement and not a deliverable.

That is recorded because it is what forced several of the rules here. Read the
entries accordingly: an entry saying a rule was found while working through a
particular story is recording *what forced that rule*, which is exactly what the
provenance contract above asks for, and it stays. An entry treating a particular
issue as a milestone was a category error and has been rewritten — what matters
is the mechanism and the preconditions that made a first run possible, never
which ticket happened to carry it. When an observation is durable but its anchor
is not, state the finding; do not cite an identifier a reader cannot open.
(Superseded in part 2026-08-24 — see "The repository stops referencing anything
private." Entries from 2026-09-02 on were derived against a real engagement,
not the sandbox.)

---

## Entry tier

*Superseded in part.* The feature brief became the business-requirements document in "Ladder restructure" below, and the story band default is 3–15, not 3–10 ("Decompose's story band widens to 3–15," 2026-08-20).

- **Feature brief**: the business-intent artifact. PM-authored in a chat
  session using the org-level `feature-brief-writing` skill. Admits technical
  content as *evidence* (system context, API map) under ownership markers —
  the earlier "no technicals whatsoever" position was revised after review of
  the first-pass implementation.
- **Entry mechanics**: skill shapes the brief → creates the tracker project
  (brief as description, all session artifacts attached) → project rests in
  `Backlog`. The PM applies the `ready for intake` label — a human act, never
  the skill's.
- **Intake Agent** (new, fifth agent): wakes on Backlog + label; works the
  project comment thread as a team member; two states, `ask` / `slice`. On
  `slice`: posts the slice map (record, not proposal), creates one epic per
  slice at rest in Backlog drafted against `epic-writing.md` (dependencies as
  content, app-rendered), swaps label to `ready for eval`. **Draft status retired** (finding from the
  first full slice run: the Evaluation trigger is the status move, so Backlog
  is already inert — Draft was a gate in front of a gate). **Checkpoint
  added** (reversing the earlier no-checkpoint ruling, from the same run):
  the slice map posts as a proposal; approval authorizes creation AND the app
  moving epics into Evaluation — third instance of the human-act-authorizes/
  app-executes pattern. Rationale: (a) immutability makes post-creation
  revision expensive, so the cheap review moment is pre-creation; (b) per-
  epic human drags to Evaluation are unreliable, and the pipeline needs the
  transition to be consistent. The approval reply may name a subset to move
  now (rest stay in Backlog) — the sizing/metering decision survives, in the
  natural channel. Cost accepted: full approval fires N eval assessments
  immediately; bounded and self-metering thereafter (eval waits on human
  replies). (Amended 2026-09-02: in the first full run nobody named a subset
  and everything released; the approval now *names* the subset explicitly and
  the designer is a second reviewer at this checkpoint. See "Intake slices to
  the designer's areas.")
- **Release**: humans move epics `Draft` → `Backlog`/Evaluation one at a
  time, metering work against review capacity and cost.

## Slicing and sizing

- **Slicing** (where boundaries fall) is structural and machine-proposable.
  **Sizing** (how much to release, in what order) is human — always. The
  scarce resource is human review throughput, not developer capacity
  (developers are agents).
- **Per-slice readiness test**: the team's epic contract — anchored on its
  completion criteria — can be established without inventing facts beyond
  brief, attachments, and thread.
- **Cross-slice rules (invariant, in the agent)**: coverage, no overlap,
  merge-coherent one-directional dependency order.
- **Size bands (variant, in skills)** at both tiers, acting as tripwires: an
  overrun halts and routes upstream — an oversized epic evidences a wrong cut
  at intake; never split locally. Story tier default 3–10; epic tier unset
  until production data. Sprint-denominated sizing is retired.
- **Recorded human decisions are binding evidence; agents never re-ask
  them.** The skill records decisions (scoping choices, waived assumptions);
  agents honor them. A size overrun with a recorded PM decision to proceed
  slices with the record carried into the slice map; a bounce happens only
  when no decision exists in evidence. Requiring users to restate decisions
  in ritual phrases fights real behavior. (Refined across activations 1–2 of
  the parity test: activation 1 re-litigated the brief's recorded scoping
  decision — reclassified as a defect. ~6–7 epic-equivalents is the first
  empirical data point for the epic-tier band.)
- **Intake checks the brief against itself** before checking slices against
  the brief: status/note contradictions in the API map, DoD/scope claims
  without supporting rows. (Added after in-place editing during the brief's
  authoring window introduced exactly these — the predicted cost of the
  editing window, observed on the first run.)
- **`confirm` mechanism** (adopted from the first pass): machine drafts API
  map rows, only humans classify `existing`/`new`, unresolved rows block
  slicing. Uncertainty is a blocking artifact state with an owner.

## Control model

*Superseded in part.* Agents write the tracker themselves over MCP rather than submitting a verdict ("Write-path collapse" below). Humans still move statuses forward; the dispatch workflow moves a story back to To-Do itself ("Moving back to Todo," 2026-08-07).

- Two primitives, uniform across tiers: **status** (gates; human-moved at
  shaping tiers) and **label** (signals; agent-moved).
- **Gates are budget control as much as quality control** — every agent
  invocation spends; automating a gate makes the spend decision silently.
- **Agents move labels; humans move statuses; humans delete.** Enforced
  structurally: agents have no tracker mutation tools at all — they submit a
  verdict, and the app executes the permitted actions. Refinement from
  reconciling the first-pass code: **the app may execute a status transition
  a human act explicitly authorized** (checkpoint approval → move to To-Do),
  provided the checkpoint states what approval authorizes. Corollary: the
  whitelist protects against agent overreach but not against app code
  drifting from the control model — the first-pass applyShaped moved statuses
  while three layers of its own documentation said it never would. App-side
  compliance needs its own audit.
- Comments at rest accumulate free as context; agent attention is what a
  label/status act purchases. Replies wake the owning agent only in active
  states.

## Immutability

*Superseded in part.* Nothing is single-authored by the app from a verdict any more; see "Write-path collapse" below.

- **Immutability demoted from cornerstone to scoped discipline** (the architect,
  after live testing — every contact between freeze-as-law and real behavior
  ended with the law retreating; detection proved worth more than
  prohibition). What remains binding: agents never edit or delete bodies
  (vocabulary-enforced — auditability); derived content is single-authored by
  the app from verdicts. What is now advisory: humans edit their artifacts
  freely at any point; coherence is maintained by detection — self-consistency
  checks at agent activations, app flags on post-handoff edits to artifacts
  with live downstream output. Corrections-at-source and regenerate-over-
  debug survive as craft guidance for machine-generated output. Wrap's
  separate-record constraint survives, rejustified: intent and outcome stay
  separate artifacts so drift is visible — not because mutation is forbidden.
  White paper: principle removed from Part One (now seven); mechanics live in
  Part Two as "Revision mechanics."
- Corrections enter at the most upstream artifact that is wrong; blast radius
  is everything generated downstream; humans delete, agents regenerate
  through the normal gates.
- Typos/formatting never trigger regeneration — primary consumers are
  models, which read through cosmetic defects.
- Wrong-size decomposition routes back to the intake thread and regenerates;
  no manual splits.

## Layering (replaces "forging")

*Superseded in part.* The app no longer executes structured actions or enforces whitelists; see "Write-path collapse" below. The three-layer split itself stands.

- **App** — deterministic: tracker adapter, event routing on status+label,
  executes structured actions, enforces whitelists.
- **Agents** — invariant judgment: lifecycles, slicing rules, size-check
  behavior, evidence discipline, action vocabularies. Ship as-is; teams told
  not to modify; whitelist holds regardless.
- **Skills** — variant judgment: definitions of well-formed and done,
  templates, defect tables, band values. Fork-and-adapt; maintained via the
  weekly exemplar review.
- Sorting rule when opinion/operation intuitions conflict: **variant vs.
  invariant**.
- "Forging" retired entirely as vocabulary. Old principles 5 and 9 restate
  in layered terms: drop-in *skills* won't do; what drifts is skills.

## Roster after this session

*Superseded.* This is the first session's roster and none of it is current. The Evaluation Agent split into Specification and Decompose ("Ladder restructure" below); the four specialists collapsed into one ("Specialist types collapse into surfaces," 2026-08-08); the Testing and Code Review agents were retired (2026-08-03); `feature-brief-writing` became `business-requirements-writing` and `story-decomposition` was deleted (2026-09-02).

**Agents (5, invariant):** Intake (new) · Evaluation (amended: story-tier
size check, route-back) · Specialists ×4 (unchanged) · Testing (unchanged) ·
Code Review (unchanged).
**Skills (4, variant):** feature-brief-writing (new) · epic-writing (amended:
second consumer, criteria anchor) · story-decomposition (amended: bands,
sprint language out) · story-contract (unchanged).
**Parked, post-production, need-driven:** audit pass; wrap/reconciliation
(one banked constraint: it produces a separate record, never mutates the
brief).

## Reconciliation with first-pass code (Evaluation runner)

*Superseded.* This audits code that no longer exists. The app stopped rendering from a verdict ("Write-path collapse" below); tracker-native blocked-by relations were added alongside the parsed section ("Dependencies gain a relation," 2026-09-17); the test taxonomy moved into each surface's conventions spec (2026-08-08); `tier` feeds the specialist's turn budget (2026-08-10); the story band is 3–15 (2026-08-20).

- Evaluation Agent definition merged: field-tuned original as base (state
  detection, placement guidance, worked examples, PASS flag) + settled
  amendments (size band w/ upstream routing + recorded-decision override,
  dual consumers, evidence discipline incl. never-re-ask, cosmetic-defect
  rule, explicit-authorization checkpoint copy). New Example 6 covers the
  size bounce.
- Dependencies: `dependsOnIndex` (nesting — a tree) replaced by `dependsOn`
  arrays; children created flat under the epic. **The graph is content, not
  tracker structure**: the app renders each story's "Blocking dependencies"
  section from the verdict (single source — the agent never hand-writes it)
  and honors it at specialist run time via the payload's dependency status.
  No tracker-native relations — portable across trackers, auditable in the
  artifact. No new TrackerApiClient method needed. Applied at both tiers:
  `set_blocking_relation` removed from Intake's action vocabulary; slice
  dependencies live in the slice map and each epic's app-rendered section.
- Question policy converged to field-tuned form: one question per concern,
  small batches of independent questions permitted — serializing independent
  asks spends activations on ceremony. Applied to Evaluation and Intake both.
- `size`/`tier` absorbed into story-contract as assignment metadata; `tier`
  documented as per-story execution-model routing (cost control per story) —
  verify against app routing code.
- Code revisions in `code/` are design-accurate but untested — Claude Code
  validates against the real TrackerApiClient before deploy.
- **Test taxonomy settled** (from the first live decomposition, which produced
  zero test stories and exposed a latent stage-vs-story contradiction): unit
  tests are intrinsic to implementation stories — the specialist writes them
  during development, where context is richest; a story without passing unit
  tests is not complete. Dedicated test stories exist only for cross-story
  verification: integration tests (Tests Specialist, reoriented) and E2E
  flows (E2E Specialist), late in the graph, blocked by what they verify,
  counted against the band. The per-story "notify the Tests Specialist"
  stage chain is retired.
- **Blocked-by entries carry issue identifiers, linked** — app renders them
  in dependency order so blocker IDs exist at render time; tracker auto-
  linking makes each entry one click from the blocker. Client TODO:
  createChildIssue returns identifier.
- **Codebase anchors required in stories drafted with repo access** — "follow
  the existing pattern" must name where the pattern lives (paths, components,
  routes). From the architect's developer-eyes review of the first decomposition:
  abstract stories strand whoever picks them up. Note: story quality for the
  execution tier remains unvalidated until a specialist runs against the real
  repo — the shaping tier can only maximize the context specialists receive;
  the proof is a reviewed diff, and that is the next phase (Claude Code).
  Also noted: PROJ-13's epics predate the evidence-pointer chain, so its
  stories carry no pointers — the chain only exists for briefs sliced after
  today; first empirical story-band datum: a coherent 5-section epic at 12
  stories under the new taxonomy suggests the 3–10 default is stale
  (calibrated pre-taxonomy).
- **Evidence pointers extended to the story tier** (third appearance of the
  evidence-reachability finding): stories with user-facing surfaces name
  their anchoring artifacts; for UI work the prototype screenshot is the
  spec. Chain: brief inventory → slice map → epic Evidence section → story
  pointers → app resolves into specialist payloads (integration-list item
  for the payload assembler).

## White paper restructure

*A publication plan, not a framework decision.* Kept as the first session recorded it; its progress is not tracked in this ledger. Hosting is AWS Fargate, not the stack named below ("Hosting the listener," 2026-08-04), and the client-content audit and license are done (2026-08-24).

- Started over. **Reference register**: the paper argues, articles narrate.
  No running example, no breakage narrative in the paper — exhibits (redacted
  real artifacts) yes, story no. TaskTango dropped.
- **Part One** generic (problem, vocabulary, eight principles, workflow as
  statuses — lanes and statuses acknowledged as one primitive). **Part Two**
  fully specific (Linear/Railway/Hono/Claude; layering, entry mechanics,
  `confirm`, slicing, immutability, execution tiers; §11 as scope-not-
  confession). **Part Three replaced by a public repo** at a pinned tag —
  paper references `v1.0`, default branch lives on; commit history is the
  public maintenance record. Repo includes the app (invariant-enforcement
  claim must be inspectable); needs client-content audit and license
  decision.
- Six companion articles inventoried (entry problem, first pass
  retrospective, first regeneration, gates-as-budget, `confirm`, size bands),
  each linking into the paper section that formalizes it.
- Publication still gated on the production run; in this register the run
  contributes exhibits and §11 material — the argument drafts now.

## Ladder restructure — tiers, vocabulary, and the Specification Agent

*Superseded in part.* Decompose loads skills now (`epic-writing`, `story-contract`, `tracker-writing`), so the "loads no skill" statements below no longer hold (2026-09-02).

Prompted by a PM's-eye review of the first business-requirements draft: the
API map was too deep too soon — a PM does not know the codebase and cannot
classify endpoints. Research into PM practice (practitioner consensus, not
empirical) confirmed the fix and revealed the pipeline is reinventing the
BRD→PRD→functional-spec ladder, with agents at the translation seams.

Settled:
- **"Feature brief" renamed "business requirements."** Rename only (skill,
  label, prose — not load-bearing in the app). Sets the right expectation:
  pure intent, no how. Aligns to the literature's BRD rung.
- **The brief becomes pure PM intent.** No technical content at all — no
  endpoints, models, or backend judgments. The API map is REMOVED from it.
- **Capability map replaces the API map in the requirements doc.** Same
  confirm spine, PM-level: machine drafts capabilities (what a user can do),
  born `confirm`; only the PM resolves in/out of scope (a decision the PM
  genuinely owns); unresolved capabilities block slicing.
- **New Specification Agent** — first agent inside the Evaluation status.
  Reads the codebase, translates the epic's capabilities into an API map
  (functional-spec content), and checkpoints it to the ARCHITECT (not the PM
  — existence is a codebase judgment). Carries the confirm discipline
  invariantly; loads a team-variant `api-map-writing` skill for format.
  Resolved via `spec:awaiting-architect` → `spec:resolved` label swap.
- **Evaluation Agent renamed "Decompose Agent"** — "Evaluation" now names a
  status hosting multiple agents, so the agent name collided. Decompose is a
  pure invariant agent: loads NO team-forked skill (its judgment — boundaries,
  dependency sequencing, size band — is universal); reads epic-writing and
  story-contract as specs, and the resolved API map as technical ground truth.
  Wakes on `spec:resolved`.
- **Spec is strictly upstream of decompose.** The whole split rides on labels
  inside the existing Evaluation status — NO new status type (the architect's
  constraint: six status types is enough). Sequence: epic enters Evaluation →
  Specification drafts API map → architect resolves (label) → Decompose cuts
  stories → PM approves → To-Do.
- **Not every agent loads a skill.** Sharpens "skills vary, agents don't":
  agents hold invariant judgment and load skills only for parts that vary;
  Decompose has none, so loads none. It is the clean example that makes the
  variant/invariant split legible.
- **Vocabulary mapping for the paper:** conventional PM words name DOCUMENTS
  (BRD, PRD, functional spec); the pipeline names TRACKER OBJECTS and the
  agents that shape them. Keep load-bearing tracker words (epic, story) —
  renaming them fights every tracker's UI forever. Correlate concepts to
  ladder rungs in prose: business requirements ≈ BRD; epic-content-post-spec
  ≈ PRD/functional-spec; story acceptance criteria + API map ≈ functional
  spec. "Story" is unchanged — universal and identical across pipeline and
  practice.

Roster now (shaping side): Intake (loads requirements + epic skills) →
Specification (loads api-map skill) → Decompose (no skill) → specialists.
Reviewer per gate: PM confirms capabilities and approves decomposition;
architect resolves the API map.

Caveat recorded: the PM-practice sources are practitioner/vendor consensus,
not evidence; weighted, not deferred to. The design is also structurally
cleaner independent of the consensus, which is the stronger argument.

Code note: run-config's `EvaluationConfig` TS type name left unchanged —
renaming a type is a compiler-checked refactor for Claude Code, not a doc
edit. Runner function renamed runDecomposeAgent; user-visible comment bodies
renamed to Decompose.

## Write-path collapse — MCP access replaces the app's tracker client

*Amended later.* The app also posts a "working on it" comment, edits it with progress, and removes it once the run ends cleanly (`webhook-listener/src/tracker-notifier.ts`), and the development tier's dispatch workflow makes its own git-host and tracker writes (2026-08-04 onward).

- **Rule:** with Claude holding direct MCP access to the tracker, the app's
  own tracker contact collapses to zero on the happy path. The only write
  the app performs is posting an error comment, and only in two enumerated
  failure modes: (a) **infra failure** — the Anthropic API call itself never
  completed (timeout, 5xx, an exception before Claude's turn); Claude never
  got a turn to narrate the failure, so the app has to. (b) **explicit tool
  failure** — the call completed, but a `mcp_tool_result` block in the
  response shows an error (auth, rate limit, malformed args); Claude
  attempted a tracker write and failed, and its own final text can't be
  trusted to say so, so the app scans response blocks rather than trusting
  the narrated outcome.
- Send is fail-fast: one call, either failure mode fires the error comment
  immediately, no retry or backoff before posting.
- **Explicitly out of scope: the silent no-op** — Claude reads the issue,
  decides not to act, and writes nothing; there is no error anywhere to
  catch. Accepted gap, not a deferred TODO. (Superseded: a post-call
  read-back checking the issue's label state against each agent's known
  terminal-label set was proposed as the only way to catch this case, and
  rejected — the architect: "the app is only responsible for hard errors it can
  catch or parse out of structured data." A read-back would mean the app
  holds a table of valid end-states per agent — a step toward judgment the
  app is meant to stay clear of.)
- Confirmed unchanged from the pre-MCP app: the self-comment guard (ignore
  webhook events authored by the pipeline's own tracker user, or the
  agent's own comments retrigger evaluation indefinitely), event dedupe
  (stable key from event fields, not delivery id — trackers retry
  delivery), and debounce/coalescing on follow-up comments (a burst of
  human replies becomes one run). All three are infra concerns,
  agent-design-agnostic, and don't change under the MCP shift.

## Reconciliation with current webhook-listener code (audit, this session)

*Resolved 2026-08-05/06.* Every finding below was fixed by the listener rebuild (see the closed "Open items" section) and the dispatch trigger (2026-08-05). Kept as the audit that forced the rebuild.

- **Finding: agent definitions are current, the app is not.**
  `agents/intake-agent.md`, `specification-agent.md`, and
  `decompose-agent.md` reflect the ladder restructure above.
  `webhook-listener/src` still implements the pre-split single
  evaluation/decompose agent, unchanged since before that restructure
  landed.
- **Routing is column-based, not label-driven.** `swim-lanes.ts` registers
  one lane keyed on tracker column (`"Evaluation"` → one agent); no Intake
  or Specification lane exists. Firing on `issue_entered_column` triggers
  agents on a status transition, but the control model reserves status
  moves for humans and drives agent activation off labels. Needs
  replacing, not extending.
- **The agent still writes to the tracker directly.**
  `agents/evaluation/run-agent.ts` performs every tracker mutation itself
  through a `TrackerApiClient` (`postComment`, `addLabel`, `removeLabel`,
  `moveToColumn`, `createChildIssue`), and its Anthropic call carries no
  `mcp_servers` parameter — codebase reads go through a local
  cloned-repo tool loop (`read_file`/`grep`/`list_dir`), not Claude
  reading the tracker itself. This is the full pre-MCP architecture, one
  design generation behind the write-path collapse above.
- **`CLAUDE.md` is stale** — still names the four-agent model
  (Evaluation/Specialist/Testing/Code Review) and lists open questions
  ("how is the comment loop bounded") already resolved: in code, by the
  self-comment guard; in this ledger, by everything since.
- Confirmed sound, carries forward unchanged: event dedupe and follow-up
  debounce. Infra, not agent design — nothing above touches them.

## Intake Agent prompt template — unified, one placeholder for first/follow-up

- **Rule:** the Intake Agent's first-pass (label just applied) and
  follow-up (thread reply while label present) activations differ by
  exactly one variable clause, not by having separate templates. The rest
  of the prompt — file attachments, read instructions, `checkpoint`/`slice`
  handling — is identical across both, and was previously duplicated across
  two hand-maintained prompts that had begun to drift on wording ("the
  project's description" vs. "the project's current description") with no
  reason for the difference.
- One template; the app supplies:
  - `<PROJECT_TITLE>`, `<PROJECT_ID>` — literal fields from the webhook
    payload, unified on angle-bracket delimiters (one placeholder had
    dropped its brackets in the source prompt — matters if substitution is
    literal string-replace).
  - `<ACTIVATION_TRIGGER>` — one of two fixed strings, chosen from
    swim-lane routing's event kind. First pass: "The label was just
    applied — this is a first look." Follow-up: "A human replied in the
    comment thread you're participating in. The thread contains your own
    prior checkpoint proposal — treat it as your prior activation's output
    and carry the conversation forward." This is reinforcement, not
    load-bearing: `intake-agent.md`'s own decision-flow section already has
    the agent determine ask/checkpoint/slice state from the thread
    regardless of what the app says. Kept anyway — cheap, and removes
    ambiguity for the model.
- **"Current description" unified across both passes** — no variance
  needed; a human can edit the description before or after any activation,
  and the self-consistency check runs either way.
- **Read-instruction correctness fix, applies to both passes:** the
  first-pass prompt's original wording ("read the project's description")
  risked exactly the trap `intake-agent.md` itself warns against — reading
  only the one-line summary instead of the linked BRD document. Unified
  wording: read the description to find the linked BRD document, then read
  that document itself, plus all project attachments, the full thread, and
  the evidence issue's attachments.
- **Resolved: "the app does all of this, never you" was a stale leftover,
  not a testing guard** (the architect, confirming — disregard it). It predates the
  MCP shift, from when the app genuinely executed verdicts; it does not
  describe current or intended production behavior. The unified template's
  omission of the line stands as correct and it should not reappear in any
  prompt, production or test.

## Specification Agent prompt templates — placeholders, and the app-can't-know-this principle

- **Naming fix:** the kickoff/reply prompt pair had inherited `PROJECT_TITLE`
  / `PROJECT_ID` from the Intake templates, but Specification wakes on an
  **epic** (an issue), not a project. Renamed to `<EPIC_TITLE>` / `<EPIC_ID>`
  — placeholder names need to mean one consistent tracker-object type
  everywhere they appear, once the app holds a name-keyed substitution table.
- **Evidence-issue read removed, confirmed unnecessary (the architect).**
  `specification-agent.md`'s own context-payload list names the epic's
  capabilities/scope/business-context/evidence pointers, the design issue,
  and the two skills — no separate evidence issue. The epic's own Evidence
  Pointers section (`epic-writing.md`, inherited from Intake's slice map)
  already carries what Specification needs as text. The draft prompt's
  reference to a hardcoded evidence-issue id (copied from the Intake
  pattern) is dropped, not replaced with a placeholder.
- **Design-issue id: NOT app-supplied — the app has no way to know it**
  (the architect). Unlike a repo base, which gets explicitly recorded as text in a
  project's thread and is therefore something the app can parse and hand
  forward, the design issue's identity isn't tracked anywhere the app can
  read. Fix: the prompt instructs Specification to find and read the
  project's design issue itself via the Linear connector, by its label
  (`design:asset`) — discovery, not injection.
- **General principle for remaining prompts (Decompose, specialists):** a
  placeholder is only warranted for something the app can actually produce
  — from the webhook payload, from its own recorded state, or from content
  already rendered into an artifact body. Where a referenced artifact's
  identity isn't something the app tracks, the fix is either (a) drop the
  reference if the information already reached the consuming artifact by
  inheritance (the evidence-issue case), or (b) have the agent discover it
  itself via the connector, by label or another stable convention (the
  design-issue case) — never a placeholder standing in for a value the app
  cannot actually resolve.
- **Kickoff prompt gap, fixed:** the agent's own definition requires
  checking "any repo bases already recorded for this project (from earlier
  epics or prior turns)" before asking for one — sibling epics in the same
  project, not just this epic's own thread. The original draft only
  directed a read of this epic's thread; the corrected version adds the
  project-level check.
- **Reply prompt generalized, same shape as the Intake follow-up fix:** the
  draft assumed "the architect replied... supplying the answer you asked
  for," but the two reviewer gates (architect existence, designer intent)
  clear independently and in either order, and a reply may be an ask-answer,
  an architect resolution, or a designer resolution — three cases under one
  trigger. Unified to a generic "a reply was posted" activation line; the
  agent's own decision-flow logic (already reads the thread to determine
  state) sorts out which case it is.

## Decompose Agent prompt templates — unified, plus a standing rule

- **Rule, third occurrence, now standing:** any reply-triggered activation
  prompt uses the same generic template as its first-pass counterpart —
  the same full ask/checkpoint/shaped (or ask/checkpoint/slice) branch
  instructions, never a template that names the decision in advance. This
  surfaced identically in Intake (the follow-up prompt presumed the reply
  was an approval), Specification (the reply prompt presumed specifically
  the architect had replied), and Decompose (the reply prompt presumed the
  checkpoint reply was an approval and gave only `shaped`-branch
  instructions). Every one of these agents already documents its own
  state-detection logic from the thread; the prompt's job is to report what
  triggered the run, not to pre-decide the outcome. Applies to every
  remaining prompt (specialists) without needing to be rediscovered.
- **Kickoff and reply unified into one template.** `PASS: first` /
  `PASS: follow-up` kept as a literal field — unlike Intake and
  Specification, `decompose-agent.md`'s own Orient section explicitly
  states it receives a `PASS` field as part of what it's given, so this one
  is load-bearing, not reinforcement. A variable `<ACTIVATION_DESCRIPTION>`
  clause supplies what happened this activation without naming the outcome.
- **Fixed: "resolved by the architect" → both gates.** `spec:resolved`
  requires the architect (existence) AND the designer (design intent, or an
  explicit waiver) — attributing resolution to the architect alone was
  wrong per `specification-agent.md`'s two-reviewer AND-gate.
- **Placeholder naming standardized on `EPIC_TITLE` / `EPIC_ID`** across
  Specification and Decompose — both operate on the same epic at adjacent
  stages of the same shaping sequence; "issue" (Linear's underlying type
  name) is dropped in favor of the domain term used throughout the ledger
  and every agent doc.

## Guiding phrasing (keepers)

- **The best-briefed developer isn't the one handed the whole system's
  source — it's the one who deeply understands the goal and has exactly the
  relevant code in front of them.** Human intuition ("more context can't
  hurt") only partly ports to agent specialists: for a human, extra context
  is near-free upside; for an agent, context competes for the window and past
  a point dilutes focus rather than improving it. The split that honors the
  conviction without the cost: **all the why, the relevant what.** The "why"
  (business/product intent, the goal, why the work is being done) is small and
  always included — it is the thing that most improves output. The "what
  exists" (codebase reality, API-map rows) is large and scoped to the story's
  own capability. Scoping the what is how you protect the why from being
  drowned. (Surfaced resolving how specialists get context — the architect's standing
  conviction that dev teams should be over-briefed, reconciled with the
  agent's context economics.)

- **"Technical detail enters as business intent becomes engineering work."**
  The organizing principle behind the tier split: the pipeline is a ladder,
  each rung a translation with a human gate at the seam. Business requirements
  carry intent and no technical detail; the Specification Agent introduces
  functional-spec content (the API map) at the point engineering work begins,
  gated by the architect; decomposition follows. Names the reason the API map
  does not belong in the brief and does belong at eval-tier spec. (Surfaced
  in-conversation while resolving where the API map lives; flagged by the architect as
  phrasing to preserve for the paper.)

- **Repo coordinates captured at the Specification tier, not the BRD.**
  Absolute codebase anchors need a repo base (host/org/name/ref); the BRD is
  pure PM intent and cannot carry it, and app-level config fails because
  different BRDs can target different codebases. Resolution (the architect, rejecting
  a heavier target-registry design as over-engineered): the Specification
  Agent establishes the repo base per surface as its first step — it cannot
  read a codebase without knowing which one — asking the architect in-thread
  if not already recorded for the project. Agents emit relative paths tagged
  by surface (`frontend: path:line`); the app composes absolute URLs from the
  recorded base and, at specialist-run time, resolves anchors into the
  specialist payload (code inline for the specialist, clickable link for the
  human). Single-source held: coordinate lives once in the recorded base, not
  duplicated per row. Cleanly extends to multi-repo epics (frontend + backend
  bases captured as each surface first comes up) — dissolves the earlier
  two-codebases open question without a separate design. (Superseded
  2026-09-02: the per-epic repo-base line gave way to a project-level surface
  registry, the design rejected here — see "The surface registry lives in the
  project." The specialist resolves its own anchors; no app-assembled payload
  exists.)

- **Specialist context: invariant agent, richer scoped input.** Rejected
  "Specification generates a per-work specialist" (re-merges tiers, reopens
  the retired forging pattern, drifts agent invariance). Adopted: the
  specialist agent ships as-is every time; what varies is the context payload
  the app hands it. Specification's codebase reads — currently phrased for the
  architect's existence call and then discarded — become retained context: the
  resolved API map is a first-class attached artifact (not a superseded
  comment), carrying per-row codebase reality, and it flows downstream. At
  specialist-run time the app assembles the payload = full epic why (business/
  product intent — small, always included) + the story + the story's relevant
  API-map rows and their resolved code (scoped by capability — rows already
  carry which capability they serve, so the app slices the epic's map down to
  the story). Answers three earlier notes at once: map-in-a-comment was hard
  to read (→ attached document), "wish the code were included" and "wish
  evidence were attached" (→ app resolves anchors/evidence into the payload).
  Single-source held: map authored once by Spec, resolved once by architect,
  consumed many times. (Superseded in part: no app assembles a payload. The
  specialist fetches the epic, story and map itself over MCP — see the
  2026-08-03 "story contract described the app-hands-context model" item in
  the closed "Open items" section.)

- **Single document is the default; the split question fires only on multi-
  problem signals.** The scoping question was surfacing on every BRD run
  because stateless cold starts never recorded the answer — friction that is
  a test-environment artifact, not indecision. Rejected the blunt fix (always
  one document — reintroduces silent-sizing-by-fiat, breaks genuine multi-
  problem engagements). Adopted: skill defaults to one document and proceeds
  silently for a coherent single-problem body of work; raises the split ONLY
  on genuine multi-problem signals (2+ unrelated problems, or 2+ distinct
  definitions of done with no shared goal). Large epic count is explicitly
  NOT a split trigger — epic-count is the intake band's job downstream.
  Preserves sizing-is-human where it matters, stops nagging where the answer
  is obvious.

- **Evidence routed by artifact nature, not one mechanism.** The evidence-
  issue workaround (improvised in Cowork runs) wasn't in the skill, so a cold
  chat run fell back to prose-noting the gap — a dead pointer. Investigation
  showed the Linear connector CAN attach (base64 for small files, prepared-
  upload for large) — the agent just didn't reach for issue-creation. Better
  fix than "always use an evidence issue" (the architect): route by nature. Text-
  representable artifacts → Linear project documents (readable, searchable,
  agent-consumable — the preferred home). Binary (screenshots, zips) →
  dedicated evidence issue via connector attach. `.docx` → convert to markdown
  document by default, BUT attach the original whenever it holds structure
  markdown can't carry (complex tables, embedded images/charts) — markdown for
  readability, original retained for fidelity, never a silent lossy replace.
  Prose-note is the last-resort fallback only, and is a placeholder-class gap.
  The BRD itself is now a linked project document too (not the description);
  intake updated to read the linked document, not the one-line summary. Test
  for every artifact: could a fresh tracker-only downstream activation open
  it? Guarded against the invisible-downstream failure mode of lossy docx
  conversion.

- **Project description carries an evidence legend.** First clean run of the
  routing rule worked end to end (BRD as document, docx as markdown-copy +
  original attached with the lossy-table guard the agent applied itself,
  screenshots to evidence issue via connector attach — confirming the binary
  attach path works in chat). Gap: the per-artifact legend (what each
  attachment is, which is authoritative) had to be asked for. Now auto-
  generated as part of a well-formed project — it is where a human/agent first
  looks to know what to trust without opening everything.

- **Checkpoints are always new top-level comments, never replies.** Observed:
  intake answered an open question in-thread, then posted its slice-approval
  request as a reply in that same thread — burying the highest-stakes comment
  (the thing the human acts on) inside a Q&A exchange. The general placement
  guidance ("new concern → new comment") existed but the agent misread
  sequence (answer-then-ask) as thread-continuity. Fix: made it structural,
  not a judgment call — the slice-map checkpoint (intake) and the
  decomposition checkpoint (decompose) are ALWAYS top-level (replyToCommentId
  = null). Answering a question and requesting approval are different acts;
  their sequence does not make the approval a continuation. Applied to both
  shaping-tier checkpoints.

- **Every activation terminates in a visible tracker state — never silence.**
  Observed: Spec woke, asked for the repo, got the answer, tried to read
  GitHub, hit an access failure — and posted NOTHING back. Visible only
  because a live chat was open; in production the thread would sit looking
  like it awaited the agent while the agent was actually dead on a tool error.
  Two enforcement points, different owners:
  (a) TOOL-FAILURE case — APP responsibility. An unhandled failure mid-run
      must post an error comment and leave a visible label, because the model
      may not get a clean turn to narrate its own failure. The Decompose
      runner already does this (postErrorComment in catch); the Specification
      runner and every other runner need the same guarantee. Integration-list
      item, not a prompt fix — you cannot reliably instruct a model to
      gracefully report a crash it's crashing through. (Built: every shaping
      lane posts the fail-fast error comment, and the dispatch workflow has
      its own catch-all — "Development tier's own 'never silent' guarantee,"
      2026-08-06.)
  (b) AGENT-DECISION case — DEFINITION responsibility. No deliberate agent
      end-state may terminate without a visible comment/label. Mostly already
      true (ask/drafting/resolved all post); stated as an explicit invariant
      so no future state is added that stops silently.
  Principle for the paper: an agent's turn is not complete until the tracker
  shows what happened. Silence is the one unacceptable outcome — a wrong
  comment can be corrected, a missing one strands the human.

- **Size band folded into the checkpoint (was a second gate after approval).**
  First full spec→decompose run on a deliberately-bundled epic (PROJ-63, five
  platform-config domains combined at capability entry): the band CHECK worked
  correctly — it detected 13-over-10, diagnosed the intake mis-cut, offered
  re-slice vs. proceed, waited, and recorded the override. But the ergonomics
  were wrong: the human approved the checkpoint, THEN was immediately told the
  approved thing was over-band and asked to decide again — two gates
  back-to-back about one decision, in the wrong order, because the band check
  was gated behind `shaped` (post-approval) while the agent already had the
  resolved map (and thus the size) at checkpoint time. Fix: the checkpoint
  itself now carries the size estimate and, if over band, the mis-cut
  diagnosis and the re-slice-vs-proceed choice — one informed gate instead of
  approve-then-reconsider. Decision tree, Example 6, and hard rules updated to
  match. (Also confirmed this run: map-driven story shapes — existing→extend,
  new→build pairs; concrete codebase anchors; test taxonomy held; and the
  bundled epic correctly fanned out into 5 near-identical backend/frontend
  pairs, which is itself the signal that capability→epic bundling surfaces as
  fan-out at decompose — argues intake should lean one-capability-one-epic.)

- **Unit test scenarios enumerated in the story (the intrinsic-tests gap).**
  "Unit tests are intrinsic to implementation stories" (correct — no separate
  test stories) quietly assumed the specialist would know WHAT to test;
  nothing in the story said. Result: implementation stories had no visible
  unit-testing section, and coverage was unreviewable before code. Flagged
  first at PROJ-52, resurfaced reviewing PROJ-63's children. Fix: every
  implementation story carries a "Unit test scenarios" section — the
  acceptance criteria and fringe cases restated as an enumerated coverage
  checklist (scenarios, not test code). Not new judgment: the criteria already
  ARE the happy/error/edge scenarios; this pulls them into an explicit,
  reviewable list. Decompose produces it; backend/frontend specialists cover
  every listed scenario plus any the implementation reveals. Same why/what
  split held: scenarios in the story (reviewable, derived from criteria),
  test code in the specialist run (contextual).

- **Design sign-off added at the API-map gate (two-reviewer AND-gate).** From
  the design lead's review: the spec checkpoint was engineering-only
  (architect resolves existence), but the API map is also where design intent
  meets reality, and design needs to sign off. Added `spec:awaiting-designer`
  alongside `spec:awaiting-architect`; decomposition releases only when BOTH
  clear. Architect confirms existence (codebase judgment); designer confirms
  the map faithfully carries design behavior/rules and flags anything missing.
  Design-irrelevant epics (pure internal CRUD/backend) can waive the designer
  gate with human agreement, to avoid every epic blocking on one designer.
  NOTE: this is only the GATE half. The larger finding (below) is that the
  artifacts the designer signs off ON don't yet reliably CAPTURE design
  behavioral rules — a gate without faithful input lets the designer approve a
  map that already dropped the rule.

- **Design issue — a form-agnostic home for design intent (created at BRD, like the evidence issue).**
  The asymmetry that drove it: development output is always a repo — structured,
  gate-able the same way every time; design output is a grab-bag whose form
  varies by designer/tool and can't be assumed. So design intent is not a repo
  base the spec agent traverses; it is *evidence*. A dedicated **design issue**
  (label `design:asset`) is created at BRD time, seeded (not blank) with
  inferred design specifics marked as assumptions for the designer to confirm/
  correct — form defaults, required fields, dropdown contents, list sort/filter/
  empty states, and crucially **cross-cutting experience rules that span epics**
  (the one place such rules can live — everything else is sliced). The designer
  owns it thereafter. The Specification Agent READS it and SURMISES behavioral
  rows into the API map marked "surmised, designer to confirm" (propose/dispose,
  same shape as existence). The `spec:awaiting-designer` gate then carries the
  load: agent proposes from what it can infer, designer confirms/corrects what
  the assets may not even show. Design gates against the *designer* (intent not
  fully externalized in any asset), where development gates against *source*
  (objective) — a clean asymmetry for the paper. Seed-don't-blank rationale:
  reaction is cheap, authoring is expensive; a wrong guess gets corrected in
  seconds, an empty box gets ignored — same discipline as the capability map.
  (Superseded in part 2026-09-02: the seed is retired after the first full run;
  the design issue now holds cross-cutting rules only, and per-area design
  arrives as the designer's own assets on each epic. See "Design iterates per
  area.")

- **API map moved from comment to attached document (Shape A).** The map is a
  wide, iterated table; a comment body mangles it (the architect had to copy it to
  VSCode to resolve PROJ-43). Fix: the Specification Agent authors the map as an
  attached **document** on the epic and regenerates it **in place**; reviewers
  (architect + designer) resolve rows by replying in the **thread**, never by
  editing the document. Decompose reads the map document as ground truth. This
  keeps single-author discipline (no two-writer drift — agent authors, humans
  direct via comments, agent regenerates), gives a readable/VSCode-able
  artifact, and puts the resolution history in the thread (the audit trail)
  while the document is always the current state. Rejected in-place-vs-
  versioned in favor of one document updated in place; the thread is the
  history. Consistent with the BRD and design issue already being documents —
  the map was the last substantial artifact still trapped in a comment.

- **Spec gates clear independently; labels show true state; `spec:resolved`
  kept as the go-signal.** Each `spec:awaiting-*` label is removed the moment
  its own reviewer's rows are resolved, in any order — so an epic mid-
  resolution correctly shows only `spec:awaiting-designer` once the architect
  is done, and a human can see exactly who still owes sign-off. Labels reflect
  current outstanding-rows state, not one-time events: if a late resolution
  reopens a gate (designer surfaces a missing behavior → new existence row),
  the awaiting-label goes back on. `spec:resolved` retained as the deliberate
  go-signal, applied only when both awaiting-labels are clear — keeps the
  Decompose trigger unchanged (definition-only edit, no app-trigger change).

- **Slice also advances the project and its reference issues to In Progress
  (legibility only — no pipeline mechanic reads either status).** The design
  issue and evidence issue are created at BRD time, at rest in Backlog like
  the project itself; nothing in the pipeline moves any of the three off
  Backlog on its own, since the Intake trigger and every downstream trigger
  key on labels and epic status, never project/reference-issue status. Left
  alone, the design issue — the designer's own ongoing surface, per the
  design-issue entry above — stays parked in Backlog indefinitely once slicing
  starts, alongside a project that status boards would still show as not
  started even after epics are in Evaluation and specialists are working.
  Fix: on `slice`, alongside creating epics and releasing the approved subset
  into Evaluation, the Intake Agent also moves the project itself, its design
  issue (`design:asset`), and its evidence issue (if one exists — not every
  project has binary evidence to warrant one) from Backlog to In Progress,
  unconditionally on which epic subset was released. Folded into the same
  checkpoint-authorization sentence the epic-creation/Evaluation-release
  grant already carries, rather than a separate approval — it is a strict
  narrowing of "what slicing does," not new discretion. Explicitly not a
  status the pipeline gates on: no agent wakes on project or reference-issue
  status; this is solely for a human scanning the board to find the project's
  design intent living where the active work is, not in Backlog or forgotten
  in Done.

- **Conventions are a spec in the codebase, not a skill in the framework.**
  Working through what a specialist needs (against a real story) surfaced the
  over-provisioning trap: if the codebase is the ONLY source of house
  conventions, a greenfield surface would need a complete example of every
  pattern before the pipeline could run. Rejected the first fix (per-type
  `*-conventions` SKILLS shipped in the framework) — conventions are not
  framework artifacts and not skills. Adopted: an optional, architect-owned
  **conventions spec** (commonly `CONVENTIONS.md`) living at each surface root
  in the PROVIDED repo, read by the specialist via MCP IF PRESENT. Code
  EXEMPLIFIES (runtime, structure, one representative pattern); the conventions
  spec GENERALIZES (the rules) — neither has to be complete because they cover
  different things. Not seeded, not proposed, not confirmed by any agent — the
  pipeline does not manage it; the Specification Agent keeps doing the API map
  only. Rejected auto-deriving it (even for brownfield, where it's derivable
  from code): the architect's call, for productizing to teams that cut corners, an
  auto-derived spec would look authoritative while being thin — dishonest.
  Better that output quality tracks architect effort LEGIBLY: effort in,
  quality out, the relationship visible and the responsibility the architect's.
  Corner-cutting is not prevented, it is made the architect's own and its
  consequences visible. ("Prototype"/conventions-skill vocabulary scrubbed;
  the four `*-conventions` skills removed from the framework.) (Superseded in
  part 2026-08-08: the conventions spec is mandatory, not optional, once the
  specialist definition became generic — see "Specialist types collapse into
  surfaces." It is still architect-owned and never auto-derived.)

- **Spec-readiness gate — the codebase must be readable before the map is
  drawn (Specification Agent, blocking).** Real failure from the last live run:
  the agent was given a frontend-only repo (old POS app, no backend, wrong
  folder structure) and would infer "backend is TypeScript because the frontend
  is" — a wrong runtime assumption nothing downstream could catch, hardening
  into the map and then every story. Fix: before reading for existence, the
  Specification Agent confirms each surface's codebase is spec-ready — real code
  present, runtime/framework a READABLE FACT not a cross-surface inference, and
  for a greenfield surface at least a representative starter (solution +
  structure + one real pattern) to shape and write stories against. If not, it
  BLOCKS (posts exactly what's missing, waits) rather than mapping against a
  guess. Placed at spec, NOT decompose: spec is the pipeline's codebase reader,
  and a reader that can't read its source can't produce a valid map; blocking
  at decompose would be after the bad assumption already hardened. Distinct from
  the conventions spec: the gate is about the code being spec-able at all
  (can-the-pipeline-function), independent of the optional quality-tuning
  conventions spec. For greenfield surfaces this is a documented human setup
  precondition (make the codebase spec-ready first), enforced by the gate but
  performed by the architect — and the same act that seeds the starter is where
  the architect would author the conventions spec.

- **Specialist model settled: a Claude Code agent driven by a developer prompt,
  taught the pipeline's structure, not any story's content.** Reconciling the
  stale specialist definitions against a real live story and the MCP shift.
  Rejected app-orchestrated specialists (verdict-consuming, context-fed-by-app —
  the whole `submit_verdict` model). Adopted: a developer points the specialist
  at a story identifier; it is taught the pipeline's STRUCTURE and how to
  navigate it (walk up story → epic → resolved API-map document → design issue),
  NOT the content of any story (that is per-run context it fetches, not baked
  in). It touches TWO MCPs — the issue tracker (fetch its own context, post its
  report + outcome label) and source control (implement, open a PR for human
  review; it never merges). Hand-back is a PR plus a completion report on the
  issue (PR/branch, what-implemented, local-env tribal knowledge, unit-test-
  scenario coverage map, questions/assumptions = feedback to the shaping tier,
  blockers). Two sharpenings fell out: read the dependency's actual MERGED code,
  not the story's description of it; and reads the surface conventions spec if
  present. Validated in reasoning (not yet a run) by that story's self-containment:
  the story carried its own why + the architect's map ruling + exact anchors, so
  a lean specialist can execute it — which is the evidence that decomposition
  thoroughness is what makes lean specialists possible. (Superseded in part,
  2026-08-04: this remains correct as the specialist's own behavior and
  orientation logic. "A Claude Code agent driven by a developer prompt"
  described manual dispatch specifically — with dispatch now app-triggered, the
  execution surface is the Claude Agent SDK, the library form of the same
  engine, meant to be embedded in the app's own orchestration rather than run
  interactively from a developer's terminal. See the automated-dispatch session
  below.)

- **Decomposition is invariant; only the band VALUE is tunable (resolves the
  general-vs-rich framing).** "General agent fed skills" and "rich specialist"
  are not a fork — richness comes from stacking the invariant agent + the
  variant conventions spec + the run-time context (all-why/relevant-what). The
  general agent IS the rich specialist. Because a lean specialist works only
  when the story is thorough, decomposition's thoroughness is load-bearing and
  therefore INVARIANT — teams don't reshape how an epic is cut; they depend on
  it being maximally thorough. This settles the parked A/B: Option A — the
  partition rules, taxonomy, and dependency-graph logic live inline in
  `decompose-agent.md`; only the size-band number is a team tunable (config,
  not a skill). Applied: the dangling `story-decomposition.md` citations are
  removed and that content inlined (see Open-items resolution below).

- **The whole shaping tier reconciled to MCP-direct writes.** The write-path
  collapse (recorded earlier as a RULE) is now applied to the agent DEFINITIONS
  themselves. `intake-agent.md`, `specification-agent.md`, and
  `decompose-agent.md` no longer emit a verdict an app executes — each makes its
  own tracker writes via MCP, bounded by role discipline stated in what it may
  write (status only as a recorded consequence of human approval; never
  priority; never delete) rather than by an app whitelist gating it. Decompose
  is the reference version; intake and spec follow the same pattern. The four
  specialist definitions likewise reconciled (see specialist model above). The
  app retains exactly two roles, unchanged and correct: WAKING agents on webhook
  events, and posting an error comment when a run crashes before the agent can
  narrate it (the two-failure-mode error handler). `code-review-agent.md` is
  still a draft and still carries old framing — the one un-reconciled agent.
  (Superseded 2026-08-03 on both counts: `code-review-agent.md` was retired to
  `docs/archive/` — and then deleted entirely in `9afef91`; it survives only in
  git history — and "the one un-reconciled agent" turned out to be wrong —
  `decompose-agent.md`, `intake-agent.md`, and `specification-agent.md` all still
  carry app-hands-context phrasing, tracked as an open item. See the
  development-tier session below.)

## Development tier — dispatch, branch topology, and review (2026-08-03)

Session input: the architect's dictated notes on what happens once a story reaches
To-Do and a human developer picks it up. Four decisions settled; all four
specialist definitions revised against them.

Artifacts: the four revised definitions in `agents/`, and a new dispatch
runbook + prompt at `docs/development-tier-dispatch.md` — placed in `docs/`
rather than `examples/` on purpose, since `examples/` is gitignored and this is
invariant framework material that has to ship with the published repo. The
runbook is written for the developer and deliberately carries none of the
pipeline's rationale: they do not need to know why dispatch is human or why
review is CI-plus-a-human, only what to set up, what to paste, and what comes
back. They run Claude Code through Claude Desktop, pointed at a workspace
parent holding every surface repo plus their framework clone.

**A `conventions-writing` skill — and why it is not the thing the ledger
rejected.** Earlier this repo rejected shipping `*-conventions` skills, and that
still holds: the framework ships no opinions about how to build a backend, and
conventions remain architect-owned and codebase-resident. What was added is the
opposite artifact — an authoring skill that *interviews* an architect to extract
rules they already hold, asserting none of its own. It is a sibling of
`business-requirements-writing`: human-invoked in a session, one question at a
time, produces a document, decides nothing. The distinction is content versus
process, and it is worth stating explicitly because the two read similarly from
the file listing.

Interview discipline carried over from `business-requirements-writing` and
sharpened for this case: offer two or three options with the real tradeoff
rather than a recommendation, because a recommendation gets ratified and a
ratified convention is not a held one. Never upgrade a habit into a policy — "we
usually put handlers in the feature folder" and a rule read identically in a
finished document and are enforced very differently. An omitted section is a
reported outcome, never a filled one.

Readiness test: **a reviewer could reject a specialist's PR by citing a line in
it.** Cuts both ways — a likely objection with no line to cite means a rule is
missing, and a line the architect would not actually reject a PR over is a
preference wearing a rule's clothes and will produce arguments instead of code.
Thin and true over thorough and aspirational.

A `docs/templates/CONVENTIONS.template.md` was written first and then folded
into the skill and deleted. Two artifacts covering the same sections would drift,
and the framework's existing pattern is that the skill *is* the output spec
(`story-contract`, `api-map-writing`), not a pointer to a separate template.

Also surfaced, and generalizable beyond the surface it was found on: **an ADR
can deliberately decline to name the stack, and that silence lands on
`CONVENTIONS.md`.** The sandbox backend ADR punted on both tech selection (§3,
"type, not vendor") and repo organization (§7, "code location is out of scope")
— defensible for an architecture document, since neither is an architecture
question. But it means the language, the API style, and where the code lives are
recorded nowhere, and the spec-readiness gate will not pass until they are. So
the conventions interview is not a companion to standing a surface up; for a
greenfield surface it is part of standing it up, and the skill should be run
before anyone expects the pipeline to map that surface.

**Dispatch is human, not app-driven.** No webhook wakes a specialist. A
developer decides a story is next, sets up the branch, and dispatches in Claude
Code against a local checkout. The rationale is the standing one: the scarce
resource is human review throughput, so the person who will review the PR
decides when it gets written. Consequence for the specialist definitions —
they run with local git plus tracker MCP, unlike the shaping agents, which
never touch a working copy. (Superseded 2026-08-04 — see the automated-dispatch
session below: dispatch moved to a status-move trigger, keeping the human act
but relocating it from a local terminal to the tracker; the reviewer-commitment
property this paragraph protects is preserved by recording the status-mover as
reviewer-of-record, not by requiring manual dispatch.)

**The comment thread is context, and it is the point.** While a story sits in
To-Do the developer reads it and asks the architect questions *in the story's
comment thread*, building a written clarification history before any agent is
engaged. Every specialist now reads that thread as part of orienting, with the
standing rule stated in each definition: an architect's answer is an
authoritative clarification carrying the same weight as the description; an
answer that *contradicts* an acceptance criterion is a story defect the
specialist surfaces rather than resolving. This is the first place the pipeline
treats human-to-human discussion as a first-class agent input rather than
noise, and it is cheap — the alternative is the specialist re-deriving what a
human already settled, or worse, silently deciding differently.

**Branch topology: `main` → BRD branch → epic branch → story branch.** Each
story is developed in its own branch off the epic branch, so conflicts resolve
in small chunks as work lands rather than accumulating to one large merge.
Distributing that load is the whole reason for the depth: a BRD carries six to
eight epics, which is what an architect can review, while story-level conflict
resolution stays with the developers who wrote the code.

The specialist **verifies this chain; it does not build it.** Epic and story
branch names come from the tracker's own `gitBranchName` field (confirmed live
against live epic and story issues before the sandbox tracker was cleared), so
no naming convention is invented. The BRD branch has
no tracker-assigned name — the specialist identifies it as the epic branch's
base and checks only that the epic branch was not cut straight from `main`.
Bases are confirmed against real history, not inferred from names: a
correctly-named branch cut from the wrong parent is exactly the failure this
catches. A broken chain is `specialist:blocked` and a full stop. The specialist
never creates a missing branch and never rebases one — re-parenting a branch a
human may be working in is destructive, and choosing a base is a structural
decision belonging to whoever set the epic up. PRs go story branch → epic
branch, never to the BRD branch or `main`.

Open, deliberately: whether a specialist may self-serve a *missing story
branch* off an already-verified epic branch. Cheap and safe in isolation, but
it softens "verify, don't build" for a case the dispatch runbook already
prevents. Left strict — strict is reversible.

Raised again later the same day: the architect read the developer runbook's "branch
chain set up in the target repo" checklist line and asked whether the specialist
was not supposed to be doing that. The answer is that verification was the
decision — the architect's own words were "looks to see if branching has been
initialized … and the bases are correct," and "the given story branch,"
meaning it pre-exists.
But the question came back unprompted, which is worth recording: the strict
reading makes a developer do a mechanical step (cut a branch off an epic branch,
using a name the tracker already supplies) that an agent could do safely,
because nobody can be working in a branch that does not exist yet. RESOLVED
2026-08-04: the instinct behind the question was right, but the answer wasn't
"let the specialist do it" — it went to the app instead, since matching a
recorded field to a git operation is mechanical, not the specialist's judgment
to make. See the automated-dispatch session below.

**Story-PR review is CI plus a human developer; `code-review-agent.md` is
retired.** Unit and integration tests run in CI on the PR; a developer other
than the dispatcher reviews the diff for correctness and pattern fit and merges
into the epic branch. The agent draft was never built and was two architectures
stale (verdict object, app-applied). What remained between "CI can check it"
and "a human must judge it" did not justify a third actor — and inserting one
before the first specialist run would add a variable to the experiment that run
exists to measure. Moved to `docs/archive/` with a retirement header rather
than deleted, so the trail survived — **and then deleted outright in `9afef91`
("Clean up"), along with the `docs/archive/` directory itself.** Recovering it
means `git show af358e7:docs/archive/code-review-agent.md`. Noted rather than
undone: the file was two architectures stale and describes an agent that was
never built, so git history is a defensible home for it. But the ledger claimed
twice that it had been preserved on disk, and it had not. Epic-branch review, and the PR from epic branch to BRD branch,
remain the architect's.

**E2E runs at the epic level.** An E2E story's branch is cut from the epic
branch like any other, but last — after every implementation and integration
story under that epic has merged — and the environment is stood up from the
epic branch. This fixes an instruction in the old definition that could not be
satisfied: it told the specialist to run against "the target environment" while
working on a story branch carrying one story's work. Cross-epic flows, which
only exist once epics meet at the BRD branch, are explicitly out of scope and a
blocker to surface; whether the BRD branch gets its own E2E tier is left open.

**Incidental fixes found while reconciling.** The frontend, tests, and E2E
definitions still opened with a passive "You receive:" list — the app-hands-
context model retired by the write-path collapse, which backend had been
updated for and the other three had not. All three now open with backend's
"gather your own context" framing. The tests and E2E completion reports both
required a "Unit-test-scenario coverage" section mapping the story's unit-test
checklist, while both definitions forbid writing unit tests and the story
contract puts that checklist only on implementation stories — a copy-paste
error, now acceptance-criteria coverage plus an explicit coverage boundary. The
conventions-spec paragraph existed only in backend; it is now in all four.
Frontend did not mention the design issue at all, despite the design asset
being the specification for UI work. `story-contract` still described an
app-resolved context payload and a decomposition verdict, and was reconciled
too (see the resolved open item below). Two further passes were needed on
documentation the specialists do not read but people do: `README.md`'s thesis
cited "first-pass mechanical review" as an agent lane, and
`webhook-listener/README.md` listed specialist lanes under "not yet built" when
their absence is a settled decision rather than pending work.

Verification also surfaced that the shaping tier carries the same drift the
specialists just had cleaned out — `decompose-agent.md`, `intake-agent.md`,
`specification-agent.md`, `epic-writing.md`, and `story-decomposition.md` all
still say "context payload" or "verdict." Left alone deliberately: one tier per
session, and the specialist tier was this one. Tracked as an open item.

## Hosting the listener — CDKTN, and why exactly one task (2026-08-04)

Session input: the webhook listener had been running under Docker and needed a
long-lived home. Recorded here after the fact — the work landed in `f2955f8`
and two ledger sessions passed without capturing it, so the deployment layer
had no design record at all.

Artifacts: `infrastructure/`, a CDK Terrain (CDKTN) project in TypeScript, plus
its README carrying the prerequisites and the runbook. Modelled on the C#
`example-infra.CDKTF` project the architect brought as a reference: context
as the single configuration source, a base stack owning the provider and
backend, typed config records with validating factories, named state keys, and
reusable constructs.

**Two stacks, split by rate of change, and why not three.** `network` (VPC,
internet gateway, two public subnets) never changes; `listener` (certificate,
load balancer, DNS record, ECS cluster, task definition, service, roles, log
group) is re-applied every time an image tag moves. The reference project
layers Network / Core / per-service, and three was rejected: it reads
cross-stack outputs by reflecting over a C# record's constructor parameters,
and TypeScript has no runtime view of a type, so every stack boundary needs a
hand-written codec instead. That cost is the thing that capped the count at
two — not a view about how many stacks a deployment should have.

**Exactly one task, and it is not a sizing choice.** `desired_count = 1`, no
autoscaling target at all, and a deployment configuration (minimum healthy 0,
maximum 100 percent) that stops the old task before starting the new one so the
two never overlap. The reason is in `agent-scheduler.ts`: the dedupe set and the
debounce timers live in process memory, so a second instance splits that state
and double-fires agents. The reference project's `EcsClusterService` could not
be reused as-is for exactly this reason — it defaults to two-to-four instances
behind CPU and memory target tracking and tells Terraform to ignore
`desired_count` drift, all three of which are wrong here.

**Fargate, because the work outlives the response.** The webhook handler
dispatches and returns immediately; the activation itself runs up to 30 minutes
afterwards. That rules out Lambda (15-minute ceiling) and App Runner, which
suspends an instance between requests unless always-on is paid for and would
freeze a mid-flight activation. An always-on Fargate task is the shape that
fits.

**Two accepted gaps, recorded rather than papered over.** (a) A deploy cannot
drain a 30-minute activation: Fargate's `stopTimeout` caps at 120 seconds, so
replacing the task mid-activation drops that run — possibly after Claude has
already written partial comments to the tracker. Mitigation is procedural
(deploy when the lanes are idle), and the real fix is moving the scheduler's
state out of process, which is the same change that would allow more than one
instance. (b) Stopping before starting means a short gap per deploy where
webhooks arrive at nothing, relying on the tracker's own retries. Both are the
kind of thing the breakage-log principle exists for: they are cheaper to state
than to discover.

**Public subnets, no NAT gateway.** The task carries a public address but its
security group admits nothing except the load balancer's, which is practically
equivalent to a private tier here. A NAT gateway would have been the single
largest line item in the deployment (~$33/month) for a service that receives a
handful of webhooks a day, and buys nothing this workload can use.

**ECR is a prerequisite, read as a data source rather than managed.** The image
has to exist in the repository before a task can start from it, and the push
happens in CI independently of any Terraform run — so Terraform owning the
repository creates a bootstrap ordering problem (create empty repo, then fail to
pull) for no benefit. It sits with the state bucket and the hosted zone as
something that exists before the first apply. Corrected mid-session: the first
instinct was to take it over from the CI workflow, which was wrong on ordering.

**`listener.image-tag` is pinned, never `:latest`.** Terraform then sees a real
diff and the running version is auditable in git, at the cost of a commit per
deploy — the same choice the reference project makes with its per-service
`version` keys. Tracking `:latest` would leave Terraform with nothing to plan
and the deployed version invisible to it.

**Secrets are SSM parameters created out-of-band, and that project reads no
environment at all.** Every setting comes from the `context` block of
`cdktf.json`, collected once in the base stack's constructor and validated by
`fromContext` factories that throw on a missing key. Secrets are deliberately
not Terraform variables either — the five parameters are created by hand and
referenced only by ARN, so no secret value reaches the synthesized JSON or the
state file. This is stricter than the reference project, which feeds sensitive
`TerraformVariable`s straight into container definitions where the values are
visible in the ECS console and land in state. Consequence worth knowing:
rotating a secret is a `put-parameter` plus a forced new deployment, because
Terraform has nothing to re-apply — the value is read at task start.

**Two roles, not one reused.** The reference project passes the same
pre-existing account-level `ecsTaskExecutionRole` as both the execution and the
task role. They are separated here because they are not the same trust surface:
the execution role is the ECS agent's identity for pulling the image, writing
logs, and reading secrets, while the task role is the application's own — and
the application makes no AWS calls at all.

**Dropped from the reference pattern:** the LocalStack branch, which is a large
share of that base class's complexity and earns nothing when Docker already
covers local.

**Two things only building it revealed** (corrected 2026-08-04 from three — see
below). S3-native state locking (`use_lockfile`) replaces the reference
project's DynamoDB lock table, but synth validates it against a declared
`targetVersions` — both Terraform and OpenTofu floors are 1.10, not the 1.9
assumed. And AWS's security-group description charset rejects the em dash and
the apostrophe, which surfaced several minutes into an apply — now a
`securityGroupDescription` guard that throws at synth with the offending
characters named, because prose-style punctuation in a description is a mistake
that will be made again.

**Correction (2026-08-04, code audit against `infrastructure/`):** this entry
originally also claimed a third finding — that cross-stack subnet lists arrive
from remote state as opaque tokens, so `Array.join` on one fails at synth and
`Fn.join` is required. No `Fn.join` call exists anywhere in the shipped code:
`network-stack-output.ts` hands `publicSubnetIds` through as a plain `string[]`
straight into the `subnets`/`subnetIds` props on the load balancer and the
service, with no stringification of the list anywhere. Whatever prompted the
original note either got resolved by removing the join rather than switching
to `Fn.join`, or never reproduced in the code that shipped — either way, the
claim didn't survive contact with the actual file, so it's struck rather than
carried forward unverified. If a synth-time failure on a remote-state list
recurs, capture the real repro then.

## Development tier — automated dispatch and BRD closure (2026-08-04)

Session input: replacing the developer-manual dispatch settled in the prior
development-tier session with an app-triggered pipeline, for the same story
tier, plus designing everything from an epic's completion through to a BRD
merging into `main` — the two gaps the prior session and the open items both
flagged directly. No code written this session; this is the design the
webhook-listener extension and a new CDKTN construct should be built against.

**Supersedes, explicitly: "Dispatch is human, not app-driven."** That rule
solved a real problem — the scarce resource is human review throughput, so the
person who reviews decides when it gets written — and this session does not
discard the problem, it re-solves it under a different trigger. What changes:
the developer's act of opening Claude Code against a local checkout is
replaced by moving the story `To-Do` → `In-Process` on the tracker. What's
preserved: it's still a human, still deliberate, still visible on the board.
Two consequences fall out of removing the local terminal from the sequence,
each with its own fix below rather than being waved past: the branch used to
get created as part of the same manual act, and the reviewer used to be
whoever was sitting at that terminal.

**The app creates the branch, mechanically, before dispatch.** This resolves
the item the prior session left "left strict — strict is reversible" and its
same-day, never-answered follow-up both at once, and it resolves them the same
way: not "the developer does it" (there's no developer act to hang it on
anymore) and not "the specialist self-serves it" (the layering principle
already draws this line — matching a tracker's `gitBranchName` field to a `git
branch` command is mechanical, no judgment involved, so it's the app's job,
not an agent's). The specialist's own behavior is unchanged: it still verifies
the chain against real git history rather than trusting the name, and a
mismatch is still `specialist:blocked`. What's new is that by the time the
specialist runs, the branch already exists, created by the app in the same
action that dispatches.

**Reviewer-of-record replaces "whoever dispatched."** The app records whoever
moved the status as the requested reviewer on the specialist's eventual PR
(a mechanical git-host call, same category as branch creation). This is the
literal re-implementation of the property the old rule protected — the person
who will review decides when it gets written — just moved from an implicit
binding (you're at the terminal, so it's you) to an explicit one (you moved
the status, so it's you).

**A pre-dispatch dependency check, generalized across every tier the app
wakes, not written yet anywhere.** Before creating a branch and dispatching —
a specialist for a story, or Specification for an epic — the app reads that
issue's `dependsOn` and confirms every entry is Done. This is a plain tracker
read, not agent judgment, which is why it belongs in the app and why it runs
before the Anthropic call rather than being left for the dispatched agent to
discover mid-run (today, a premature dispatch burns a real activation before
anything notices — moving the check earlier is strictly better, since it's
free to run and prevents the spend instead of wasting it). On failure the app
does not touch status — humans move statuses, the app doesn't get to undo
one — it declines to dispatch and posts a comment naming which dependency
isn't Done, leaving the issue visibly inert rather than silently stuck. This
is a third comment case alongside the two the write-path collapse already
named (infra failure, tool failure): **dependency not satisfied**, caught
deterministically, never a crash. Proposed label for board visibility,
parallel to the specialist's own `specialist:blocked`: `dispatch:blocked` —
distinguishes "the app declined to fire" from "the specialist ran and found a
broken chain." One implementation note that matters: "Done" is relative to
the dependency's own tier — a story's dependency is Done when it merges into
the epic branch; an epic's dependency (the closing epic's case, below) is
Done when it merges into the BRD branch. The check is the same shape at every
tier; the definition of Done it resolves against is not, and the code should
not hardcode one. (Built for stories only — `checkDependencies` in the
dispatch workflow, 2026-08-05. The epic half was dropped 2026-09-24; see the
next note. `dispatch:blocked` was never added: the workflow comments and moves
the story back to To-Do instead.)

**Execution surface: Claude Agent SDK, not Claude Code.** Same correction as
the dispatch rule, same reason. "A Claude Code agent driven by a developer
prompt" described the CLI, built for a human driving it interactively. With
dispatch app-triggered, the correct surface is the Agent SDK — the library
form of the same engine, meant to be embedded in the app's own orchestration.
Nothing about the specialist's own definition changes: same two MCPs, same
orientation logic, same PR-not-merge handoff. Only how it gets woken and what
process embeds it changes.

**Isolation: a custom container on the team's existing ECS Fargate, distinct
from the listener's Fargate service.** Worth stating as its own line because
the name is shared and the shape isn't: the webhook listener is a single
always-on task (`desired_count = 1`, in-memory dedupe and debounce state, per
the hosting session above) — the specialist sandbox is the opposite shape,
one ephemeral task per dispatch, as many concurrent as there are stories being
worked. They should not share a task definition or a scaling policy; whether
they share a cluster is an infrastructure convenience question, not a design
one. Unit tests run in this same sandbox — mocked, no nested Docker needed.
Standard container isolation per Anthropic's own documented tiers; nothing
exotic required here.

**Integration and E2E run in GitHub Actions, not a new AWS service.** Fargate
cannot run the team's docker-compose stack — no privileged mode, no Docker
socket mount, by AWS's own design, not a workaround-with-effort gap. GitHub
Actions runners are full VMs and ship with Docker and Compose already, which
is what the team's existing CI already runs on. Reuses infrastructure and
tooling already in place rather than introducing a second CI system to do the
same job. The dedicated integration-test story's PR and the E2E story's PR are
what trigger this stage; every other story's PR stays on the Fargate sandbox's
unit runner.

**Cross-repo checkout policy for any docker-compose run, three cases.** The
point of docker-compose — everyone runs the same services the same way,
every time — only holds if every service is checked out at the right ref, and
"the right ref" has three answers depending on the service's relationship to
what's under test: a surface this epic touches → that epic's branch; a
surface this BRD touches but this epic doesn't → that surface's current BRD
branch, so a running epic's tests reflect the BRD's actual in-flight state and
can catch a cross-epic break before the closing epic's suite is the only
thing looking for it; a surface this BRD doesn't touch at all → `main`.
`actions/checkout`'s native support for multiple repos at multiple refs into
named subdirectories is a direct match for this, mirroring the developer
workspace layout already in place (sibling surface repos plus the framework
clone).

**Temporal, not a new AWS orchestration service, sequences the multi-stage
async flow.** Dispatch → wait for the specialist → trigger CI → wait for the
result → gate on human review → proceed is exactly the shape of a long-running,
human-gated, durable workflow, and it's infrastructure the team already
operates. Exact workflow/activity boundaries are implementation, not design,
and belong to whichever session writes the code — the design commitment is
only that this orchestration lives in Temporal rather than being built new.

**Carried over unchanged from earlier in this design conversation, restated
here because this is the section a future session will read for the full
picture:** the specialist never holds a raw GitHub, Linear, or gateway-processor
credential directly — a proxy outside its sandbox injects them into requests.
Network egress is allowlisted to the Anthropic API (or configured provider),
GitHub, Linear, and the specific gateway-processor test endpoints the
integration suite reaches — nothing broader, and this needs verifying as
sandbox-only credentials, separate from anything with production reach, not
assumed. `maxTurns` is set on every Agent SDK session, since sessions do not
time out on their own. The specialist has no write access to test files during
the integration/E2E stage, and no write access to whatever environment/gateway
configuration determines which endpoint or credential set gets used; a diff
that touches either anyway is a mandatory-human-review flag on the resulting
PR regardless of what else passed.

*Where each of these stands (2026-09-24).* `maxTurns` is set on every session.
The egress allowlist and the credential-injection proxy are parked — see the
next entry, "Specialist-sandbox infra, first PR." The "sandbox-only
credentials" check has its answer: since 2026-08-11 the sandbox reads the same
parameters as the listener, accepted as the current state ("One SSM prefix for
every stack"). The rule against writing test files or environment config
during the integration/E2E stage is dropped: the specialist never runs that
stage (2026-08-07, "E2E execution moves from the story's own PR to the
epic→BRD PR"), and every story PR already gets a human reviewer working from
the acceptance-criteria trace (2026-09-17).

**BRD closure, the second half of this session.** A fourth epic, created at
slice time alongside the design and evidence issues, not added by the
architect after the fact. The original idea — have the architect author a
cross-epic epic once the real ones are visibly built — asks too much from a
blank issue, exactly the "empty box gets ignored" failure the seed-don't-blank
principle already exists to prevent. Creating it at Intake time, in the same
slice action as the other epics, also resolves a mechanical problem that a
later-created epic wouldn't have solved as cleanly: `gitBranchName` is
assigned by the tracker the instant an issue exists, independent of repo
coordinates (those arrive later, at Specification), so Intake already holds
every sibling epic's branch name at the moment it creates this one and can
seed the closing epic's description with them as literal text — no
placeholder, no forward reference. Same `dependsOn` mechanic that already
orders every other slice handles the blocking (closing epic depends on all
three others); nothing new to build there. **Inherited, not fixed:** an epic
spanning two surfaces still gets two epic branches "related by naming
convention and nothing else" (open item, prior session) — the closing epic's
seed is only as reliable as that convention already is, and a wrong pairing
there now also produces a wrong seed here.

*Dropped 2026-09-24, never built.* The four paragraphs that follow — the
Specification gate, its consequence for release, its cost, and dependency
granularity — describe a check that was never implemented, and the architect
decided not to build it: an epic's Specification runs whenever a human releases
the epic, and only story dispatch checks dependencies. See "The ledger stops
keeping a to-do list" at the end of the file.

**The dependency block gates any epic's Specification pass, not just
Decompose — a general rule the closing epic merely was first to force, not a
special case of it.** Every epic's Specification runs against the codebase as
it stands when Specification wakes; if that epic's own `dependsOn` names
another epic that hasn't merged yet, Specification is reading that
dependency's *plan*, not its *code* — the same map-fiction risk the
specialist model already rejected at the story tier ("read the dependency's
actual merged code, not the story's description of it"), one tier up. The
pre-dispatch dependency check already covers this generically at the
mechanism level; what changes here is recognizing the rule applies to every
epic-to-epic dependency the slice map records, not only the closing epic's
dependency on the other three — that dependency was simply the first one to
exist and force the question. (The architect's question, generalizing the
closing-epic case: shouldn't a dependent epic not be sliced or shaped until
its dependency is actually ready, since cross-cutting things a dependency
introduces can only be picked up once it's real?)

**Consequence for release, not just Specification: the human release
decision stays as-is, and the mechanical check is the backstop, not a
redesign of metering.** An epic still only reaches Evaluation when a human
releases it from Backlog — release remains deliberate and human, unchanged.
What's new is only that releasing a downstream epic before its dependency
has merged no longer silently produces a bad map: the pre-dispatch check
catches it and posts the same dependency-not-satisfied comment as any other
case, rather than requiring whoever decides release to already hold the
dependency graph in their head.

**Real cost, named rather than absorbed silently: this trades shaping-tier
parallelism for correctness, and that's worth someone noticing before it's
felt.** Previously only a dependent epic's *story execution* waited on its
dependency merging; gating Specification too means the dependent epic's
whole shaping tier — architect and designer review time included — now
waits as well. For a BRD with a real dependency chain across epics, that
stretches elapsed time beyond what the current design assumed — the same
throughput-for-correctness trade the spec-readiness gate and release
metering already make elsewhere in this system. Mapping fiction is worse
than mapping late, so the trade stands, but it should be visible, not
discovered.

**Open, not decided: dependency granularity.** As recorded today, an
epic-to-epic dependency appears to block on the *whole* upstream epic, so a
downstream epic waits for everything in it to merge even when only one
story's output is actually depended on. Recording the dependency at the
story or capability grain instead would let Specification start the moment
the specific depended-on thing is real, without waiting on unrelated work in
the same upstream epic. More precise, more to build; worth revisiting once
it's clear how often epic-to-epic dependencies are narrow versus genuinely
epic-wide in practice, rather than guessed at now.

**Consequence worth being explicit about, flagged rather than smoothed over:
this epic's Specification pass asks a different question than every other
epic's.** Every other epic's architect/designer gate is existence — does this
endpoint, this field, this behavior already exist or need building. Nothing
in the closing epic is newly built; everything it references was already
classified by whichever epic built it. What the architect and designer are
actually confirming here is closer to "are these the right anchors for this
cross-epic flow" than "does this exist yet." Same two-reviewer mechanism,
genuinely different verification underneath it. **Decided 2026-08-04: leave
`specification-agent.md` unmodified for now** (the architect). Generic phrasing runs
against the closing epic as-is — every row it produces should simply resolve
`existing`, which is a faster gate, not a broken one. Consistent with this
ledger's standing practice of fixing what a real run shows rather than what a
session anticipates: revisit only if an actual closing-epic run produces a
confused map or a checkpoint that reads like the wrong question, per the two
options weighed above.

**No new product code is written here — but new test code is, and that's
worth being precise about rather than saying "no code" flatly.** The closing
epic's stories are E2E-type only; nothing implementation-tier belongs in it.
But a cross-epic flow by definition has zero existing coverage anywhere — no
single epic's own E2E story could have tested it, since that story only ever
exercised what its one epic delivered. The design issue's cross-cutting
experience rules (the artifact already established as the one place such
rules live) and the BRD's capability map are what Intake seeds this epic's
scenarios from — marked inferred, same surmised/confirm discipline as
everywhere else this pattern is used, not authoritative until whoever reviews
confirms or corrects it.

**Three-way sign-off, on the closing epic issue, not the BRD project.** Not a
style preference — the project object can't host it. A comment on a Linear
project doesn't fire the webhook; only project updates do, and the entire
ask/checkpoint/reply mechanism every agent in this pipeline already leans on
depends on replies waking an agent, which requires an issue. Confirmed
separately: Linear projects do carry labels, but not the same label set as
issues, so even if the webhook problem didn't exist, the label vocabulary
wouldn't transfer cleanly either. (2026-09-25: Linear now sends webhooks for
project comments, so the first reason no longer holds; the label-set reason
still does.) Labels, same AND-gate shape as the spec
tier's: `brd:awaiting-architect`, `brd:awaiting-pm`, `brd:awaiting-designer`,
each cleared independently the moment that reviewer signs off, in any order;
`brd:resolved` once all three are clear.

**Each reviewer is checking something different, and the PM's check is a
different verification mode than anything else in this pipeline.** Architect:
technical completeness — every epic merged into BRD branch, cross-epic E2E
green, no open blockers. Designer: the cross-cutting experience rules from the
design issue actually hold once epics are merged together — the first point
in the whole pipeline where that's even checkable, since no single epic could
verify it alone. PM: not a technical or artifact-comparison judgment at all —
sees what shipped, confirms it works, can speak to it. Deliberately kept
low-ceremony: no capability-row rollup, no recorded walkthrough, no required
artifact — if the PM says it's good, it's good. Verified against the
redeployed environment, not a report; the same environment already being
stood up for the closing epic's own E2E suite, redeployed on demand rather
than kept running, so nothing new needs building to host this. **Not pinned
down:** what actually triggers the on-demand redeploy for this specific
walkthrough — app-triggered the moment the closing epic's gates open, or a
manual act by whoever's reviewing. Implementation detail, not a design gap,
but a real one to close before this is coded. (Superseded in part 2026-09-02:
this three-way sign-off and walkthrough now happen per epic, against a
cumulative environment; the closure gate keeps only what the whole BRD alone
can answer. See "An epic is done when it has run and been signed off.")

**`brd:resolved` is a pure human-to-human signal — the only resolved-label in
this pipeline that doesn't wake anything.** Every other `*:resolved` label is
an agent trigger (`spec:resolved` wakes Decompose). This one isn't, because
there's no tier above the BRD for anything to wake into. The architect sees
all three approvals landed and merges BRD branch into `main` directly in
GitHub — no webhook, no automation, a single terminal action per BRD that
isn't worth building a trigger for.

**Project → Done is a separate, manual, asymmetric act — confirmed, not a
gap.** Every issue underneath a BRD reaches Done as a side effect of a PR
merge (stories into their epic branch, epics including the closing one into
BRD branch), which Linear already manages without the app doing anything.
The project itself doesn't get this for free: Linear doesn't tie project
status to PR merges the way it does issues, so there's no event for the app
to hang a move-to-Done on, and by the time it would fire every child issue
is already Done anyway — nothing to race or reconcile. The architect moves
the project to Done by hand, right after the `main` merge. This is
deliberately asymmetric with the project's other end: Backlog → In Progress
is app-executed, authorized by the slice checkpoint approval, because
something downstream needed a legible signal at that end. Nothing downstream
needs one at Done, so it isn't built, and that's a design choice, not an
oversight to fix later.

**Managed Agents, resurfaced and set aside a second time.** Came up early in
this design conversation as the Anthropic-hosted alternative to everything
above, and never explicitly closed out — worth recording honestly as
considered, not silently dropped. Set aside again on the same non-technical
grounds as the first time: the specialist sandbox lands on infrastructure the
team already operates, and a payment-processing client engagement puts real
weight on being able to state precisely where its code executes.

## Specialist-sandbox infra, first PR — two scoped-down gaps (2026-08-04)

The automated-dispatch session above committed to a specialist sandbox with
egress allowlisted to Anthropic/GitHub/Linear/gateway-processor-test endpoints
only, and a credential-injection proxy so the specialist container never
holds a raw external credential directly. Building the CDKTN infra
(`infrastructure/constructs/specialist-task.ts`,
`infrastructure/stacks/specialist-sandbox.ts`) surfaced that neither is a
same-session build, and both were narrowed rather than silently dropped —
recorded here per this document's own provenance contract.

- **Egress is unrestricted (`0.0.0.0/0`), not allowlisted, in this first PR.**
  Security groups filter by CIDR/prefix list only, and none of Anthropic,
  GitHub, or Linear publish IP ranges stable enough to allowlist that way —
  unlike AWS's own services, which is what makes prefix-list rules workable
  elsewhere in this project. Real domain-level filtering needs a NAT gateway
  plus a forward proxy, or AWS Network Firewall's domain-name rules, either of
  which is its own design and build. Narrowed, not dropped: recorded as a
  Known gap in `infrastructure/README.md`, same treatment as the listener's
  own two accepted gaps, so it stays visible rather than reading as done.
  (Parked 2026-09-24, for the dispatch workers too. Reopen before an
  engagement whose security review requires domain-level egress control.)
- **Secrets are direct, sandbox-scoped SSM parameters, not a
  credential-injection proxy.** The proxy has its own unsettled design
  questions — where it runs, how it authenticates a sandbox task, its
  request-signing story — none of which are answered yet. What's preserved is
  the substance of "never a production credential": the sandbox reads its own
  parameters under a prefix distinct from the listener's
  (`specialist-sandbox.parameter-prefix`), through the same
  execution-role-scoped-`ssm:GetParameters` mechanism the listener already
  uses. The proxy remains the target design; this is the interim that keeps
  the sandbox buildable without it. (Superseded 2026-08-11: the separate prefix
  is gone and the sandbox shares the listener's credentials — see "One SSM
  prefix for every stack." The proxy is parked; reopen alongside the egress
  allowlist.)
- **The task definition has no caller yet.** Nothing calls `ecs:RunTask`
  against it — that's the Temporal-workers piece, not built this session.
  This stack only registers the task definition and publishes its outputs
  (cluster arn, task definition arn/family, role arns) via remote state, the
  same handoff shape `network` already uses for `listener`.
- **The specialist's ECR repository and container image do not exist.** No
  Dockerfile, no application code, no CI push target — `specialist-sandbox`
  reads the repository as a data source exactly like `listener` does, but
  unlike the listener's, this one will not successfully apply until something
  populates it. Recorded as a prerequisite, not a bug.
- **The secret parameter list (`ANTHROPIC_API_KEY`, `LINEAR_AGENT_API_KEY`,
  `GITHUB_TOKEN`) is provisional.** No specialist entrypoint exists to define
  a real `.env.example` the way the listener's parameter list mirrors
  `webhook-listener`'s — this is the minimum the automated-dispatch design
  names, not a verified contract. Revisit once the specialist's own code
  exists.

## Temporal-workers infra, first PR — PrivateLink, infra-only, and a real tooling gap (2026-08-04)

Second piece of the automated-dispatch design, following the specialist
sandbox above. Three decisions confirmed with the architect before designing:
Temporal Cloud account and admin API key already exist (out-of-band
prerequisite, same category as the AWS account itself); connect via
PrivateLink rather than Temporal Cloud's public endpoint (an Interface VPC
Endpoint doesn't need a NAT gateway, so it doesn't reopen the no-NAT decision
the `network` stack already made — cheaper than the NAT gateway rejected
there, and matches the Example Payments reference project's own
`CloudPrivateLink`/`NamespaceWithApikey` constructs); infra only, no worker
application code, same scoping precedent as the specialist sandbox.

- **RESOLVED same day: a genuine verification gap, surfaced by the tooling
  itself, not by choice.** Unlike `@cdktn/provider-aws`, there is no prebuilt
  `@cdktn/provider-temporalcloud` npm package (confirmed via `npm view`) —
  the Example Payments reference project generates its bindings locally via
  `cdktn get`, which shells out to the Terraform CLI, and this session had
  neither `terraform` nor `tofu` on PATH. `constructs/temporal-namespace.ts`
  and `stacks/temporal-workers.ts` were written against the conventional
  generated import path and property casing, inferred from the reference
  project's C# namespace rather than confirmed against real bindings —
  recorded as "not yet typecheckable in this session," a different category
  of gap than "not yet applyable." The architect ran `npx cdktn get` on their own
  machine the same day: every inferred import path and property name was
  correct on the first try — `npm run typecheck`, `npm run test:unit`, and
  `npm run synth` all pass clean, and the synthesized JSON confirms the real
  resource types (`temporalcloud_namespace`, `temporalcloud_service_account`,
  `temporalcloud_apikey`, `temporalcloud_connectivity_rule`, plus a real
  `aws_ecs_service`). The gap was real while it lasted; it didn't cost a
  rewrite.
- **Two secret values reach Terraform state here, the one exception to this
  project's "only an ARN reaches synth" rule established across every other
  stack.** The `temporalcloud` provider authenticates with an admin API key
  that has to be a literal string at synth time — Terraform providers don't
  support the ARN-indirection ECS container secrets use, so that one value
  (read from its own out-of-band SSM parameter) is unavoidably in state. The
  namespace's generated worker API key has the same shape from the other
  direction: the provider hands back a token as a resource attribute rather
  than something already in SSM, so the stack writes it into a new SSM
  parameter itself before handing it to the worker service the normal way.
  Both flagged in the class comment and README, not hidden.
- **A worker service, not a task definition, unlike the specialist
  sandbox.** A Temporal worker is a long-lived poller; `desiredCount` is a
  plain config value rather than an asserted singleton, since Temporal
  workers are safely concurrent with no in-process shared state to split —
  the opposite constraint from the listener.
- **The worker's own ECR repository, Dockerfile, and application code don't
  exist**, same posture as the specialist sandbox's own not-yet-populated
  repository.

## `specialist-runner` — the first specialist application code (2026-08-04)

Third piece of the automated-dispatch design, and the first that isn't pure
infra: the program that actually runs inside the `specialist-sandbox` ECS
task. Confirmed with the architect: backend and frontend specialists only (tests/e2e
need the GitHub Actions cross-repo checkout this session already deferred);
also ships a Dockerfile and CI workflow so `intent-to-production-specialist`
(the ECR repo `specialist-sandbox` has read as an empty data source since it
was built) finally gets an image.

- **A real ambiguity in the specialist definitions, resolved rather than
  guessed past.** `agents/specialist-backend.md` and `-frontend.md` both say
  "you work in a local checkout... run git directly" in one section and "you
  touch two systems, each through its own MCP: source control... and the
  issue tracker" in another. Resolved as: local git handles
  clone/checkout/commit/push (unavoidable — the definition requires running
  the actual test suite and verifying acceptance criteria against real
  output, which no MCP tool can do, and step 3's branch-ancestry check needs
  real repository history a shallow clone doesn't carry). GitHub's MCP server
  is attached specifically for opening the pull request — the one action
  local git without `gh` can't do. Flagged with the same "VERIFY before
  relying on this in production" honesty `activation-runner.ts` already
  applies to its own MCP assumptions, not presented as confirmed.
- **The framework clone's staleness gap (flagged as an open item under the
  manual dispatch session) is closed by construction, not by discipline.**
  `workspace.ts` clones `intent-to-production` fresh every run rather than
  baking `agents/`/`skills/` into the image — a per-run clone cannot go stale
  the way a human's forgotten `git pull` could.
- **Execution surface confirmed: `@anthropic-ai/claude-agent-sdk` is a real,
  installable package** (checked `npm view`, then inspected its shipped
  `sdk.d.ts` directly — `query()`, `McpHttpServerConfig`, `permissionMode:
  'bypassPermissions'` paired with `allowDangerouslySkipPermissions: true`,
  `maxTurns` — rather than guessing at the API the way the `temporalcloud`
  provider bindings had to be guessed at before `cdktn get` confirmed them).
- **This runner does not decide complete/waiting/blocked.** Same posture as
  the shaping tier's `activation-runner.ts`: the specialist's own Linear MCP
  writes are the outcome record. The one direct tracker write this package
  makes (`tracker-fallback.ts`) exists only for the case the specialist's own
  writes can't cover — a startup failure before Claude gets a turn at all —
  mirroring exactly why `postErrorComment` exists in `tracker-notifier.ts`.
- **Named limitations, not solved here:** Node-only target surfaces (the
  image ships `node` + `git` only); no sibling-repo reads (a full-stack
  epic's frontend story confirming the real backend contract needs the app to
  know which sibling repos exist for a given epic — nothing does yet); no
  caller (`RunTask` invocation is the Temporal worker's job, not built this
  session). (2026-09-24: the caller was built 2026-08-05 and the image gained
  Python and .NET on 2026-09-19. Sibling-repo reads are parked: the runner
  still clones one repo. Reopen when an engagement's surfaces first sit in
  separate repos — the same condition as the parked branch-topology item.)
- **RESOLVED same day: the image build itself.** Docker Desktop's engine
  wasn't reachable when this was first written; once it was up, `docker build
  -f specialist-runner/Dockerfile specialist-runner` succeeded clean. Spot-
  checked further: `git` and `node` are present, and `npm ci` resolved the
  Agent SDK's platform-specific native binary
  (`@anthropic-ai/claude-agent-sdk-linux-x64`) automatically via its own
  optional dependencies — no special Dockerfile handling needed, confirming
  that assumption rather than leaving it open. Ran the image with no dispatch
  context set: it failed in under a second naming the first missing var
  (`SPECIALIST_TYPE`) and exited `1` — the fail-fast behavior working exactly
  as designed, not just as written. What's still unverified: a live dispatch
  against real credentials and an actual story/epic/branch chain, which
  needs a target repo and tracker state that don't exist yet.
- **Model and effort made explicit, same day (the architect's correction).** The
  first cut of `run.ts` left `model`/`effort` unset on the `query()` call,
  relying on the Agent SDK's own default. The architect's rule: never default these —
  an unset value silently tracks whatever the CLI's default happens to be on
  a given build, drifting behavior out from under this codebase without a
  line changing here. Fixed via a new `claude-config.ts`
  (`CLAUDE_MODEL`/`CLAUDE_EFFORT` env vars, defaults `claude-sonnet-5`/`high`,
  effort validated against the SDK's own five levels), mirroring
  `activation-config.ts`'s existing separation of uniform tuning knobs from
  per-dispatch identity. Generalizes beyond this one file: any future code in
  this project that calls a Claude API/SDK should set model and effort
  explicitly, never rely on a default.

## `dispatch-worker` — the Temporal workflow that dispatches specialists (2026-08-05)

Fourth piece of the automated-dispatch design, and the one that connects the
previous three: `temporal-workers` (infra) had nothing running in it, and
`specialist-sandbox` (infra) had no caller. Confirmed with the architect: stop at
"dispatch → wait for the specialist" (CI-wait/human-review-gate deferred —
no automation gap there, just an event this workflow doesn't block on for
v1); build the workflow/worker only, not the webhook-listener trigger (a
separate piece, kept apart from webhook-listener's own already-flagged
routing rebuild); source the ECS RunTask target config from env vars the
worker reads at startup, wiring those into `temporal-workers.ts`'s container
environment deferred to whenever that stack is next touched.

- **A real gap surfaced during design, not assumed away, tightened rather
  than worked around.** Two things this workflow needs to read mechanically
  — a story's blocking dependencies, and a surface's repo base — were
  recorded as free-form prose by the shaping-tier agents, format-by-example
  only. Confirmed with the architect: tighten both, surgically, same pass.
  `skills/story-contract/story-contract.md` and `agents/decompose-agent.md`
  now require each blocking-dependency entry to be its own bullet line with
  the bare identifier as the first token. `agents/specification-agent.md`
  now requires a fixed-form line per surface when a repo base is recorded
  (`Repo base — <surface>: <host>/<org>/<repo>/<ref>`). Neither edit
  relocates where the data lives — still a story description section, still
  an epic thread comment — only the format, so `activities/check-
  dependencies.ts` and `activities/resolve-repo-base.ts` can parse them
  without depending on any particular wording around the fixed part.
- **Package layout mirrors the reasoning already established for
  `specialist-runner`:** activities are plain async functions doing real IO
  (Linear GraphQL, GitHub REST, the AWS ECS SDK); the workflow
  (`workflows/dispatch-story-workflow.ts`) runs in Temporal's deterministic
  sandbox and imports only a type-only `activities/interface.ts`, never the
  real implementations — `worker.ts` is the one module that imports both and
  binds config-injected activity closures to the names the workflow calls.
- **Confirmed, not guessed: `NativeConnection.connect({ address, tls,
  apiKey })`** (`@temporalio/worker`, distinct from `@temporalio/client`'s
  `Connection` — this process executes workflows, it doesn't start them) —
  read directly from the installed package's own `connection-options.d.ts`.
  Matches the container env vars `temporal-workers.ts` already sets
  (`TEMPORAL_HOST`, `TEMPORAL_API_KEY`).
- **Confirmed, not assumed: Temporal's own workflow bundler compiles the
  `.ts` workflow file directly.** Ran `bundleWorkflowCode()` standalone
  against `dispatch-story-workflow.ts` before trusting `Worker.create` to do
  it implicitly — webpack compiled it into a 1.47MB bundle with no `ts-node`
  step, confirming this works under `tsx` (no separate build step) the same
  way it does for every other package here.
- **`await-specialist-task.ts` is a long-running, heartbeating activity, not
  a single call with a short timeout** — a specialist run can take a long
  time, the same "does not time out on its own" property `maxTurns` exists
  for one level down. Polls `ecs:DescribeTasks` until `STOPPED`, heartbeats
  every poll so Temporal doesn't mistake a long-but-alive run for a hung one.
- **The workflow never decides complete/waiting/blocked itself** — same
  posture as the shaping tier's own activation runner. It reads the
  specialist's own outcome label once the ECS task stops; `"unknown"` is a
  real, named fourth outcome (the container could exit with no label at all
  — a crash `specialist-runner`'s own fallback comment couldn't reach), never
  silently folded into one of the three real ones.
- **Named gaps, not silently dropped:** no `dispatch:blocked` label (a
  comment carries the same information; applying the label correctly needs
  the issue's current labels read first — Linear's label-write API replaces
  the whole set — a small subsystem not built for the marginal gain); only
  `github` supported as a repo-base host; the four new `SPECIALIST_*` env
  vars aren't wired into `temporal-workers.ts` yet; no webhook-listener
  trigger exists to actually start this workflow.
- **Verified for real, not claimed:** typecheck, all 18 unit tests
  (dependency/repo-base parsers, RunTask container-override construction,
  outcome-label resolution), a real `docker build`, and running the built
  image with no env vars set — failed in under a second naming
  `TEMPORAL_HOST` as the first missing var, exit code 1. No live workflow
  execution is possible or claimed — needs a real Temporal Cloud connection,
  AWS credentials, and an actual story/epic/branch chain against live
  tracker and GitHub state.

**Correction, same day: this session didn't use the `temporal-developer`
skill, and it should have.** The architect asked directly whether it had been —
answer was no, this was built from general Temporal knowledge plus reading
the installed SDK's own type definitions. Loading the skill's TypeScript
reference afterward surfaced three real gaps, not stylistic ones:

- **`worker.ts` used `workflowsPath` unconditionally** — the skill's own
  gotchas doc calls this out by name: "runs the bundler at Worker startup,
  which is slow and not suitable for production." Fixed: a new
  `scripts/build-workflow-bundle.mjs` pre-builds `dist/workflow-bundle.js`
  (the Dockerfile now runs it at image build time), and `worker.ts` prefers
  that bundle when present, falling back to `workflowsPath` only when
  running from source without a build step. Re-verified: a real
  `docker build` produces the bundle at build time, and it's present in the
  final image.
- **No workflow-level test existed** — only the activities' pure helper
  functions were tested; `dispatch-story-workflow.ts`'s actual sequencing
  and branching were never exercised. Fixed:
  `workflows/dispatch-story-workflow.test.ts` runs the real workflow code
  against a real local Temporal test server
  (`TestWorkflowEnvironment.createLocal()`) with every activity mocked —
  covers the not-ready short-circuit and the full six-activity sequence,
  asserting exact call order. This actually ran, downloading and starting a
  real Temporal CLI dev server in this session — not a claim, both tests
  passed.
- **`resolveRepoBase`'s missing-base error and `createStoryBranch`'s
  permanent failures threw a plain `Error`**, which Temporal retries
  generously by default (up to 100 attempts) — for a config problem
  (missing repo base, unsupported host, a 4xx from GitHub), that would have
  kept re-fetching and re-posting the same "dispatch blocked" comment on
  every retry, forever, since retrying can't fix a human-recording gap.
  Fixed: both now throw `ApplicationFailure.nonRetryable`. Also added a
  domain-specific `retry: { maximumAttempts: 3 }` to the workflow's four
  quick activities (Linear/GitHub/AWS calls) — the skill's own advice is
  "only set retry options if you have a domain-specific reason to," and
  bounding retries against paid, rate-limited external APIs is one.

What held up on review: the type-only activity import
(`activities/interface.ts`), no Node.js modules in the workflow file, the
workflows/activities file split, and the heartbeating long-running activity
all already matched the skill's own patterns — arrived at independently,
not by luck, but worth having the skill confirm rather than assume.

**Same-day follow-up: "matched the pattern" wasn't the same as "was
tested."** The architect asked to focus specifically on testing and pointed at the
Temporal TypeScript SDK's own GitHub repo for examples rather than the
skill's docs alone. Reading `temporalio/samples-typescript`'s `hello-world`
sample confirmed the workflow test already written
(`TestWorkflowEnvironment.createLocal()` + `Worker` + `worker.runUntil`)
matches their own canonical pattern almost exactly. But it also surfaced
that `await-specialist-task.ts` — the one activity calling
`heartbeat()`/`sleep()` from `@temporalio/activity`, both of which need a
real Activity Context to mean anything — had zero test coverage; only the
activities with pure, context-free logic had tests. Reading
`@temporalio/testing`'s own source
(`packages/testing/src/mocking-activity-environment.ts`) directly (not
guessing at its API) confirmed `MockActivityEnvironment` runs a function
inside a real Context and exposes `heartbeat`/`cancel` as events/methods —
exactly what this activity needed. Refactored it to take its ECS lookup as
an injected function rather than constructing a client internally (same
"explicit parameter" discipline as `create-story-branch.ts`'s `githubToken`
already), added `await-specialist-task.test.ts`: polling-to-STOPPED with the
right heartbeat sequence, already-stopped resolving immediately, an
undefined ECS status heartbeating as `"unknown"`, and — the one that
actually matters most — mid-poll cancellation genuinely rejecting the
activity, confirmed rather than assumed. All 24 tests pass; a fresh
`docker build` after the refactor still succeeds.

## Finishing the wiring — `temporal-workers` can now actually dispatch (2026-08-05)

The smallest remaining piece connecting what's already built: `temporal-
workers.ts` reads `specialist-sandbox`'s outputs via remote state (a new
`specialistSandboxStackOutputFromRemoteState`, mirroring the existing
`network` reader) and passes `dispatch-worker` the five `SPECIALIST_*` env
vars it already documented as its contract. `SPECIALIST_CONTAINER_NAME`
needed no new output: `specialist-task.ts` derives the container name and
the task definition family from the same `formatName(config.name)` call, so
they're identical by construction — confirmed by re-reading that file rather
than assumed.

- **The worker's task role had zero IAM permission to dispatch anything —
  caught before this was called "done," not after.** Registering the ECS
  service and passing env vars isn't the same as being allowed to act on
  them: `ecs:RunTask` and `ecs:DescribeTasks` need explicit permission
  scoped to the specialist-sandbox cluster/task-definition, and `RunTask`
  additionally requires `iam:PassRole` on both roles the target task
  definition references — omitting that is the single most common cause of
  `RunTask` failing with AccessDenied. Added a `dispatchTarget` config field
  to `TemporalWorkerService` and a scoped policy (`ArnEquals` on
  `ecs:cluster` for both actions, since `DescribeTasks` has no static
  resource to scope to before a task exists) — confirmed by inspecting the
  synthesized IAM policy JSON directly, not assumed correct from the code.
- **A real synth-passes-but-apply-breaks bug, caught by inspecting the
  actual synthesized output rather than trusting a clean `npm run synth`.**
  `SPECIALIST_SUBNET_IDS` needed `network.publicSubnetIds` joined into one
  string — this is precisely the "Array.join on a remote-state token list"
  failure this ledger's own "Three things only building it revealed" entry
  once claimed and then struck as unverified, since nothing in the shipped
  code had ever actually attempted it. This is the first real instance.
  `Fn.join` (Terraform's own join, not JS's) fixed the token-list problem,
  but its own call syntax embeds literal quote characters (`join(",", ...)`)
  which broke a level up: `temporal-worker-service.ts`'s
  `container_definitions` field was built with plain `JSON.stringify`, and
  CDKTF's token substitution splices a token's resolved HCL text in raw,
  without JSON-escaping it — corrupting the surrounding JSON the moment any
  embedded token contains a quote character. Confirmed by parsing the
  synthesized `container_definitions` string a second time and watching it
  fail; would have reached Terraform state as invalid JSON, which ECS itself
  would have rejected at apply. Fixed with `Fn.jsonencode` for that one
  construct's container definitions (Terraform does the JSON encoding after
  all tokens resolve, no double-encoding) — scoped to
  `temporal-worker-service.ts` only, since `single-instance-service.ts` and
  `specialist-task.ts` don't currently carry any quote-containing tokens in
  their own environment lists and aren't broken today; the same latent risk
  exists there if one is ever added.
- **Verified for real:** typecheck, all 10 infra unit tests, a full
  `npm run synth` across all four stacks, and the synthesized JSON inspected
  directly twice — once to catch the `container_definitions` corruption,
  once more after the fix to confirm the resulting HCL (`jsonencode([{...}])`
  with real expression references, not string literals) is now correct.
- **What's still missing:** nothing calls
  `WorkflowClient.start(dispatchStoryWorkflow, ...)` — the webhook-listener
  trigger remains a separate, tracked follow-up, deliberately kept apart
  from webhook-listener's own already-flagged column→label routing rebuild.

## Ad-hoc synth checks became real tests (2026-08-05)

The architect's correction: the previous entry's verification — one-off `node -e`
scripts parsing `cdktf.out/` JSON by hand, run once and thrown away — caught
a real bug but left nothing behind to catch a regression. "All of these
little checks you are doing at each change should be tests. You should make
a change, run the tests and catch things that break." Also asked whether the
`cdkterrain` skill had been consulted for this infra work, the same question
already asked of the `temporal-developer` skill earlier — it hadn't been.

- **`infrastructure/testing/synth-assertions.ts`** — a shared
  `assertSafeContainerDefinitions` helper encoding the exact check the `node
  -e` scripts did by hand: every `aws_ecs_task_definition`'s
  `container_definitions` must either parse as plain JSON (no token) or be
  wrapped in exactly one `Fn.jsonencode(...)` (a token present). Reused
  across every construct test below rather than re-implemented per file.
- **Construct test files added**, one per construct with either real
  branching logic or a security-relevant invariant worth locking down:
  `specialist-task.test.ts`, `temporal-worker-service.test.ts` (plus a
  regression test using a real `Fn.join` token — not a hand-typed
  lookalike string, which can't reproduce the bug — verified by temporarily
  reverting the `Fn.jsonencode` fix and confirming the test actually fails
  before restoring it), `single-instance-service.test.ts` (the listener's
  own construct, live production infrastructure with zero prior coverage —
  asserts `desiredCount === 1` as a check, not just a config value, plus the
  stop-before-start deployment percentages and the one place ingress is
  *not* empty, unlike the other two constructs), `network-vpc.test.ts` (the
  `availabilityZoneCount < 2` guard, one subnet per AZ, no NAT gateway ever
  appears), `temporal-privatelink.test.ts` and `temporal-namespace.test.ts`
  (each construct's own unsupported-region guard — two different, narrower-
  than-you'd-guess region tables, confirmed they throw for a region the
  *other* construct supports). 35 tests total across 7 files, all passing;
  `application-load-balancer.ts` and `domain-certificate.ts` were read and
  left untested — pure declarative resource wiring, no branching logic to
  regress.
- **cdkterrain skill audit — two findings, not applied.** The skill's own
  checklist item ("test constructs with unit tests if they contain logic")
  is what this entry acted on directly. Two other gotchas it names conflict
  with decisions already made and documented in this repo, so they were
  surfaced rather than silently overridden:
  - *"Never read secrets directly from environment variables... use
    `TerraformVariable` with `sensitive: true` instead."* This project
    already made the opposite call, deliberately: `base-stack.ts`'s own
    class comment states secrets are SSM parameters created out-of-band and
    injected by the ECS agent at task start, not Terraform variables. The
    one exception — the `temporalcloud` provider's admin API key, read via
    `DataAwsSsmParameter` with `withDecryption: true` — is itself already
    flagged in `infrastructure/README.md`'s Known gaps.
  - *"`.gen/` should typically be committed to version control."* This
    repo's `.gitignore` ignores `.gen/`; `infrastructure/README.md`
    documents running `npx cdktn get` after cloning instead, same as `npm
    install`. Pre-dates this session's work.
  Neither has been changed — both are considered tradeoffs already on
  record, not oversights this pass should quietly correct.
- **Verified for real:** `npm run typecheck` and the full `npx vitest run`
  (35 tests, 7 files) after every new test file, not just at the end.

## The webhook-listener dispatch trigger — automated dispatch actually fires (2026-08-05)

The piece named as deferred in both "`dispatch-worker`" and "Finishing the
wiring" above: nothing called `WorkflowClient.start(dispatchStoryWorkflow,
...)`. This session builds that caller — a fourth swim lane,
`specialist-dispatch`, closing the loop the "automated dispatch and BRD
closure" design (2026-08-04) described but didn't yet wire end to end.

Two questions that session's own text left open, both settled here rather
than assumed, since this pass is literally "the next dispatch" the earlier
open item said to settle them before:

- **`specialist:<type>` vs `spec:<type>`** — settled as `specialist:<type>`,
  matching the already-built outcome-label prefix. `story-contract.md`'s
  assignment-metadata section now states the literal prefix;
  `decompose-agent.md`'s write-sequence step and
  `docs/development-tier-dispatch.md`'s runbook (both still citing or
  hedging the stale form) are corrected to match. See the resolved note
  inline at this conflict's original observation, above.
- **Reviewer-of-record** — deliberately *not* built this pass. Wiring it
  needs a Linear webhook field (who moved the story's status) not yet
  confirmed against a live payload, and would thread a value through three
  packages (the trigger → the workflow input → `dispatch-specialist` →
  `specialist-runner`'s dispatch context → its prompt). Named explicitly in
  `webhook-listener/src/dispatch-trigger.ts`'s own docstring and in
  `CLAUDE.md`'s Agent Roster, not silently dropped — same category as this
  session's own precedent of naming what's deferred rather than building
  against unconfirmed inputs.

**Design: a fourth lane, not a new architecture — confirmed by trying it.**
`swim-lanes.ts`'s own header comment claims adding a lane is "a registration,
not a rearchitecture." Held here too, but with one small, real addition:
`LaneConfig.agent` only has to satisfy `AgentFn`'s signature, and nothing
requires going through `createActivationRunner`/`AgentLaneConfig` (built
around an Anthropic-calling lane's shape — `agentFile`, `skills`, `model`,
`templates`). `specialist-dispatch.ts` exports a plain `LaneConfig` directly
instead, whose `agent` (`dispatch-trigger.ts`'s `createDispatchTrigger`)
starts a Temporal workflow. `swim-lane-routing.ts` gained one small,
symmetric addition — `requireLabelsPresentPrefix`, the mirror image of
Specification's own `requireLabelsAbsentPrefix` — needed because both epics
and stories are `entityType: "issue"` sharing one status workflow; only a
story carries a `specialist:*` label, and that's already present
synchronously on the event (no extra I/O, keeping `route()`'s "no I/O"
property intact).

**No dependency-check duplication.** `checkDependencies` already runs as
`dispatchStoryWorkflow`'s own first activity and already posts its own
"Dispatch blocked" comment on failure — confirmed by re-reading
`check-dependencies.ts` before assuming otherwise. The trigger's only job is
gathering input (`webhook-listener/src/story-context.ts`, a small direct
Linear read: the story's `branchName`, its `specialist:*` label, its parent
epic's `id`/`branchName` — mirroring `tracker-notifier.ts`'s own raw-fetch
GraphQL pattern rather than importing `dispatch-worker/src/tracker.ts`
directly, since the two are separate npm packages with no shared lib) and
starting the workflow. `dispatchStoryWorkflow` itself is referenced by its
string type name, `"dispatchStoryWorkflow"`, not imported — same
separate-packages reasoning.

**A real correctness question surfaced and resolved during the build, not
assumed away:** should `webhook-listener/src/temporal-client.ts` read its
four `TEMPORAL_*` env vars eagerly, at module load, and throw if any is
missing — matching `server.ts`'s own `required()`/`process.exit(1)` posture
for `AGENT_USER_ID`? Tried that first, then reversed it: `AGENT_USER_ID` is
needed by every lane, but Temporal is needed by exactly one of four, and
`temporal-workers` is independently documented elsewhere as "registered but
not yet applyable" — a webhook-listener deployed before it exists would
otherwise crash at startup and take Intake/Specification/Decompose down with
it. Fixed to match `tracker-notifier.ts`'s own precedent instead: env read
once at module load (still satisfying the "read env only at module init"
rule), validated lazily on first real use (`getClient()`), so a missing
Temporal config only fails the one dispatch that needed it.

Also handled, once observed to matter: `WorkflowExecutionAlreadyStartedError`
(a duplicate webhook delivery, or a story bounced back into `In-Process`
while its own dispatch is still running) is caught and treated as a benign
no-op — not surfaced as a failure comment, since starting the same
`workflowId` twice is expected, not exceptional.

**Cross-stack change:** `listener.ts` now reads `temporal-workers`'s remote
state (namespace address/id, task queue name) and a second read (not a
second SSM parameter — the same one `temporal-workers.ts` already creates)
of `${temporal.parameterPrefix}TEMPORAL_API_KEY`, under `temporal`'s own
prefix, not `listener`'s (deliberately distinct per-stack values, same point
`specialist-sandbox-configuration.ts` already makes about its own prefix).
Real deploy-ordering consequence, documented in `infrastructure/README.md`:
on a from-scratch stand-up, `temporal-workers` now deploys before
`listener`, where the two used to be independent.

- **Verified for real:** `npm run typecheck` and `npx vitest run` in both
  `webhook-listener/` (83 tests, 9 files) and `infrastructure/` (38 tests, 8
  files, including a new stack-level test —
  `infrastructure/stacks/listener.test.ts`, using `Testing.app({context})` +
  `Testing.synth(stack)` rather than a construct-level test, since the
  change under test is in `listener.ts` itself, not a construct) — plus a
  full `npm run synth` across all four stacks.
- **What's still missing:** the reviewer-of-record thread (above), and
  Tests/E2E specialist dispatch (still the human-in-Claude-Code model,
  `docs/development-tier-dispatch.md`).

## Reviewer-of-record — built (2026-08-06)

The Linear webhook field this session's "deliberately not built" note above
was waiting on, confirmed against real payloads: the architect captured full logs
from a live sandbox run and forwarded them. Every Issue/Project webhook —
human or bot-authored — carries a top-level `actor` object
(`{id, name, email, avatarUrl, url, type}`), including on a `status_changed`
event, not only on comments. Confirmed on two real events on the same issue
(a design-tier reference issue): a human status move recorded
`actor: {name: "Example User", email: "user@example.com"}`; an
agent-driven one (Intake advancing the design issue to In Progress via MCP,
per the design-issue entry above) recorded the pipeline's own bot user
(`name: "Intent Agent", email: "agent@example.com"`) — the same field
cleanly distinguishes the two, which is exactly what reviewer-of-record
needs. `adapters/linear.ts` had been discarding it entirely for
`status_changed` (`authorId: null`, unconditionally); `TrackerEvent` had no
field to carry it at all outside `comment_added`.

**Wired through, not re-architected.** `TrackerEvent` gained `actor`
(populated for every event kind now, not just comments — `authorId` is left
untouched since the self-comment guard's semantics are comment-specific by
design). `AgentFn` gained a fifth parameter carrying it, threaded through
`agent-scheduler.ts`'s `dispatch()` and `swim-lane-routing.ts`'s
`RouteDecision` the same way `entityTitle` already was — every other lane
(`createActivationRunner`'s Anthropic-driven agents) just ignores it,
confirming `swim-lanes.ts`'s own "adding a lane is a registration" claim
extends to widening the shared contract, not only to adding a new one.
`dispatch-trigger.ts` reads it and carries it into
`DispatchStoryWorkflowInput` as `mover`.

**The one real decision: how to turn a Linear identity into a GitHub one.**
Linear gives only `id`/`name`/`email`; GitHub's requested-reviewers API needs
a login. Considered and rejected: resolving it live via GitHub's
`search/users?q=<email>+in:email` — silently fails for anyone whose GitHub
account doesn't expose a matching public email, and a silent gap here is
worse than an explicit one. **Settled (the architect): a static, architect-maintained
mapping** — `REVIEWER_EMAIL_TO_GITHUB_LOGIN`, a JSON object string parsed
once at worker startup (`worker-config.ts`'s `parseReviewerMapping`, same
"pure parse, tested directly" shape as `parseRepoBase`), same category of
artifact as the conventions spec: reviewed and kept current by a human, not
derived. Optional throughout — unset, or missing an entry for a given mover,
just skips the reviewer request for that one dispatch rather than failing it.

**`requestPullRequestReviewer` is deliberately best-effort, unlike every
other activity in this package.** Every other activity here classifies
failures into retryable/non-retryable and throws. This one never throws: a
null `mover`, an unmapped email, or a GitHub error (unknown login, rate
limit, transient failure) all just log through `@temporalio/activity`'s own
`log` and return. Reasoning: by the time this activity runs, the PR already
exists and a human is already going to review it regardless of whether this
metadata landed — failing the whole dispatch over cosmetic reviewer-request
metadata would be strictly worse than a silently-missing requested reviewer.
Called from `dispatchStoryWorkflow` right after `findPullRequest` succeeds,
before `awaitPullRequestOutcome` starts its (up to 14-day) wait.

Preserves the property named when dispatch first moved from human-in-
Claude-Code to app-driven (see "Dispatch is human, not app-driven," now
superseded, in the development-tier session above): "the person who reviews
decides when it gets written." Under manual dispatch that was automatic —
the developer typing the dispatch command was the reviewer. Under app-driven
dispatch it has to be reconstructed from the one human act that still
exists: the tracker status move.

## `dispatch-worker` — CI-wait and human-review-gate (2026-08-05)

Closes the last link in the ledger's own stated chain — *dispatch → wait for
the specialist → trigger CI → wait for the result → gate on human review →
proceed* — for the one case it applies to: outcome `"complete"` (a PR
exists). Session input: the architect confirmed the review gate is "wait for merged,
full stop," settling the one real design fork this needed.

**Two decisions, both settled rather than assumed:**

- **Review-gate model: merged, not a separate tracked approval.** GitHub REST
  has no clean single "review decision" field the way GraphQL does, and
  CLAUDE.md already frames review as one human act ("a human developer...
  who merges"), not approve-then-merge as two. Confirmed with the architect: model it
  as a single wait for merged (success) or closed-without-merging
  (rejected). A separate approval-tracking activity wouldn't have fully
  solved anything anyway — merge can lag well behind approval, or happen
  without one at all if branch protection isn't configured to require it.
- **CI-wait and review-gate collapse into one activity, not two — a design
  call, not asked, because it followed directly from the answer above.** A
  red CI check on the PR's current head isn't a terminal state either: a
  human can push a fix and CI goes green later. A two-activity split
  (`awaitCiResult` then `awaitReview`) would have to decide what a CI
  *failure* even returns, and would hit a real correctness trap doing it: the
  PR's head sha can change (force-push, new commits), so an activity that
  captured the sha once up front would silently stop tracking the right
  commit's CI after a push. `await-pull-request-outcome.ts` avoids both
  problems by re-fetching the PR (and therefore its current head sha) every
  poll and only returning once it's genuinely terminal — merged or
  closed-without-merging — heartbeating a CI/status summary
  (`summarizeCheckRuns`) at every intermediate poll purely for observability.

**How the PR is found: mechanically, not by parsing a comment.** The
specialist's own "PR & branch" completion-report line
(`agents/specialist-backend.md`/`-frontend.md`) is free prose — the same
class of problem `story-contract.md` and `specification-agent.md` already
solved twice by tightening a recording *format*. Not needed a third time
here: the workflow already knows the exact story/epic branch names before it
ever dispatches the specialist, so `find-pull-request.ts` just asks GitHub
directly (`GET /repos/{owner}/{repo}/pulls?head=...&base=...&state=open`) —
strictly more robust than parsing, and doesn't touch either agent
definition's own prose.

**A real, load-bearing consequence of "status is human-moved, always,"
named rather than silently fixed.** Once `await-pull-request-outcome.ts`
sees the PR merged, the workflow's job ends — it does not advance the
story's Linear status to Done. `check-dependencies.ts`'s own
`stateType !== "completed"` check (built in the original `dispatch-worker`
session) already means every *other* story depending on this one stays
blocked until a human notices the merge and moves the status by hand. This
was surfaced while designing this pass, not fixed, because fixing it would
mean the workflow itself moving a status — exactly the invariant CLAUDE.md
states twice as a first-class primitive of this whole framework. Worth
carrying forward as a real gap in the automated-dispatch story, not
forgotten.

**Small shared refactor:** `create-story-branch.ts`'s private `githubRequest`
helper moved out to `dispatch-worker/src/github-request.ts` once a second and
third activity needed the identical shape — three call sites is where this
session's own construct-test work already drew the same extract-vs-duplicate
line.

- **Verified for real:** `npm run typecheck` and `npm run test:unit` in
  `dispatch-worker/` — including the workflow-level test, which spins up a
  real local Temporal test server (`TestWorkflowEnvironment.createLocal()`)
  and now covers three paths (not-ready, not-complete, and the full
  eight-activity sequence ending in a merged PR), and the new
  `await-pull-request-outcome.test.ts`, which specifically confirms a
  failing CI conclusion on an intermediate poll does not end the loop.
- **What's still missing:** no live GitHub PR or Temporal Cloud execution is
  possible or claimed — same standing caveat as every prior `dispatch-worker`
  pass. Reviewer-of-record and Tests/E2E dispatch remain exactly as named in
  the previous two entries above.

## Specialist types collapse into surfaces (2026-08-08)

Started from a failed e2e story — tests failing against a defect in
already-merged work — and two questions: should a specialist be able to call up
another specialist, and should e2e pair with frontend during development so the
tests get written and run together. Both were the right instinct pointed at the
wrong mechanism, and working through them collapsed a layer of the design.

**The trigger for the collapse was a queued feature: not generalizing about
"frontend."** It can mean web, mobile, or desktop, and the same is true of
backend. `specialist:frontend` was already a leaky abstraction; the moment
mobile arrives you either lie with the label or grow a taxonomy that never
stops.

So the four definitions were compared properly rather than assumed distinct.
They are roughly 85% identical — same orientation, same dependency check, same
branch verification, same conventions read, same hand-back. What differs is a
scope boundary, which is already a field on the story, and a set of
prohibitions. Every candidate for genuine type-specific behavior turned out to
live somewhere else: "e2e must wait for siblings to merge" is the story's
blocking dependencies, "e2e goes last" is the dependency graph, "don't
duplicate unit coverage" is the story's scope. No case survived.

**Decision: the label names a place, not a specialty.** `surface:e2e` means
"work in the e2e project," exactly as `surface:mobile` would mean "work in the
mobile app." One agent definition, told where it is standing and what the house
rules are there. Renamed from `specialist:` to `surface:` because the old word
describes a role the model no longer has — churn now is cheaper than churn
after another two epics.

Consequences, in the order they fall out:

- **One `agents/specialist.md`.** What stays is universal craft: read before
  you write, don't assume a contract you could read, write tests for what you
  build, never weaken a test to make it pass. What leaves is surface-specific
  craft — selector strategy, component structure, ORM patterns — which moves to
  each surface's conventions spec, where it stops being generic advice and
  becomes the team's actual rules.
- **The label vocabulary opens.** It must match a surface recorded on the epic
  as `Repo base — <surface>`. Nothing else constrains it.
- **The code was already generic.** `resolve-repo-base.ts` parses
  `Repo base — <surface>:` for any string. The only type coupling is
  `SUPPORTED_SPECIALIST_TYPES` in three files and `` `specialist-${type}.md` ``
  in the prompt builder; the second disappears with the collapse, and the first
  is replaced by validating against the epic's recorded bases. That is a
  strictly better check — it catches a story assigned to a surface the epic
  never recorded, instead of rejecting a valid surface missing from a list.
- **"Integration tests are backend-only" resolves itself.** It becomes "an
  integration-test story exists only if there is a test-project surface to hold
  it," which is a fact about the repo rather than a claim about testing
  philosophy. That was a stack fact recorded in the invariant layer (open item,
  2026-08-07); it moves out without needing a separate fix.

**CONVENTIONS.md becomes mandatory — a reversal, and a necessary one.** The
2026-08-04 position was that a conventions spec is optional and architect-owned,
that its absence is never a blocker, and that output quality tracking architect
effort is the honest outcome. That held while each specialist definition carried
its own surface craft as a fallback. It does not hold now: with the definition
deliberately generic about *how* to build, the conventions spec is the only
place that answer exists. Dispatching into a surface without one produces
plausible code in nobody's house style, which is more expensive to review than
no code at all. The principle survives — quality still tracks architect effort,
legibly — but the floor moved from zero to one.

**The catch that makes it work: a surface manifest, gated at Decompose.** From a
real failure — an epic ran its implementation stories to completion before
anyone noticed the e2e project and its conventions file had never been created.
Nothing looked until the e2e story was dispatched into a surface that did not
exist.

Decompose's readiness gate is rewritten from "ask if a repo base is missing" to
a complete manifest with three rules. Every surface the epic could need gets a
line, **including the ones that do not exist**, recorded as
`Repo base — <surface>: none` — a missing line means nobody asked, `none` means
someone asked and answered, and those are different states. The ref is the
surface's own BRD branch rather than a bare repo, since each surface carries its
own branch chain. And every surface with a repo must carry a conventions spec at
its root on that ref, verified by reading it, with absence blocking
decomposition.

Specification cannot cover this: it resolves repo bases from the API map's own
surfaces, before any story is assigned, so a test or e2e surface is a gap it
structurally cannot anticipate. The division is now clean — Specification gates
the surfaces the map touches, Decompose gates every surface the stories will
need.

**What this does not change.** No specialist dispatches another specialist. That
question started this session and the answer stayed no: it would break the human
gate, break reviewer-of-record, and recurse without bound. What replaces it is
the epic branch as an authority boundary — a specialist may fix anything on its
own epic branch in its own PR, and a defect tracing below the epic branch is a
prompt, because it cannot go in this PR anyway. That is the same known-area /
outside-the-area line the architect's own Claude Code sessions run on, with stories
serving as the prompt.

## Test tiers move into the conventions spec (2026-08-08)

Follow-on from the surface collapse, driven by reading the three real
`CONVENTIONS.md` files the architect has written — frontend, backend, e2e.

**The framework stops defining test tiers.** Evidence: the backend spec names two
levels in .NET terms (xUnit unit projects; `WebApplicationFactory` integration
tests against the real DI graph, "mock at the boundary — network, clock,
external services — never internal collaborators"). The frontend spec names one,
component specs via TestBed, and correctly has no integration tier at all. The
e2e spec names flow tests with accessible locators and `@smoke`/`@regression`
tags. Three surfaces, three stack-native vocabularies, each more precise than
anything the framework could have asserted — and any framework-level definition
of "integration" would have been wrong for at least one of them.

So: **conventions own the tiers; Decompose owns only the question the story graph
can answer** — can one story write this coverage, or does it need several
merged? That resolves the "integration tests are backend-only" open item without
a separate fix. It becomes a fact each surface records about itself.

Consequences in `decompose-agent.md`'s taxonomy, all replacing phase rules:

- **Tests belong to the work that produces them**, including flow tests. A story
  completing a user-visible capability on its own writes the flow test proving
  it, carrying both surface labels so its specialist can write in the test
  project. Feature and proof land in one pull request.
- **A dedicated test story exists only when the coverage needs more than one
  story's work merged.** Backend integration tests turn out to be
  single-story-writable — an endpoint story adds its own `WebApplicationFactory`
  test the moment the endpoint exists — which shrinks this to genuine
  cross-story data flow, cross-story contracts, and cross-story journeys.
- **"E2E goes last, blocking on everything" is deleted**, along with "integration
  blocks on every backend story." A test story's dependencies name exactly the
  stories its coverage needs and it is placed immediately after them. A flow is
  testable the moment its own stories merge; blocking it on unrelated siblings
  only moves the failure further from its cause.

**Multiple surface labels, gated on same-repo.** A story may carry several
`surface:` labels only when all resolve to the same repo and ref — then it is one
branch, one PR, one reviewer, one atomic merge, and the labels widen what the
specialist may write. Different repos would mean PRs that must land in step
across repositories, which nothing here coordinates. This also answers the parked
full-stack-story question (the designer's, from the slicing session): full-stack is
allowed when the stack lives in one repo, and the layout decides rather than a
philosophy about story size.

**The gap the three real files exposed, and the reason a flow suite goes
brittle.** The e2e spec declares accessible locators only — `getByRole`,
`getByLabel`, explicitly no `data-testid` — reasoning that the app's markup
already carries proper label associations and semantic roles. That is a hard
dependency on the frontend surface. The frontend spec mentions accessibility
zero times. One surface depends on a property the surface providing it was never
told to maintain, and nothing in the pipeline would have caught it.

Hence the new `conventions-writing` **Test levels** section, five questions:
which levels this surface runs, what each means *here*, **how each is invoked**
(none of the three files gives a command, and the specialist is now expected to
run existing suites before handing back), **what this surface deliberately does
not test because something else covers it**, and **what this surface owes the
surfaces that test it**. The last two are the ones no single surface's author has
reason to think about unprompted, and they are where the framework earns its
keep now that it has stopped defining tiers.

Two devices lifted from the architect's files into the skill as named requirements,
because both do something a codebase cannot do for itself. **"Gap to close, not
a pattern to copy"** — twenty components declaring `readonly` will teach an agent
that is the house style, so a spec that wants `protected` has to say so and say
what to do about the existing ones. And a **Status** section grading the codebase
as precedent: the backend spec's "the `Contact` module's comments describe it as
a Temporal orchestration demo — that framing is not real" saves an agent from a
serious wrong turn that no amount of reading the code would prevent.

Also noted, not yet acted on: the e2e spec's CI already runs the suite on every
PR touching `e2e/**` or `frontend/**` — "a specialist's own PR triggering a real
CI run is the actual point either way" — which is the trigger point argued for
earlier this session and contradicts `specialist-e2e.md`'s epic→BRD gating. The
conventions file is right and the agent definition was wrong; the agent
definition is now deleted, so the contradiction resolves by removal. And that
suite's `webServer` boots `npm start` against the frontend, no docker-compose —
further evidence the "Fargate cannot run the stack" constraint was
over-generalized from a full-stack scenario that does not exist yet.

## Open items (closed 2026-09-24)

*Closed 2026-09-24.* This section is history now, not a to-do list; see "The
ledger stops keeping a to-do list" at the end of the file. Every bullet is
**RESOLVED**, **SETTLED**, or **PARKED** — a settled decision not to act yet,
naming what would reopen it. Publication and admin chores that used to sit
here were removed.

*Pruned 2026-09-02.* Under the rule recorded that day (a decision that needs a
build is not done until the build lands, and the build lives here), this
section is the to-do list, so every bullet now carries a status: **OPEN**
(live, undecided or unbuilt), **PARKED** (live, deliberately deferred),
**RESOLVED** (kept as the trail from problem to fix, with the resolving date),
or **SETTLED** (a decision that was recorded in this section rather than as a
keeper; not open, left in place so cross-references hold). Items opened on
2026-09-02 are listed at the end of the file under "Open items added by this
session" rather than here, because the file is append-only by date.

- **RESOLVED: design-intent capture.** (Kept here as the trail from problem to
  fix; the resolution is the design-issue keeper above.) The designer's convenience-
  fees example: "turn on Cardpoint -> convenience fees auto-light-up" is a
  behavioral rule / cross-surface dependency, likely ABSENT from artifacts
  because (a) evidence was a crawl of the running prototype + stabilization
  docx, and behavioral rules/defaults/edge-state dependencies don't survive a
  UI crawl, and (b) the rules live in two places the pipeline doesn't ingest:
  the designer's FINDINGS DOCUMENT (text) and their PROTOTYPE SOURCE CODE
  (they asked it be treated as evidence -- "so many empty states and edge
  cases," "a lot have dependencies"). Reachability principle, 4th occurrence.
  Candidate fix: findings doc becomes required evidence routed into the BRD as
  a project document; the design source becomes evidence the Specification
  Agent reads.
  RESOLVED into the design-issue design below — and corrected: design output is
  NOT always a repo (this designer had source; another has Figma + PNGs, or a
  PDF, or a folder of HTML). So the reference side is form-agnostic *evidence*,
  never a repo base. "Prototype" scrubbed from all agents/skills as engagement-
  specific vocabulary (like "feature brief" before it).
- **RESOLVED 2026-08-08: full-stack story option.** (Trail kept.) Settled by
  the multiple-surface-labels rule in "Test tiers move into the conventions
  spec": a story may carry several `surface:` labels when all resolve to the
  same repo and ref — full-stack is allowed when the stack lives in one repo,
  and the layout decides rather than a philosophy about story size. The
  original entry: the designer advocates a full-stack story for
  context-rich single-agent execution; the architect leans
  split-with-shared-E2E. Agreed to add a decompose-time question (split vs.
  full-stack) and judge on code quality from real runs.
- **PARKED: generated specialist.** The architect wants to reach a place where the
  specialist agent is GENERATED — composed per-story from the invariant agent +
  the team conventions spec + the story's context — but "now is not the time."
  Validate the static prompt-driven specialist first: you cannot build a good
  generator until a real run shows what a specialist actually needs (the
  generator's output is a specialist definition, so its hardest job — composing
  the right context — is exactly what a run reveals). Running the static
  definitions first is strictly on the path to the generated version, not
  throwaway work to be discarded once the generator exists. Note: Managed
  Agents (server-hosted stateful agents with Anthropic-managed sandbox, Skills +
  MCP, file mounts — surfaced in the agent-development research) are a plausible
  substrate; a reason to keep specialist definitions clean enough to become a
  managed-agent spec later. Resurfaced 2026-08-04 when designing automated
  dispatch and set aside again — not on technical grounds, but because the
  specialist sandbox landed on infrastructure the team already operates, and a
  payment-processing client engagement puts weight on being able to state
  precisely where code executes. Recorded as considered twice now, not
  rejected once. (2026-09-24: still one static `agents/specialist.md`. Reopen
  when real runs show the conventions spec and story context are not enough to
  steer one generic definition.)
- **RESOLVED 2026-08-17: right-sized pipeline entry (bug fixes).** Settled by
  the two desktop skills — see "Work that skips Intake enters by conversation"
  (2026-08-17). Original entry: Not all work should enter
  at the top (BRD). A small bug fix has no intent to map or epic to slice —
  forcing it through five gates would discredit the framework. Likely shape:
  work enters at the tier matching it; story-shaped work (a bug fix) enters at
  the story tier directly, getting the gates that matter (well-formed story,
  unit-test scenarios, specialist execution, PR review) and skipping the ones
  that don't (intent-mapping, decomposition). NOT decided — real trap: a
  "skip to story" path is an exception to every-story-traces-to-intent, and
  exceptions leak quality. Design deliberately later.
- **RESOLVED 2026-09-02: the frontier is the first specialist run — the
  preconditions, not the ticket.** (Trail kept.) The first live app-dispatch
  ran 2026-08-06 and a full engagement's worth of specialist runs followed;
  the preconditions list below held and is now reference material for the
  next engagement's setup rather than a frontier. What the run answered is in
  the 2026-08-23 and 2026-09-02 entries. The list lives on as
  `docs/source/engagement-readiness.md`. One precondition was reversed:
  item 2's conventions spec became mandatory on 2026-08-08. Original entry
  follows.

  Rewritten 2026-08-03: this entry used to name a specific sandbox story as
  "the frontier," which was a category error. The story it ran against
  is disposable and the sandbox that held it has been cleared; what has to be
  preserved is what a first run *requires*, because that list is what a team
  reproduces.

  A specialist can run when all of these are true:

  1. **The surface is spec-ready.** Real code present at the recorded base —
     runtime and framework legible, structure seeded, at least one
     representative pattern. Greenfield surfaces need a human to build this
     before the Specification Agent will map them; the gate is blocking for
     exactly this reason.
  2. **The surface carries a conventions spec** the architect actually authored.
     Optional to the pipeline, decisive to output quality. This is the same act
     as (1) in practice — whoever seeds the code is who knows the rules.
  3. **A resolved API map on the epic**, existence settled by the architect
     rather than inferred by an agent.
  4. **A story meeting the story contract**, including enumerated unit-test
     scenarios and codebase anchors that resolve.
  5. **A clarification thread** on the story — the developer's questions and the
     architect's answers, in writing, before dispatch.
  6. **A verified branch chain** in the target repo, names taken from the
     tracker.
  7. **Connectors proven** — tracker and source control, checked before dispatch
     rather than discovered mid-run.

  What the run answers is unchanged and is the only reason to care about it:
  does the pipeline produce code worth reviewing, and does the specialist model
  survive contact with a real story. Both are questions about the mechanism, so
  either can be answered by whatever story comes next.

- **PARKED 2026-09-24: epic-tier scope band value (empirical).** No number
  is set. First data point: the
  first full engagement ran seven epics under one BRD and the team called the
  resulting backlog too large to take in at once — an argument for the
  release default changing (2026-09-02) at least as much as for a band.
  Reopen when a second engagement gives a second data point.
- **RESOLVED 2026-08-24: repo license.** The repository is open source and
  lives at a public remote (the history-rewrite entry); the license file
  exists.
- **RESOLVED 2026-09-02: slice-map-as-record vs. pre-creation review.**
  `intake-agent.md` posts the slice map as a proposal before anything exists
  to delete, and the designer reviews it at the checkpoint. Original entry:
  flagged as a judgment call in the Intake definition; revisit if practice
  wants the map before epics exist.
- **RESOLVED 2026-09-02: skill/agent file resolution.** The framework's
  `skills/` directory holds process skills only; stack skills live with the
  surface (2026-08-23), and the surface registry names each surface's
  mandatory skills, resolved from the surface repo first ("The surface
  registry, built"). Original entry: skill/agent file resolution is a single fixed directory
  (`skills.ts`: one top-level `skills/` path), not engagement-scoped.
  (2026-08-23 narrowed it: surface-local skills in the target repo are now
  discovered by the specialist; the framework's own skills are still one
  directory, and per-surface *mandatory* skills are blocked on the surface
  registry decision.) True today because
  there's one live engagement; not yet decided whether to build scoping now
  or treat it as a forward problem.
- **RESOLVED 2026-08-05/06:** webhook-listener rebuild scope. Confirmed
  against the code 2026-09-02: routing is label-and-status driven across four
  lanes (`lanes/intake.ts`, `specification.ts`, `decompose.ts`,
  `specialist-dispatch.ts`; `swim-lane-routing.ts` states "labels and status,
  not column position"); the listener makes no tracker writes except the
  error and courtesy comments in `tracker-notifier.ts`; each lane loads a
  per-activation template plus agent file plus named skills through
  `createActivationRunner`. Original scope: replace
  column-based single-lane routing with label-driven routing across
  Intake/Specification/Decompose/specialists; cut the agent's direct
  tracker writes down to error-comment-only; replace fixed
  system-prompt-per-agent-type loading with per-activation template +
  agent-file + skill-file attachment (per the prompt format already in
  hand).
- **RESOLVED: `decompose-agent.md` dangling `story-decomposition.md`
  reference.** Fixed via Option A (see the decomposition-invariant keeper
  above): the partition rules and size band are now written inline in
  `decompose-agent.md` as their own sections, and every `story-decomposition.md`
  citation is removed — the "loads no skill" claim is now literally true. The
  band default (3–10 then; 3–15 since 2026-08-20) is a stated inline value, the one thing a team may tune;
  the rule that an over-band decomposition must surface as a choice is
  invariant. (Done alongside the MCP-direct reconciliation of the same file.)
- **RESOLVED 2026-08-05** (trail kept; the resolution is at the end of this
  bullet): the per-story `spec:<specialist>` / `size:<size>` /
  `tier:<tier>` label convention isn't stated anywhere in
  `decompose-agent.md`'s own text (unlike the `eval:*` labels, which it
  confirms explicitly) — matches the stale code's convention and is
  probably right, but is inherited rather than currently specified.
  **Sharpened 2026-08-03:** live data disagreed with the docs. A real decomposed
  story — read off the sandbox tracker before it was cleared — carried
  `specialist:backend`, `size:medium`, `tier:mid`, while the prompt templates in
  `examples/` instruct the agent to apply `spec:<specialist>`. One of the two is
  wrong and nothing arbitrates. `specialist:*` is also the prefix the outcome
  labels use (`specialist:complete` / `:waiting` / `:blocked`), which argues for
  it as the assignment prefix too — but that is an argument, not a decision.

  Two consequences worth keeping separate. The **conflict** is durable: whatever
  Decompose applies has to match what the dispatch prompt reads, and today the
  documentation of each disagrees. The **observation** is not re-checkable —
  the story it came from no longer exists, so confirm against a freshly
  decomposed one rather than trusting the value recorded here. Settle it before
  the next dispatch; a run that cannot find its own assignment label is a stupid
  way to lose one.

  **RESOLVED 2026-08-05, building the next dispatch (the webhook-listener
  trigger):** `specialist:<type>` — confirmed with the architect. Matches the
  outcome-label prefix, which was always the stronger argument.
  `story-contract.md`'s assignment-metadata section now states the literal
  prefix explicitly; `decompose-agent.md`'s own write-sequence step (was
  citing the stale `spec:<specialist>` form) and
  `docs/development-tier-dispatch.md`'s runbook (was hedging both spellings)
  are both corrected to match. `webhook-listener/src/story-context.ts`'s
  `parseSpecialistType` is the first mechanical reader of this label —
  confirmed there is no other code in the repo reading either prefix today,
  so this is a clean settling, not a migration. (Superseded 2026-08-08: the
  assignment label is `surface:<name>` — see "Specialist types collapse into
  surfaces." The outcome labels that argued for `specialist:*` were removed
  2026-08-07.)
- **RESOLVED 2026-08-03: story contract described the app-hands-context model.**
  `story-contract.md` said the app "resolves each entry and provides completion
  status in the specialist's context payload" (blocking dependencies) and
  "resolves these pointers into the specialist's context payload at run time"
  (evidence pointers, codebase anchors). No such payload exists — the
  specialists fetch all of it themselves via MCP, and now that dispatch is human
  there is no app in the loop at all at this tier. Fixed in the same session
  that reconciled the four agent definitions: blocking dependencies are rendered
  by the Decompose Agent and looked up by the specialist itself, pointers must
  be specific enough for the specialist to retrieve the artifact, anchors
  resolve against the epic's recorded base, and the `tier` label is described as
  informing a human's model choice rather than driving app routing (because
  nothing routes it any more). (Later: dispatch became app-driven on
  2026-08-04, and `tier` now sizes the specialist's turn budget, 2026-08-10.)
- **RESOLVED 2026-09-02: three shaping agents and two skills still carried the
  retired model.** Closed by the plain-register rewrite (end of this file);
  `story-decomposition.md`, the fifth location, was deleted outright as an
  orphan whose content had been inlined on 2026-08-03. Original entry: found
  while verifying the specialist reconciliation, not fixed — the specialist tier
  was the session's scope and these are one tier up. `decompose-agent.md:19`
  still opens "You receive:"; `intake-agent.md:27` has a "## Context payload"
  section; `specification-agent.md:34` says "Your context payload:";
  `epic-writing.md:72` says "the app resolves"; `story-decomposition.md:103`
  says dependencies are "rendered by the app from the decomposition verdict."
  All five describe an app that hands context in and applies a verdict out,
  which the write-path collapse retired. These are lower-risk than the
  specialist ones were (the shaping agents are still genuinely app-woken, so
  *something* does hand them an activation) but "context payload" and "verdict"
  are the wrong words for it, and the phrasing predates the collapse rather than
  describing what survived it. Worth one pass before the shaping tier is
  published as reference material.
- **SETTLED 2026-08-06: title conventions, and a `Epic: ` / `Story: ` prefix.**
  (A decision recorded here rather than as a keeper; not open.) Asked
  whether a prefix rule existed. It did not — neither `epic-writing.md` nor
  `story-contract.md` said anything about titles at all, which is a strange gap
  for the most-read text in the tracker. The title is what appears in the board,
  the search result, the notification, and the Slack unfurl, and Linear derives
  `gitBranchName` from it, so a vague title becomes a vague branch.

  Three patterns were in play and nothing arbitrated: `decompose-agent.md`'s
  worked examples used surface prefixes (`API:`, `UI:`, `E2E:`), real stories on
  the sandbox tracker used none, and no rule existed anywhere.

  Settled: **`Epic: ` + noun phrase naming the area; `Story: ` + verb phrase
  naming the change.** The grammar carries information the prefix does not —
  epics name where you are, stories name what is being done — so the two are
  distinguishable even where the prefix is cut off.

  The argument against the prefix was real and was overruled deliberately: it
  restates hierarchy the tracker already holds, which is the thing rule 4 of
  `tracker-writing` tells agents not to do. It wins anyway because the tracker's
  hierarchy does not travel — a flat search, a filtered list, a notification,
  and a Slack unfurl all lose it, and those are where titles are read most.

  The surface prefix is dropped rather than stacked. `Story: API: expose payment
  status` reads badly, and unlike parent/child, the surface *is* carried by the
  `specialist:*` label (now `surface:*`), which the tracker shows wherever it shows titles. One
  prefix only. Decompose's three examples were rewritten accordingly.

  One rule earned its place from practice rather than principle: **sibling
  stories must be distinguishable by their first few words.** Decomposition
  produces stories that share a subject, so they come out sharing an opening,
  and five titles beginning "Add payment status…" are five identical rows in
  every truncated view.
- **RESOLVED 2026-09-02: `docs/specialist-prompt.md` deleted** (the
  architect's call, same day). It instructed the reader to load
  `specialist-<NAME>.md`, a file that had not existed since the 2026-08-08
  collapse, and named a role that collapse retired. Original entry follows. Added in `b238e6f` as a working copy of the
  dispatch prompt, specialized for a frontend story: it hardcodes
  `example-web` as the target surface and names "the frontend Specialist."
  Three problems, in ascending order of consequence.

  It is a *copy* of the prompt in `docs/development-tier-dispatch.md`, and has
  already drifted from it — the framework paths became bare filenames
  (`specialist-<NAME>.md`), which contradicts the read-from-a-local-clone
  decision the runbook states. Two copies of one prompt is the duplication the
  `CONVENTIONS.md` template was folded into `conventions-writing` to avoid.

  It names a client repository, in `docs/`, in a repo intended for open
  publication. Engagement-specific material belongs in `examples/`, which is
  gitignored precisely for this.

  And frontend dispatch is now app-driven, so a hand-pasted frontend prompt no
  longer describes how that work starts. Whatever it is kept for, it is not
  that.

  Left to the architect at the time, since it might have been serving a
  purpose the framework did not know about; the architect deleted it the same
  day.
- **SETTLED 2026-08-06: a house prose standard for tracker text —
  `tracker-writing`.** (The standard is settled; its wiring into the shaping
  lanes landed 2026-09-02 — see "Open items added by this session.")
  Feedback from people reading the output: issue descriptions and comments are
  hard to read as English. Not layout — sentences. Three complaints, all
  specific. The text constantly justifies its own decisions. It interrupts
  itself with paths and issue identifiers. It is written in a clipped,
  aphoristic register that is tiring at length.

  Root cause, and it is not the tracker: **agents imitate the prose of their own
  instructions.** `decompose-agent.md:96` is one 400-word sentence carrying six
  parenthetical asides. The agent definitions and skills are written in a dense
  justificatory style throughout, and the output mirrors it faithfully. Worth
  recording plainly because the same failure will recur every time a definition
  is edited by someone writing in that register — including in this session,
  which produced several.

  The skill states four rules: state the decision and leave out the argument for
  it; put references in a footer under `## References` rather than inline; one
  idea per sentence, no mid-sentence asides; use ordinary words and avoid the
  correction pattern ("this is not X, it is Y"), the emphatic fragment, and
  restating the rule being followed. Each rule carries a before/after pair drawn
  from real artifacts.

  Scope boundary, stated in the skill because it is the obvious way to misapply
  it: **this governs tracker text only.** The ledger, the agent definitions, and
  the skills exist to carry reasoning, and rule 1 would gut them. The provenance
  contract at the top of this document and rule 1 are in direct tension by
  design — they serve different readers.

  `story-contract.md` restructured to match. The story body is now the prose a
  person reads (user value, component breakdown, acceptance criteria, unit-test
  scenarios, scope boundary), and the three reference-bearing sections —
  codebase anchors, evidence pointers, blocking dependencies — collect into a
  `## References` footer. The trade is real and stated in the contract: a
  requirement and its anchor are no longer in the same sentence, so the anchor
  entry has to name the requirement it serves. Accepted for prose a person can
  read straight through.

  Not yet wired: no agent declares `tracker-writing` as a loaded skill, so today
  it changes nothing at runtime. Wiring it means editing every agent that writes
  to the tracker, plus the prompt templates, and it collides with CLAUDE.md's
  claim that Decompose "loads none" — a claim the evaluation prompt templates
  already contradict by loading two. Left as one deliberate next step rather
  than folded in here. (2026-09-02: still not wired at the end of the first
  full engagement; the same feedback recurred. Now an open build item — see
  "Two of the three complaints trace to decisions that were recorded and never
  built." Wired into Intake, Specification and Decompose later that day.)
- **SETTLED 2026-08-03: capability resolution moved out of the tracker and
  into the authoring session.** (A decision recorded here rather than as a
  keeper; not open.) Supersedes the original `confirm` mechanism, where
  rows were drafted `confirm`, carried into the tracker unresolved, and settled
  in the project's comment thread — blocking only the Intake Agent's slicing,
  never project creation. Now: every row is resolved in the session that writes
  the document, and an unresolved row blocks creation exactly as a placeholder
  does. Intake's gate stays as a backstop and should never fire again.

  Three reasons, and the third is the one that makes it structural rather than
  preference. A thread resolves one voice at a time over days, when the same
  conversation takes minutes with the right people in one room. An unresolved
  row sitting in a tracker invites slicing around it rather than settling it.
  And a comment thread on one project **cannot see another project's capability
  map** — which is exactly what resolving a capability sometimes requires.

  The cross-document case is the new information here. With several BRDs in
  flight, a capability moved `out` in one may be something another assumed it
  could build on, and one moved `in-scope` may duplicate work already scoped
  elsewhere. Nothing looks across projects afterward: Intake slices one project
  at a time, and no thread sees a sibling. Missed at resolution time, the
  conflict surfaces as contradictory epics weeks later with stories already
  under them. So the skill now reads sibling capability maps *before* working
  its own, and names the affected document and row while a decision is being
  made.

  Also changed, from the architect watching it work: the map is walked **row by row
  with candidate answers offered**, not presented whole for bulk agreement. For
  each row — state what evidence supports it, propose a resolution *and* the
  strongest case against, record the human's decision in their words. The
  reasoning is the same one behind `conventions-writing`'s interview
  discipline: a proposal with only one side gets agreed to rather than decided,
  and an agreed capability is not a confirmed one. Reported as flowing well and
  as letting several people collaborate in a single session, which is the
  format capability scope actually wants — the PM, a designer, and whoever owns
  the budget disagreeing out loud once beats a week of thread.
- **PARKED: surfaces within an epic finish at different rates, and the next
  epic cannot start clean (2026-08-08).** (2026-09-02: the per-epic sign-off
  rule keeps the epic merge atomic — an epic reaches the BRD branch only once
  it has run and been signed off — so this stays parked and the branch hole it
  describes is unchanged. 2026-09-24: the shaping-overlap question that used to
  sit at the end of this file is withdrawn, because no epic-level gate on
  Specification exists; this item is now the only place the tension lives.) The architect: the backend developer is done
  while the frontend still needs time, and wants to move to the next epic rather
  than wait.

  Checked first, and worth recording because the intuition was that a rule was
  at fault: **nothing gates decomposition on a dependency epic.** The readiness
  gate blocks on business problem, user types, scope boundary, definition of
  done, a resolved API map, and the surface manifest. Epic 2 can decompose
  whenever it is ready. There was nothing to remove.

  Two real things produce the symptom instead. **Branch topology:** epic branches
  cut from the BRD branch, and epic 1 cannot merge there until *all* its surfaces
  are done — so epic 2's branch is missing even epic 1's finished backend work.
  Not a gate stopping the developer, a hole under them. **Epic-level dependencies
  are coarser than the work:** Intake renders dependencies epic-to-epic from the
  slice map, but epic 2's backend rarely depends on epic 1's frontend. One fact
  blocks far more than the truth requires, which is what makes a developer feel
  they are waiting on work unrelated to theirs.

  Three candidate fixes, none taken:

  - **Stories block, epics do not.** Epic-level dependencies become ordering
    guidance for the human slicing, and real blocking is expressed story-to-story
    including across epics — which the specialist already handles, since it
    checks story dependencies and knows nothing about epic ones. Cleanest
    conceptually; does not by itself fix the branch hole.
  - **Merge to the BRD branch per surface rather than per epic.** The one that
    actually answers the throughput question. Costs the atomic epic merge and the
    architect's single epic-level review gate, both deliberate.
  - **Chain the epic branch** — epic 2 cuts from epic 1's branch when it must
    start early. Preserves atomicity; epic 1's review then contains epic 2's
    changes underneath it, and unwinding gets ugly.

  A fourth possibility, uncomfortable and deliberately not pursued on one
  instance: if surfaces routinely finish at very different times inside one epic,
  the epic may be sliced wrong. Slicing by capability rather than by layer is a
  deliberate framework decision and should not be reopened on a hypothetical.

  Parked pending real throughput data — the first candidate looks right
  regardless, since epic dependencies overstating the truth is a defect either
  way, but the second is the one with a real cost and should be decided against
  observed pain rather than a scenario.
- **PARKED 2026-09-24: branch topology is per-repo, and nothing reconciles
  across surfaces.** Most of the premise below has gone. Dispatch is
  app-driven, so there is no developer workspace parent; a story may carry
  several surface labels when they share one repo and ref (2026-08-08); and the
  closing epic was never built. What remains is an epic whose surfaces live in
  different repos: its epic branches are still related by name only. Reopen
  when such an epic first needs its surfaces merged together. Original entry,
  settled 2026-08-03: the developer starts Claude Code from a workspace parent
  holding every surface repo plus the framework clone, so cross-surface reads
  work (a frontend story confirming the real backend contract, an integration
  story spanning implementations). But `main → BRD → epic → story` exists
  *within* one repo. An epic with work in two surfaces needs two epic branches
  cut from two BRD branches, related by naming convention and nothing else.
  Tolerable while stories stay single-surface — decomposition assigns one
  specialist per story, so a story has exactly one target repo — and the
  specialist verifies the chain only in that target. Not a problem yet; it
  becomes one the first time an epic's surfaces need to merge together.
  Inherited, not fixed, by the closing epic added 2026-08-04: its seeded
  description names sibling epic branches by this same naming convention, so a
  wrong pairing here now also produces a wrong seed at BRD closure.
- **RESOLVED 2026-08-04: the framework clone is a silent version
  dependency.** Closed by construction for app dispatch — `workspace.ts`
  clones the framework fresh on every run. The manual runbook
  (`docs/source/development-tier-dispatch.md`) is kept as a fallback, and its
  "pull first" is an accepted convention for a path that is no longer primary.
  Original
  entry: specialist definitions and skills are read from the developer's
  local `intent-to-production` checkout by absolute path — not vendored, not
  packaged. Chosen for zero packaging overhead and always-current-with-`dev`,
  at the cost of a prompt that is not literally copy-pasteable between
  developers and a stale clone that will quietly dispatch a superseded
  definition. The dispatch runbook says "pull first," which is a convention,
  not a control. If this bites, the fix is the plugin route (ship agents and
  skills alongside the Linear MCP the team already installs).
- **RESOLVED 2026-08-04, superseded in part 2026-09-02: BRD-branch tier gets
  its own E2E, via a fourth epic, and review is a three-way sign-off.** (The
  three-way sign-off now happens per epic against a cumulative environment.
  The closing epic itself was never built; whether it ever is, is parked at
  the end of this file.) (Kept here as the trail from open
  question to fix; the resolution is the automated-dispatch session above.)
  Cross-epic flows are covered by a closing epic — blocked-by every other epic
  in the BRD, containing only E2E-type stories, created by Intake at slice time
  rather than added after the fact. The PR to `main` is opened and merged by
  the architect, directly in GitHub, once the closing epic's own three-way
  sign-off (`brd:resolved`) has landed.
- **PARKED: the listener's single-instance constraint has one known escape,
  not taken.**
  `desired_count = 1` follows from the scheduler keeping its dedupe set and
  debounce timers in process memory, and that constraint is also what makes the
  no-drain deploy gap unfixable — a task replaced mid-activation drops the run.
  Moving that state to a shared store would lift both at once, and the function
  signatures in `agent-scheduler.ts` were written not to change if it happens.
  Not scheduled: one instance is honest for a single engagement, and the gap has
  not yet cost a real run. Revisit when it does, or when deploy frequency rises
  enough that the gap stops being theoretical.

## First live specialist-dispatch attempts — three real bugs, one general lesson (2026-08-06)

The architect ran the pipeline live against a real sandbox (the sandbox team,
`github/example-org/example-app`), through decompose, and moved the first real
story to `In Progress` to trigger a specialist dispatch. Two real failures,
each caught from real logs the architect forwarded, not from a test suite — both were
already unit-tested against hand-written fixtures that happened to match an
assumed literal, and both broke the instant they met Decompose's actual live
output.

**Bug 1: the tracker's real status name doesn't match the framework's own
vocabulary.** `lanes/specialist-dispatch.ts` gated on the literal
`"In-Process"` — `CLAUDE.md`'s own hyphenated pipeline-stage name — but this
team's real Linear state is named `"In Progress"` (Linear's stock name,
confirmed straight from a live payload). The lane silently never fired
(`no-fire — no lane triggers on status "In Progress"`); nothing was broken
until a real story actually tried to move. Fixed: the literal in
`specialist-dispatch.ts` now matches the tracker's real configured name, with
an inline note explaining this is engagement-specific tracker configuration —
the same category as the repo base or the specialist container name — and
belongs in the Linear-specific lane file, not in `CLAUDE.md`'s tool-agnostic
vocabulary.

**Bug 2: `check-dependencies.ts` matched a doc example, not Decompose's real
output.** Once the story actually dispatched, `checkDependencies` threw
`Story description has no "**Blocking dependencies**" section` — that story's
real description used `## Blocking dependencies` (a real markdown heading),
matching the new `## References` footer convention from the same day's
tracker-writing work, while `story-contract.md`'s own documented example
still shows the bold-text form. Same root cause as Bug 1: a hardcoded literal
built against an assumption, never checked against live Decompose output.

**General lesson, given directly by the architect and applied immediately, not just
to this file:** when parsing text an LLM agent renders into the tracker
(headings, bullet markers), compare on a normalized form — strip
formatting/punctuation, accept the markup variants that actually occur —
rather than one exact literal. Applied: `check-dependencies.ts`'s heading
match now strips all non-alphanumeric characters before comparing (so
`**Blocking dependencies**`, `## Blocking-Dependencies`, and
`###   blocking dependencies` all normalize identically), and its bullet
regex now accepts both `-` and `*` markers — a second, worse-than-the-crash
risk caught in the same pass: that same story's References section used `*` while
its Blocking-dependencies section used `-`, and a bullet-marker mismatch
would have silently returned zero blockers on a story that actually had some,
rather than throwing. The identifier's own hyphen (`PROJ-42`) stays literal —
real tracker syntax, not incidental formatting.

**Explicitly not the same class of fix, stated to avoid over-generalizing:**
Bug 1 (status name) is a genuine wording difference — "Process" and
"Progress" are different words, not a formatting variant of the same word —
so normalization would not have caught it. That one needed the real string,
confirmed against live data; Bug 2 needed normalization. The distinguishing
question for future cases: would a human reading both forms agree they mean
the same words, just decorated differently? Normalize only when yes.

**Bug 3, found by querying Temporal directly rather than waiting on another
pasted log file: `resolveRepoBase` matched Specification's own kickoff
question, not the architect's recorded answer.** With Bugs 1 and 2 fixed,
the retry got one activity further and `createStoryBranch` failed on
`Unsupported repo-base host "<host>"` — the literal placeholder text.
`parseRepoBase`'s regex scan found `` `Repo base — frontend:
<host>/<org>/<repo>/<ref>` (e.g. `Repo base — frontend:
github/example-org/example-app/main`) `` — the exact format instructions
Specification's kickoff question shows the architect, verbatim, so the
architect knows what to reply with — before it ever reached the real
recorded line, `` `Repo base — frontend: github/example-org/example-app/dev` ``,
posted later in the same epic's thread. This is not a one-off: every future
epic's Specification kickoff carries this same instructional text forever,
since showing the target format is how the question teaches the architect
what to write. Fixed with two independent, content-based signals — reject a
matched line if any captured segment contains `<`/`>` (never valid in a real
host/org/repo/ref), or if the line contains "e.g." (the fabricated example
always sits beside it) — rather than trying to fix the comment-ordering
assumption the old code leaned on (`parseRepoBase`'s own header claimed
"most-recent-first"; live evidence contradicts a simple createdAt-ascending
read of Linear's raw `comments` field, and the true default order still
isn't confirmed — moot now, since content-based rejection makes ordering
irrelevant to this failure mode specifically, but recorded here rather than
quietly resolved, since this file's rule is to say what's still unconfirmed).

**A second, independent bug caught by the same test: the `ref` capture
included a trailing backtick.** Both the fabricated example and the real
recorded line are written as a single backtick-wrapped code span; the
regex's final segment was a bare `\S+`, so `` `.../dev` `` captured `ref` as
`` dev` `` — a trailing-backtick tail that had been silently riding along in
every prior successful-looking parse, never noticed because no downstream
consumer had printed the raw value back until this session's own test
assertion did. Fixed by excluding the backtick character from all four
segments, not just "/" and whitespace.

**Method note:** all three bugs this session were found from real
artifacts, not assumption — the first two from pasted log files, the third
by running `tctl` directly inside the local `temporal` container
(`docker compose exec temporal tctl --address temporal:7233 --ns default
workflow show --workflow_id <id>`) to read the actual `ActivityTaskCompleted`
result payload rather than waiting for another log export. Faster, and it
reads the same durable Event History a pasted log can only narrate secondhand.

**Specialist-progress comment, added the same session (still unverified
against a real specialist run at time of writing — the two bugs above were
found and fixed before a real dispatch reached this activity).** The shaping
tier's courtesy comment (`tracker-notifier.ts`: post "working on this" before
the call opens, edit every couple of minutes, delete on a clean run) had no
specialist-tier equivalent — a story could sit `In Progress` for up to four
hours with nothing visible on the tracker until the specialist's own
completion report landed, a startup crash posted a fallback comment, or
nothing at all. Extended, in `dispatch-worker`: `postSpecialistStarted` posts
once the container is dispatched, `awaitSpecialistTask`'s existing poll loop
edits it every ~2 minutes (matching `activation-config.ts`'s own
`progressUpdateIntervalMs`) with an elapsed-time line, and
`deleteSpecialistProgressComment` removes it once the container exits —
before `readSpecialistOutcome` runs, so the courtesy comment is gone by the
time the specialist's own report is the only thing narrating what happened.
One forced deviation from `tracker-notifier.ts`'s exact shape: that module
picks one quip per activation and reuses it across every comment because one
function call holds it in a shared closure; here, posting the started
comment and polling are two separate Temporal activities with no shared
closure, and the workflow itself cannot call `Math.random()` (workflow code
must replay deterministically) to pick one value and thread it through. Each
side picks its own quip once instead — a cosmetic mismatch between the
started comment and the progress edits, accepted rather than plumbed around.

## Development tier's own "never silent" guarantee (2026-08-06)

Direct feedback from the architect after the bugs above: the shaping tier
(Intake/Specification/Decompose) has always been good about this — a
working-on-it comment, a detailed error comment if something goes wrong.
The development tier didn't have the same guarantee, and it showed: the
`createStoryBranch` GitHub-404 failure earlier this same session posted
nothing to the story at all — the only way to find out was querying
Temporal directly. Before this, individual activities each decided for
themselves whether to post a failure comment: `resolveRepoBase` and
`findPullRequest` did, for the one failure mode each anticipated;
`createStoryBranch`, `dispatchSpecialist`, and everything else didn't.
Ad hoc coverage, not a guarantee — exactly the same category of problem the
shaping tier already solved and stated as a standing principle ("Every
activation terminates in a visible tracker state — never silence," above),
just never carried over to this tier when it was built.

**Fix: centralize, don't keep enumerating.** `dispatchStoryWorkflow`'s
entire body is now one try/catch. Any unhandled failure — anticipated or
not — calls a new `postDispatchFailed` activity once, naming the real
cause, then re-throws (Temporal still records the workflow itself as
Failed; the comment is this tier's own equivalent of the shaping tier's
fail-fast comment, so a human watching the tracker, not Temporal, also
finds out). `resolveRepoBase`'s and `findPullRequest`'s own inline
comment-posting was removed — once the catch-all existed, keeping both
would have double-posted for those two specific cases — and their thrown
messages were tightened to be actionable on their own, since the catch-all
reuses them verbatim rather than duplicating the guidance in two places.

**One real Temporal-specific wrinkle, confirmed rather than assumed:**
the workflow's own caught error is not the activity's original one.
Temporal wraps it one layer — the outer failure's message is a generic
"Activity task failed"; the activity's real, specific message ("Could not
read epic branch ... GitHub returned 404") lives one level down, on
`.cause`. Confirmed directly from a real test run's own log output, not
inferred from SDK docs. `describeFailure` (`workflows/describe-failure.ts`)
prefers that inner message when present, falling back to the outer one
otherwise. Pulled into its own module with zero Temporal imports —
`dispatch-story-workflow.ts`'s own module-level `proxyActivities(...)`
calls require a real workflow execution context to run at all, so a plain
vitest import of that file for a unit test would throw; the extraction is
what makes `describeFailure` testable outside `TestWorkflowEnvironment`.

## Moving back to Todo, and a second parsing bug the first one hid (2026-08-07)

The architect tried a second story while the first was still dispatching. It
got a comment saying it depended on that first story and couldn't continue,
and separately noticed its Temporal workflow was still showing running — the
architect's read was that it was sitting there waiting on the first story to
merge. **General rule, stated directly:** the next step should always be left
to the developer, not a Temporal workflow waiting on one. Posting a comment
explaining what's going on *and* moving the issue back to To-Do is the right
action.

Checking the real story against Linear directly (not assumed) turned up two
things, not one:

**First, the mechanical gate that was supposed to catch this didn't.**
`checkDependencies` reads a story's "Blocking dependencies" section
specifically so a story that can't proceed never reaches the specialist at
all — "a plain tracker read... before the Anthropic call rather than being
left for the dispatched agent to discover mid-run." The blocked story's own
comment thread showed the specialist itself caught the block, mid-run, having
already read the codebase and verified branch state (`specialist:waiting`,
a well-reasoned comment naming the blocking story explicitly) — meaning
`checkDependencies` had already let it through. Its story description recorded
the blocker as a bare line with no bullet marker at all — `<identifier> —
Story: Extend the Employee model...` rather than `- <identifier> — ...` — and
`BULLET_IDENTIFIER` required a leading `-`/`*`. Same class of bug as the
heading-format and repo-base issues from 2026-08-06 (agent-produced
formatting varies; match what's actually produced, not one literal shape) —
this is the third occurrence of exactly that lesson in this file, and the
specialist's own run was the only thing standing between a formatting variance
and a wasted dispatch. Fixed: the bullet marker is now optional in the regex.

**Second, and the part actually requested:** regardless of which layer
catches a block — the mechanical check, or the specialist's own outcome —
nothing moved the story's tracker status. It stayed "In Progress" after the
workflow had already finished, which is what looked like a workflow
"waiting." `dispatchStoryWorkflow` now calls a new best-effort
`moveStoryToTodo` activity at every path that ends without a specialist
actively running or a PR left open to watch: dependencies not ready, a
non-`"complete"` specialist outcome (waiting/blocked/unknown), and the
catch-all failure. `moveStoryToTodo` resolves the story's team's "Todo"
status by name via two new `tracker.ts` reads (`findStateIdByName`,
`updateIssueState` — state ids are per-team, so name lookup is a real extra
round trip) and never fails the outcome it's reflecting, same as every
other courtesy activity here. "Todo" is confirmed live against the sandbox
team's own state list (2026-08-07) as the actual configured name — the same
engagement-specific-literal category as `specialist-dispatch.ts`'s own
"In Progress", not CLAUDE.md's hyphenated "To-Do" vocabulary.

## A third bug, found by actually retrying: the label namespace collides with itself (2026-08-07)

The architect rebuilt the containers with the two fixes above, left the first
story alone, and retried the blocked one. It failed immediately with a new
error: "specialist:waiting
is not a supported specialist type." Different bug, same session, found only
because the retry was real rather than assumed to work.

`story-context.ts`'s `parseSpecialistType` reads a story's `specialist:`-
prefixed label to decide which specialist to dispatch — but that exact
prefix is shared, by an earlier deliberate decision, with the outcome
labels `read-specialist-outcome.ts` writes back onto the same story once a
run finishes (`specialist:complete`/`:waiting`/`:blocked` — see this
session's "Reviewer-of-record" era note: "resolving the `specialist:<type>`
vs `spec:<type>` conflict... flagged as unresolved," resolved by reusing
one prefix for both). Nothing ever clears an outcome label once written, so
the retried story — blocked on its first attempt, per the entry above — still
carried `specialist:waiting` alongside its real `specialist:frontend` assignment
label on the retry. The old code took `specialistLabels[0]`, the first
`specialist:`-prefixed label in whatever order Linear returned them, with
no distinction between the two label families. This time it was `:waiting`.

Fixed at the source rather than patched around: `parseSpecialistType` now
filters to labels whose suffix actually names a supported type
(`SUPPORTED_SPECIALIST_TYPES`) before picking one, so it's immune to any
outcome label sharing the prefix, in either order, and still reports
clearly if a story genuinely carries zero or more than one type label —
a real authoring error, not a stale-label artifact, and worth surfacing
differently.

**A second, related gap this surfaced:** `dispatch-trigger.ts`'s own two
failure branches — "story isn't dispatchable" and "workflow could not
start" — sit entirely before `dispatchStoryWorkflow` is ever started, so
the `moveStoryToTodo` activity added above never gets a chance to run for
either one; the retried story was left "In Progress" with only an error comment,
exactly the gap the day's whole "never leave a developer waiting on a
workflow" rule exists to close. Added a second, small `moveStoryToTodo`
(`webhook-listener/src/move-story-to-todo.ts` — no shared lib between the
two packages, so a second minimal implementation, not an import) called
from both of `dispatch-trigger.ts`'s failure branches, excluding the
benign `WorkflowExecutionAlreadyStartedError` case where a workflow really
is already running and a status move would be wrong.

The retried story itself was moved back to Todo by hand, with the stale
`specialist:waiting` label removed, once both fixes were verified —
the running system doesn't self-heal a story stuck by a bug that predates
the fix.

## Outcome labels removed — a PR's existence is the outcome (2026-08-07)

Direct question from the architect after the label-collision bug above: what is
`specialist:waiting` actually *for*, given `dispatchStoryWorkflow` now
treats every non-`"complete"` outcome identically (comment, move to
To-Do)? Answer given: it was the specialist's own defense-in-depth check —
independently verifying a blocking dependency actually landed in the epic
branch's real code, not just that Linear's tracker said the blocker issue
was Done. A real distinction from `blocked` (a structural problem needing a
human decision) in principle, but zero difference in what the app actually
*does* with it since `moveStoryToTodo` shipped. The architect's answer: **"I want
simple. Remove the labels completely. The comment is all the
tracking/debugging we need."**

Taken all the way, not just for `specialist:waiting`: `specialist:complete`
and `specialist:blocked` are gone too. The insight that made this a clean
removal rather than a workaround — `findPullRequest` already asks GitHub
directly whether the specialist's PR exists, using the exact branch names
the workflow already knew before ever dispatching the specialist. A PR's
existence already *is* the ground truth of "did this run produce anything,"
independent of any label. There was never a need to read a label and then
verify it against GitHub separately; the GitHub read alone is sufficient
and was already being made.

**What changed:**
- `find-pull-request.ts`: returns `PullRequestReference | null` instead of
  throwing when nothing is found — no PR is now the ordinary "didn't finish
  this run" case (for any reason), not a specialist-compliance gap to fail
  the workflow over.
- `read-specialist-outcome.ts` deleted outright, along with its label-map
  (`resolveOutcomeFromLabels`) and the `SpecialistOutcome` type. Nothing
  replaces it — `dispatchStoryWorkflow` calls `findPullRequest` right after
  `awaitSpecialistTask` and branches on `null` vs. a real reference.
  `DispatchStoryWorkflowResult.outcome` is now `"not-ready" | "no-pr" |
  "complete"` — collapsing what used to be four label-derived values
  (`waiting`/`blocked`/`unknown`, on top of `complete`) into one, since the
  app never distinguished between them anyway once `moveStoryToTodo`
  existed. The specialist's own comment remains the only record of *which*
  one it was — exactly the architect's stated goal.
- All four specialist agent definitions (`agents/specialist-{backend,
  frontend,tests,e2e}.md`) had every "apply `specialist:complete`/
  `:waiting`/`:blocked`" instruction removed. The three outcomes
  (Complete/Waiting/Blocked) stay as comment-content categories — a human
  or a future run still benefits from knowing which one it was — just with
  no label attached. Tests/E2E were included even though they're still
  human-dispatched, not app-dispatched: there was no reason for two of four
  specialists to keep writing a label nothing downstream reads.
- `skills/story-contract/story-contract.md` and its `SKILL.md` duplicate
  (kept in sync by hand, not a symlink), `docs/development-tier-dispatch.md`
  (the human-dispatch kickoff template and its outcome table), and both
  READMEs updated to match.

**What this closes, structurally, not just this one incident:** the label
family that just caused the collision above (outcome labels sharing the
`specialist:` prefix with the assignment label) no longer exists, so that
whole bug class can't recur from a future dispatch. `parseSpecialistType`'s
own defensive filtering (previous entry) stays regardless — cheap, and
still guards against any stray label under the prefix — but nothing in the
current design can create the specific collision that motivated it anymore.

## Propagating LOG_LEVEL down to the specialist (2026-08-07)

The architect asked whether `dispatch-worker`'s own `LOG_LEVEL` (docker-compose
locally, whatever the ECS task definition sets in prod) could be reused
when spinning up the specialist container, rather than the specialist
needing a separate setting maintained in sync by hand. Checked before
building: `specialist-sandbox`'s production task definition
(`infrastructure/stacks/specialist-sandbox.ts`) never bakes `LOG_LEVEL` in
at all today — only `NODE_ENV: "production"` plus the three secrets — so
there was nothing to "reuse" yet in any environment; `webhook-listener`'s
own task definition already does this correctly via cdktf context
(`listener.log-level` → `LOG_LEVEL`, `infrastructure/stacks/listener.ts`),
`specialist-sandbox` just never got the same treatment.

Chose a per-dispatch `ecs:RunTask` container override over a second static
bake in the task definition — `dispatch-specialist.ts` already builds
container overrides from scratch on every call (`buildContainerOverrides`),
and `WorkerConfig` already resolves this worker's own `LOG_LEVEL` once at
startup (added `logLevel`, defaulting to `"info"` like every other logger
in this codebase) — so threading it through there means the specialist's
verbosity always tracks whatever `dispatch-worker` was actually configured
with for that run, not a value that can drift out of sync with a
separately-maintained infra setting. `LOG_LEVEL` sits outside
`specialist-runner/src/dispatch-context.ts`'s own required-var contract —
its own `logger.ts` reads it independently, same as every package's logger
in this repo — so adding it as an override needed no change to that
contract or its validation.

## A merge, missed by a race, unwound a genuinely complete story (2026-08-07)

The architect: "Something happened to [a story]. The PR was opened and I
merged it. But the issue was moved back to To Do. And there's no PR merged
comment."

Checked the real data (Linear's own diff sync — `get_diff` on the PR URL —
plus the story's state history) rather than guessing: PR #7 opened at
18:15:57, merged at 18:16:38 — 41 seconds later. Linear's own GitHub
integration reacted correctly and fast (In Progress → In Review at
18:16:00, → Done at 18:16:38.770, tracking the PR's own open/merge events).
Six seconds after that, at 18:16:44.918, the story was back in Todo — that
gap is `dispatchStoryWorkflow`'s own `findPullRequest` call, running
moments after `awaitSpecialistTask` noticed the container had stopped.

Root cause: `find-pull-request.ts` queried GitHub with `state=open` only.
The architect merged the PR faster than this activity's own check ran — by the time
it asked, the PR was no longer "open," so the query found nothing.
`dispatchStoryWorkflow` treated zero-results the same as "the specialist
didn't finish this run" (waiting/blocked/crashed) and called
`moveStoryToTodo` — which, by design, posts no comment of its own on this
path (see the "Moving back to Todo" entry above), on the theory that the
specialist's own comment already explains why. Here it didn't, because the
specialist's comment said "Complete" with a valid PR link — the app's own
check simply disagreed with reality by the time it looked. A genuinely
finished story silently lost its Done status with nothing on the tracker
explaining the reversal.

**Fix:** `findPullRequest` now checks `open` first (unchanged, cheap,
correct for the ordinary in-review window), and if nothing's open, checks
the single *most recent* `closed` PR for the same head/base pair and trusts
it only if `merged_at` is set. A merge is permanent, unambiguous truth once
it happens, so there's no staleness risk in trusting it whenever found —
the risk runs the other way, guarded against explicitly: only the most
recent closed PR is ever consulted, so an old, unrelated closed-without-
merging attempt can never shadow a genuine merge, and a *newer*
closed-without-merging attempt correctly still reads as "no-pr" rather than
resurrecting an older merge that isn't what just happened. `pickPullRequest`
(open) and the new `pickMergedPullRequest` (closed) are both pure and
tested directly; `listPullRequests` is the one shared IO wrapper, now
explicitly `sort=created&direction=desc` so "most recent" doesn't depend on
GitHub's own undocumented default ordering.

That story itself was moved back to Done by hand, with a comment explaining the
reversal was a pipeline bug now fixed — same pattern as the stale-label
recovery above: the running system doesn't self-heal a story a bug already
corrupted before the fix landed.

## `tests` joins app-dispatch — the registration CLAUDE.md already anticipated (2026-08-07)

The architect tried an integration-test story (`specialist:tests`) and got
the expected rejection: "specialist:tests is not a supported specialist type.
Supported: backend, frontend." Correct behavior, not a bug — CLAUDE.md
already documented Tests/E2E as deliberately still the human-in-Claude-Code
model. The architect's own read: "I guess we found the next steps." Asked
which scope was wanted rather than assuming: wire up `tests` only
(registration-scale, no new infra), both `tests` and `e2e` (e2e needs a real
environment-stand-up build), or just dispatch that story manually for now.
The architect chose `tests` only.

Confirmed before writing anything that "registration, not rearchitecture"
(the framework's own prediction, from the original app-dispatch build) held
up: `SpecialistType` is a plain string union with zero branching logic
anywhere in `webhook-listener`, `dispatch-worker`, or `specialist-runner` —
every activity, the workflow, and `resolveRepoBase`'s per-surface
`Repo base — <surface>: ...` recording are already generic over whatever
value it holds. Added `"tests"` to the type (and its `SUPPORTED_..._TYPES`
array) in all three packages' own copies (no shared lib between them, this
repo's standing pattern) — no other code changes needed for the mechanism
itself.

**One real latent bug found while touching `specialist-runner`'s own
copy:** `dispatch-context.ts`'s `requireSpecialistType` validated with a
literal `value === "backend" || value === "frontend"` check — a second,
independent list from `SUPPORTED_SPECIALIST_TYPES` that the error message
already read from. Adding `"tests"` to the array alone would have left the
actual validation still rejecting it, contradicting the error message's own
"Supported: backend, frontend, tests." Fixed to check membership in the one
array instead of maintaining two lists that can drift.

**A real scope boundary, stated rather than glossed over:** this only
covers integration testing *within* one target repo — `workspace.ts` clones
exactly one surface repo per dispatch, which is this engagement's actual
shape (`frontend/` and `backend/` as folders in one `example-app` monorepo).
A hypothetical engagement with backend and frontend as genuinely separate
GitHub repos, needing both checked out to test the integration between
them, is out of scope — that would need the workspace step to support more
than one target repo, which it doesn't today. `specialist-runner/README.md`
used to claim tests/e2e both "need GitHub Actions cross-repo checkout" as
the blanket reason neither was built; that conflated two different things —
the actual blocker for `tests` was never cross-repo checkout (this
engagement never needed it), only that nothing had registered the type yet.

Updated: `CLAUDE.md`'s Agent Roster and app-dispatch paragraph,
`webhook-listener/README.md`'s "Not yet built" (also dropped its stale
reviewer-of-record bullet — that shipped 2026-08-06, the bullet just never
got removed), `specialist-runner/README.md`, and test coverage in all three
packages for the new supported value and the fixed validation bug.

## Decompose asks for every surface's repo base up front, not just the API map's (2026-08-07)

The integration-test story's dispatch failed on a real but avoidable gap:
`resolveRepoBase` correctly demanded a `Repo base — tests: ...` line (see the
entry above), but nobody had ever recorded one. Checking why: Specification resolves
repo bases from the API map's own surfaces — for this epic, "frontend
only," decided before Decompose ever ran. Decompose is the one that
actually assigns `specialist:tests`/`specialist:e2e` to individual stories,
but that happens during `shaped`, after checkpoint approval, with no step
anywhere that goes back and confirms those specialist types' own surfaces
have a recorded repo base. The gap wasn't a wording problem in one kickoff
question — it was structural: the agent that resolves repo bases runs
*before* the agent that knows which specialist-type surfaces will exist.

The architect's own framing, precisely: don't just say "tests" — there are many
kinds, and the question (and every description of this specialist
throughout the framework) should name the actual kind. `specialist-tests.md`
already did this correctly (title: "Tests Specialist (Integration)"); several
other places didn't — `CLAUDE.md`, `webhook-listener/README.md`,
`specialist-runner/README.md`, and `docs/development-tier-dispatch.md` all
had bare "tests" standing in for "integration tests" in prose (not in code
identifiers or the `specialist:tests` label itself, which stay literal).
Swept and corrected throughout — this is a "say `SpecialistOutcome`, not
`Outcome`" class problem: a generic word overloads shorter than the concept
it names, and every mention that doesn't specialize it is a small ongoing
ambiguity tax on whoever reads it next.

**Fix, in `decompose-agent.md`'s own readiness check (step 3):** added a new
bullet alongside the existing "resolved API map present" check — before
checkpointing, confirm a recorded repo base exists for every surface the
draft decomposition will actually assign a specialist to, not just the
surfaces the API map touched. Decompose already estimates story count (and
therefore specialist assignments) before checkpointing per its existing
size-band logic, so it has what it needs to run this check at the same
point. A missing surface is treated exactly like any other readiness gap —
`ask`, not `checkpoint` — naming every missing surface together in one
question, in the exact `Repo base — <surface>: <host>/<org>/<repo>/<ref>`
format so branch is never left implicit, and explicit that a shared
repo/branch with another surface must be *stated*, never assumed from a
monorepo being the common case.

**A second, unrelated straggler found while reading this file closely:**
`decompose-agent.md`'s own `shaped` write-sequence still said the
`specialist:<type>` label prefix matched "the outcome labels' own
`specialist:*` vocabulary" — a leftover from the outcome-label removal
earlier this session (2026-08-07, "Outcome labels removed") that the
grep sweep at the time missed, since it didn't contain any of the literal
label strings being searched for. Removed.

The live epic was not corrected in this pass — the actual
`Repo base — tests: ...` line still needs to be recorded on it before the
integration-test story can retry; that's a separate, explicit decision pending
confirmation, not something this process fix does automatically for an epic
that already exists.

### Integration tests are not symmetric with unit tests — the taxonomy needed a real fix, not just precision (2026-08-07)

The architect caught a gap the terminology sweep above didn't touch, working
from the live epic and its integration-test story: integration
tests are a **backend-only** concern, not something every epic gets a story
for. Frontend work carries unit tests only — there is nothing on the frontend
side that "integration testing" verifies the way it does on the backend
(routes, handlers, the data layer, cross-story data flow). A frontend-only
epic (no backend touchpoint in its resolved API map) should never be assigned
a `specialist:tests` story; it goes straight from unit-tested implementation
stories to E2E, if the epic warrants E2E at all.

There is also a real ordering rule, not just a taxonomy label: unit tests run
continuously, at leisure, with no dependency on anything else in the epic.
Integration tests are a phase that starts only once **all** of the epic's
backend stories have merged — not once the one or two stories nearest a given
seam have merged. E2E is the final phase, gated on **everything** in the epic
being merged: every backend and frontend story, and every integration-test
story too.

**Fix, in `decompose-agent.md`'s "Test taxonomy" section (under the partition
rules):** rewrote it to state the backend-only condition explicitly, and to
require that an integration-test story's "Blocking dependencies" section name
every backend story in the epic (not just the seam it targets), and that the
E2E story's section name every implementation and integration-test story in
the epic. The existing readiness-check bullet from the entry above (repo base
recorded per assigned surface) already conditions correctly on "if any story
will carry `specialist:tests`" — no change needed there, since this fix is
what governs whether Decompose ever reaches that condition for a given epic.

No code changed — this is agent-definition judgment, the same invariant-layer
material `decompose-agent.md` already carries directly rather than through a
forked skill.

**The live epic that surfaced it had already made exactly this
mistake.** The architect's report — "There is only frontend change. I don't have
integration test location to share" — was the tell: checked that epic directly
and confirmed all six of its implementation stories are
`specialist:frontend`, with no backend touchpoint anywhere in the epic (its
own scope boundary explicitly excludes backend auth work). Decompose had
still created a `specialist:tests` story before this fix existed —
exactly the assignment the corrected taxonomy now rules out. There was
never going to be a "Repo base — tests: ..." to record on that epic, because
this epic was never a candidate for one.

**Resolution:** the integration-test story's specific scenarios
(least-privilege/empty-visible-set across nav + guard + permission model at
once, and the Receiving Associate storewide case) were real, worth-keeping
coverage — just miscategorized. They were folded into the epic's existing E2E
story (`specialist:e2e`) as additional requirements/acceptance-criteria/scenarios
(that story already exercises the same three surfaces via full sign-in flows
per tier, so the consistency check now runs there instead of needing a repo of
its own). The integration-test
story was then canceled (not deleted) with a comment explaining why and
pointing to the E2E story. This is a live-dispatch data fix on top of the process
fix above — the corrected `decompose-agent.md` prevents a *future* epic from
repeating this, it does not retroactively repair one already decomposed
before the fix landed.

### E2E execution moves from the story's own PR to the epic→BRD PR; the specialist stops self-verifying (2026-08-07)

The architect set up the live epic's actual `e2e/` project (a real Playwright
project with a `CONVENTIONS.md`, scaffolded directly onto the epic branch —
see the entry above) and then asked the operational question this revealed:
why not just move the epic's E2E story to In Progress and get tests written?
Two answers, one old and one that needed revisiting.

**Old answer, still true:** E2E isn't app-dispatched. `webhook-listener`'s
`specialist-dispatch` lane only recognizes `backend`/`frontend`/`tests`;
moving that story to In Progress today fails fast and bounces back to To-Do via
`moveStoryToTodo`, exactly as designed. E2E stays on the human-in-Claude-Code
model until the epic-branch environment stand-up gets built.

**The part that needed revisiting: what "environment stand-up" actually means
was already decided, back in the automated-dispatch design session, and
`specialist-e2e.md` contradicted it.** That session recorded: *"Integration
and E2E run in GitHub Actions, not a new AWS service — Fargate cannot run the
team's docker-compose stack... The dedicated integration-test story's PR and
the E2E story's PR are what trigger this stage."* `specialist-e2e.md`'s own
hand-back criteria never caught up to that — it still told the specialist to
"run the E2E tests against an environment stood up from the epic branch and
confirm they pass" before handing back, i.e. it assumed the specialist itself
stands up the full stack. That's precisely what Fargate (and by extension any
constrained sandbox) was already established not to be trusted for; keeping
the requirement made the agent definition ask for something the design had
already ruled out elsewhere.

**Two decisions, made explicit and applied to `specialist-e2e.md`:**

1. **Trigger point changed:** not the E2E story's own PR into the epic
   branch (the original wording), but **the epic's PR into the BRD branch**,
   once every story under the epic — implementation, integration, and E2E —
   has already merged into the epic branch on code review alone. Rationale:
   the expensive docker-compose run only needs to happen once per epic, at
   the point that actually gates promotion, rather than potentially
   repeatedly against an E2E story's PR while it's still being iterated on.
2. **The specialist no longer self-verifies.** It writes tests, does a
   careful self-review (does each assertion actually check the criterion it
   claims to, not something adjacent), and hands back without needing to
   stand up or run anything. Standing up the app locally while writing is
   still fine and worth reporting if done, but it's a sanity check now, never
   a blocker and never a reason to report `blocked`. CI is the actual
   pass/fail gate; a failure discovered there routes to whoever is reviewing
   the epic's PR into the BRD branch, not back through this specialist.

**Still not built anywhere:** the GitHub Actions workflow and docker-compose
file this whole design depends on. Checked `example-app` directly — it has
only `backend.yml`/`frontend.yml` (basic per-surface lint/type-check/test),
no docker-compose file, no integration/e2e workflow. This was explicitly
deferred when `specialist-runner`/`dispatch-worker` were built ("tests/e2e
need the GitHub Actions cross-repo checkout this session already deferred")
and remains deferred — today's fix corrects the agent definition to match the
decided design, it does not build the missing CI infrastructure. (2026-09-02:
still unbuilt at the end of the first full engagement; E2E was not executed
until every epic was done. Now a precondition of the per-epic sign-off rule
and an open build item.)

`CLAUDE.md`'s Agent Roster and the app-dispatch paragraph below it were
updated to match; `agents/specialist-e2e.md` had its "Where you run",
"Verify", hand-back, and hard-rules sections all reworked so no path through
the document still tells the specialist to run its own suite.

### `e2e` joins app-dispatch — the last barrier was self-verification, not mechanics (2026-08-07)

The architect's next question, after the fix above: "I don't want you to run anything
here. That defeats the purpose of this testing... Do we need to work through
creating specialist:e2e?" Right instinct — a human standing in for the
specialist mid-session (or worse, the same session that just fixed the agent
definition also grading its own homework by running it) tells you nothing
about whether the *pipeline* works. The only way this test means anything is
if moving the E2E story to In Progress dispatches a real Agent SDK session against a
real sandbox, same as backend/frontend/tests already do.

Checked every dispatch touchpoint before assuming this was "just like
`tests`," rather than repeating the earlier registration by pattern-match
alone:

- `check-dependencies.ts` — reads whatever's in "Blocking dependencies,"
  zero type awareness.
- `create-story-branch.ts` — cuts the story branch from the epic branch's
  current SHA via the GitHub API, zero type awareness.
- `resolve-repo-base.ts` — parses `Repo base — <surface>: ...` for whatever
  surface string it's given; already proven working for `e2e` (used to
  record the live epic's line, two entries up).
- `workspace.ts` — clones exactly one target repo, zero type awareness.
- `specialistFile` is built as `` `specialist-${specialistType}.md` `` —
  `specialist-e2e.md` resolves with no separate mapping.

All of it was already generic. The only reason `e2e` couldn't register
alongside `tests` earlier the same day was `specialist-e2e.md` itself
requiring a live environment and self-verification — once that was gone (the
entry above), there was no remaining mechanical difference between `e2e` and
`tests` at all. Registered exactly the same way:

- `SpecialistType`/`SUPPORTED_SPECIALIST_TYPES` widened to include `"e2e"`
  in the three touchpoint files (`webhook-listener/src/story-context.ts`,
  `dispatch-worker/src/activities/types.ts`,
  `specialist-runner/src/dispatch-context.ts`).
- `SPECIALIST_NAMES` in `specialist-runner/src/prompt.ts` gained
  `e2e: "E2E"` — the exact class of bug caught last time (`tests` missing
  from this same record was a real compile error), avoided this time by
  checking the file directly rather than assuming the pattern held.
- Two stale "e2e specialists are a tracked follow-up, not dispatched here"
  messages, sitting right next to the arrays they were about to contradict,
  removed.
- `buildUserMessage`'s generic "implement, run the tests, open the PR..."
  line no longer holds for e2e (which self-reviews rather than runs) —
  softened to "do the story's work, open the PR..." rather than adding a
  type-specific branch for one word.
- Test coverage added in all three packages mirroring `tests`'s own
  additions: a positive extraction/resolution test for `e2e`, and the
  existing "rejects an unsupported type" tests repointed at a genuinely
  unsupported value (`design`) since `e2e` no longer is one.

**What this does and doesn't unlock.** Moving the E2E story to In Progress now
dispatches a real `specialist-e2e.md` run through the same Temporal
workflow, ECS task, and Agent SDK session as any other story — no manual
branch-cutting, no human (or this session) standing in as the specialist.
What it still doesn't do is *execute* the resulting suite — that's the
GitHub Actions piece two entries up, confirmed still unbuilt in
`example-app`. Verified: typecheck and test:unit clean across all three
packages (92 webhook-listener, 77 dispatch-worker, 24 specialist-runner
tests) before this entry was written, not assumed after.

### First real E2E dispatch: the self-verify fix held up, and a real image gap (2026-08-07)

The E2E story actually ran through app-dispatch — the real validation this whole
sandbox exercise exists to produce, not another simulated pass. Two things
came back from it worth recording.

**The self-verify fix worked exactly as designed.** The specialist tried to
sanity-check its own spec locally — `specialist-e2e.md` explicitly allows
this ("if you can stand up and exercise the app locally as you write, do")
— and hit a real wall: `chromium`/`chromium-headless-shell` both failed to
launch with "error while loading shared libraries" (`libglib-2.0.so.0`,
plus `nss`/`atk`/`X11`), and the sandbox has no root access to fix it
(`apt-get install` returns permission denied even in elevated tool mode).
Rather than getting stuck or reporting `blocked`, it fell back to Angular's
`TestBed`/`RouterTestingHarness` — exercising the real router, guards, and
services, no mocks of the code under test — and proceeded to hand back.
This is precisely the behavior the fix earlier this session was written to
produce: a missing live environment is informational, never a blocker. The
specialist also correctly reasoned that a real GitHub Actions runner would
likely fare better here (matching the decided design two entries up), while
being explicit that this doesn't change the underlying defect in this
sandbox.

**The underlying defect was real and worth fixing anyway.** Even though CI
is the actual verification gate, letting the specialist's own sandbox run
Playwright too is a genuine, designed-for sanity check — and it was
silently impossible. Root-caused: `specialist-runner/Dockerfile` never
installed Chromium's OS-level shared libraries, and the runtime user
(`USER node`) has no install permission by design (same reasoning as every
other `node`-not-`root` runtime choice in this project). Fixed by adding
`npx playwright@latest install-deps chromium` to the build stage, while
still root, before the `USER node` switch — deliberately not baking in the
browser *binary* itself, which stays downloaded fresh per run so its
version always matches whatever `@playwright/test` version the actual
target repo's `e2e/` project pins, rather than whatever was current when
this image was built. Verified for real: built the image, then — as the
non-root `node` user, matching actual runtime conditions — installed and
launched `chromium-headless-shell` against a `data:` URL. It launched
cleanly; before the fix, the identical sequence crashed immediately with
the shared-library error. Not claimed without running it.

**A real ambiguity, resolved and flagged:** the specialist's report says
"per `e2e/CONVENTIONS.md`, `.github/workflows/e2e.yml` already installs
Chromium there" — repeating what the conventions doc's own "CI" section
states as fact. Checked directly: `.github/workflows/e2e.yml` does not
exist on the epic branch. Only `backend.yml`/`frontend.yml` do (confirmed
identically several entries up, still true). `e2e/CONVENTIONS.md` describes
this workflow in present tense ("`.github/workflows/e2e.yml` runs on every
push to `main`...") as if it's already built and running, when it isn't —
the same still-deferred GitHub Actions piece named throughout this session.
The specialist took the doc at its word rather than verifying the file
exists, which is defensible (`specialist-e2e.md` tells it to trust an
architect-owned conventions doc as authoritative) but means this specific
claim in its hand-back is inaccurate. Not fixed in this pass — flagged for
the architect to either correct the conventions doc's tense (describe the workflow
as planned, not running) or actually build it, since both the doc and the
underlying CI piece point at the same gap.


## The specialist's turn budget comes from tier and size (2026-08-10)

*Recorded 2026-09-24, from the commit that made it; the ledger missed it at
the time.*

**The observation.** An E2E story — four test tiers plus a cross-surface
consistency check — ran out of turns live against the flat 80-turn ceiling and
bounced back to To-Do. It was labelled `tier:small` and `size:medium`. Tier
measures architectural weight, which is what model class the work deserves;
size measures effort relative to the rest of the epic. The two do not move
together, and before this only tier fed anything mechanical — and nothing read
size at all.

**Rule.** The webhook listener's `resolveMaxTurns` sets the budget as a base of
80 × a tier multiplier × a size multiplier, each label contributing small = 1,
mid or medium = 2, large = 4. The two compound rather than one capping the
other, because they are independent cost signals, not two votes on one
difficulty score: a story heavy on both axes needs more room than one heavy on
either. A missing or unrecognized label contributes a neutral 1× instead of
failing dispatch, since a story merely missing a sizing label is still real
work. The failing story's `tier:small` × `size:medium` resolves to 160 turns.

**What it superseded.** The flat `DEFAULT_MAX_TURNS = 80`, and
`story-contract`'s description of `tier` as informing a human's model choice —
a leftover from when a developer dispatched by hand. The multipliers are not a
claim of correctness: a story that still runs out at its combined budget means
the work needs more room or Decompose under-labelled it, which is information,
not a bug in the table. Revision rounds deliberately do not use this budget
(2026-09-19, "Three rounds, twenty-five turns").

## One SSM prefix for every stack, and the sandbox shares the listener's credentials (2026-08-11)

*Recorded 2026-09-24, from the commit that made it; the ledger missed it at
the time, including what it cost.*

**The observation.** `parameter-prefix` was three independent free-text
values, one per stack, with no link to `environment-name`, and it had already
produced a real collision risk between concurrent deployments.
`TEMPORAL_API_KEY` also had to be read under a separately tracked prefix.

**Decision.** One root-level `parameter-prefix` context key for every stack.
`TEMPORAL_API_KEY` folded into the listener's ordinary secret list.

**What it superseded, and the cost.** The 2026-08-04 interim that stood in for
the credential-injection proxy: a sandbox-only prefix, so the sandbox would
never hold a credential with production reach. With one prefix, the specialist
sandbox reads `ANTHROPIC_API_KEY`, `LINEAR_AGENT_API_KEY` and `GITHUB_TOKEN`
from the same parameters as the listener. Nothing recorded that side effect
when it happened; a documentation pass found it on 2026-09-24. The architect's
decision that day: shared credentials are the accepted current state. The
proxy and the egress allowlist stay parked together, to be reopened before an
engagement whose security review requires them.

## Work that skips Intake enters by conversation (2026-08-17)

*Recorded 2026-09-24, from the commit that made it; the ledger missed it at
the time.*

**What forced it.** The parked "right-sized pipeline entry" item: a bug fix
has no intent to map or epic to slice, and forcing it through every gate would
discredit the framework — but a "skip to story" path is an exception to
every-story-traces-to-intent, and exceptions leak quality. Two cases came up
in practice. A developer finds blocking work mid-story that no existing story
covers, under an epic that has a real BRD. And new work or a bug arrives with
no BRD behind it at all.

**Decision.** Two Claude Desktop skills, used by a developer in their own
Claude Desktop with the Linear connector attached: `ad-hoc-story-creation`
files a story under an existing epic, and `ad-hoc-epic-creation` creates a
standalone epic cut from the current release branch rather than `main`. The
human does Intake's or Decompose's shaping judgment, with the skill walking
them through it one question at a time and drafting the contract's exact
shape from their loose description. Nothing is created until the developer
has confirmed the whole draft.

**Why skills and not a relaxed gate.** The quality risk was the exception
leaking, so the exception gets no relaxation: the story still meets
`story-contract`, the epic still meets `epic-writing`, and dispatch enforces
the same code checks on both — a `surface:` label, a recorded repo base for
the surface (a surface registry record since 2026-09-02), a `Blocking
dependencies` heading, a real branch chain. The skills summarize
those contracts and defer to them when the two disagree.

**What it superseded.** A static template draft under `docs/templates/`,
removed. A form drifts out of sync with the contract and cannot check its
answers; a skill reads the real tracker — the epic, the team's labels, the
registry — and verifies against it. The skills live in `desktop-skills/`
rather than `skills/` because they reach developers through Claude's org
skill sharing, not through the pipeline, so that directory is the source of
truth to re-upload from.

## Decompose's story band widens to 3–15 (2026-08-20)

*Recorded 2026-09-24; the ledger missed it at the time.*

**The observation.** Decompose was consistently hitting the 3–10 ceiling, and
going a little over 10 turned out not to be a big deal. An early note had
pointed the same way: a coherent five-section epic came out at 12 stories once
test stories counted against the band, which suggested 3–10 was calibrated
before that taxonomy existed ("Reconciliation with first-pass code").

**Decision** (the architect). The default band is 3–15. It gives Decompose a
little extra room without changing what the band is for: a check on the tier
above, not a target. An over-band decomposition still surfaces as a choice at
the checkpoint — re-slice at intake, or proceed by recorded decision — and a
team may still tune the number.

**What it superseded.** The 3–10 default in `decompose-agent.md`'s rule, its
checkpoint cross-reference, and its worked overrun example, which moved from
~16 to ~20 stories so it still reads as clearly over band.

## Skills consolidate on `SKILL.md`, and the surface repo's own skills become invocable (2026-08-23)

Two changes, from one question the architect asked while reviewing the first full engagement run:
where does a per-surface skill get declared — CDKTerrain for `infrastructure`,
and a client team's own maintained skill for its own repo.

**The duplicate skill file is gone.** Every skill lived twice:
`skills/<name>/<name>.md`, which the framework's two loaders read
(`webhook-listener/src/skills.ts`, `specialist-runner/src/prompt.ts`), and
`skills/<name>/SKILL.md`, the Claude Skills convention, kept in sync by hand and
not derived. Confirmed byte-identical across all seven skills before removal, so
nothing had diverged yet — but two hand-synced copies of the same instructions
is a silent-divergence hazard, and the mechanism is about to carry surface-scoped
skills as well. Both loaders now read `SKILL.md`; the duplicates are deleted.
This supersedes the parallel-files arrangement noted in the 2026-08-07 outcome-
labels entry ("`skills/story-contract/story-contract.md` and its `SKILL.md`
duplicate (kept in sync by hand, not a symlink)"), which recorded the duplication
as a maintenance cost without retiring it. `docs/development-tier-dispatch.md`'s
human-dispatch kickoff paths and `check-dependencies.ts`'s doc reference updated
to match. Lane configs are untouched: they declare skill *names*
(`skills: ["epic-writing", "story-contract"]`) and never encoded the filename, so
the change is confined to the two resolvers.

**Surface-local skills are now discovered, and the split is mandatory vs
discretionary.** `specialist-runner/src/run.ts` already passes
`cwd: surfaceRepoPath` — the cloned surface repo is the working directory, so a
`.claude/skills/` the client's own team maintains there is exactly where the CLI
looks. Verified against the pinned SDK (`^0.3.222`): `settingSources` omitted
means all sources load ("matches CLI defaults"), so the surface repo's `.claude/`
and `CLAUDE.md` were already visible. What blocked it was `allowedTools`, a
closed six-tool list with no `Skill` on it. Fixed with `skills: "all"`, which the
SDK's own types describe as "the single place to turn skills on; you do not need
to add `'Skill'` to `allowedTools` yourself when using this option." Paired with
`managedSettings: { disableBundledSkills: true }` — a code specialist has no use
for the pdf/docx/xlsx skills Claude Code ships with, and their listings are pure
context cost against a turn budget that is a live failure mode (three live
specialist runs each died on "Reached maximum number of turns"). Plugins and
`.claude/skills/` are explicitly unaffected by that flag.

**Why this is only half the answer.** Discovery is discretionary by
construction: the model sees a name and a description and decides. That is the
right shape for "here is a helper if you need it" and the wrong shape for
"infrastructure work follows CDKTF best practices," because a discretionary load
fails *silently* when the description does not trigger and leaves no trace in the
hand-back. Same failure class as the optional conventions spec, reversed on
2026-08-08 once `specialist.md` went generic about *how* to build. So a
surface's **mandatory** skills stay on the eager path — read at dispatch and
inlined into `systemPrompt`, per `prompt.ts`'s own rationale ("placed directly in
systemPrompt, rather than told to Claude as paths to read itself — saves a turn
and guarantees they're read").

**Not done, and blocked on a decision, not on work:** `SKILL_NAMES` in
`prompt.ts` is still a hardcoded flat list identical for every surface
(`["story-contract", "epic-writing"]` — both framework-process skills, which is
correct for them). Making it per-surface needs a machine-readable place to
record "surface `infrastructure` requires `cdkterrain`," and no such place
exists: the surface manifest is prose in an epic's comment thread. That is the
surface-registry proposal, still undecided. (Decided 2026-09-02: the registry
lives in the project and is overridable in the epic — see the entry of that
date at the end of this file.)

**A placement argument recorded now so it is not re-derived:** a stack skill
should *not* live in `intent-to-production/skills/`. That directory holds
framework-*process* skills only — `story-contract`, `epic-writing`,
`conventions-writing`, `api-map-writing`, `story-decomposition`,
`tracker-writing`, `business-requirements-writing`. Adding `cdkterrain` there
makes the framework carry stack knowledge again, which is precisely what the
2026-08-08 surfaces collapse pushed *out* to each surface's conventions spec. A
stack skill is the same category as a conventions file: it belongs with the
surface. Resolver order, when the registry exists, should be surface repo first
and framework catalog second, so a client can override.

Verified before writing this entry, not assumed after: `tsc --noEmit` clean in
all three packages, and unit tests green — 110 webhook-listener, 87
dispatch-worker, 25 specialist-runner. Worth noting *where* they ran: the
packages' `node_modules` on the architect's machine are Windows-native, so
vitest cannot start under the desktop Linux VM (`Cannot find module
'@rolldown/binding-wasm32-wasi'`). A clean Linux container with registry access
ran `npm ci` and the full suites in seconds. That is a small direct data point
for the round's largest open question — the specialist sandbox's inability to
build or test the stacks it writes for is a provisioning problem, not an
inherent one.


## The repository stops referencing anything private (2026-08-24)

The framework is open source. It was not written that way: a full sweep found
roughly 155 tracker identifiers, 68 person references, client organization and
repository names, three real email addresses, a tracker user id, an AWS account
number, a hosted zone, a state bucket and several deployed resource names —
spread across code, comments, test fixtures, agent definitions, skills, both
READMEs and this ledger.

**The rule, now in `CONTRIBUTING.md`:** nothing in this repository may reference a
private artifact — not a tracker team or issue key, not a client organization or
repository, not a person, not a named deployed environment. No exemptions, no
internal-only directory, because every file here ships.

**Provenance survives it intact, which is the part worth stating.** This ledger's
contract asks every entry to preserve the observation that forced a rule. That
contract is unaffected: the observation was always the valuable half and the
identifier never was. "Confirmed live (2026-08-20): an architect posted a
corrected `e2e` line and it silently didn't parse" says exactly what the version
with a ticket number said. Where entries refer to each other they now use roles —
"the integration-test story", "the epic's E2E story" — which reads better than a
key no reader could open. Attribution became the role that made the call, since
which role decided is load-bearing and who decided rarely is. This supersedes the
preamble's earlier carve-out, which explained the sandbox's identifiers rather
than removing them; the standing instruction it contained — state the finding, do
not cite an anchor a reader cannot open — is now the whole rule rather than one
document's local practice.

**Enforcement is a script because the rule failed as a convention immediately.**
Within an hour of writing it down, this session added a code comment citing three
issue keys. `scripts/check-no-private-references.mjs` scans every tracked file and
runs in CI on pull requests and pushes.

**The finding that generalizes, though, is about the check itself.** It missed
something on every single widening, and always in the same shape — a rule precise
enough to avoid false positives was precise enough to walk past the next
instance:

- It enumerated two of the organization-prefixed resource names, and missed a
  third sitting four lines from one it caught.
- Widened to that prefix plus lowercase letters, it then missed the same prefix
  followed by an interpolated environment name, because `${...}` is not a
  lowercase letter.
- Widened to the bare prefix, it immediately found two more sites that were not
  `formatName` calls and had therefore escaped a manual grep as well.
- Its person rule matched full names and emails, and missed 68 bare first names —
  attribution in prose is almost always first-name-only.
- Its issue-key rule was uppercase-only and walked past thirteen test fixtures
  carrying branch names built from real keys.

Five widenings, five leaks caught. The rule in the script's own header is the
durable output: when you find a leak, add a pattern rather than fixing the one
instance quietly.

**The structural lesson is stronger than the check.** `cdktf.json` alone held five
identifying values no pattern matched — a capitalised AWS profile, a bare domain,
a hosted zone id, an account number and a bucket name. An account number and a
zone id are digits; any rule broad enough to catch them flags every unrelated
number in the tree. So the file left the repository: gitignored, with
`cdktf.example.json` committed beside it whose key set is kept identical, the same
pattern already used for `docker-compose.override.yml`. **Deployment identity
should be excluded, not pattern-matched** — that single decision cleared five of
the eight references that had looked immovable, and it is why the check is now
narrow enough to hold.

**The last three were held by a real constraint, and it was removable.** Five
stacks named resources with a literal organization prefix; renaming a cluster
replaces it. Made a context value, `resource-name-prefix`, read in the base stack
beside `parameter-prefix` and supplied by the now-untracked config — so the code
carries no identity and the deployed names do not change. Verified by synthesizing
before and after against the same config and diffing the whole output tree:
byte-for-byte identical. The constraint was never "these names cannot move," it
was "these names cannot change," and those are different.

**Briefly disabled rather than left red.** Between the rule landing and the last
three clearing, the CI gate ran on manual dispatch only. A required check that
always fails is one everyone learns to scroll past, which is worse than no check;
the disabling commit carried the full list of what was blocking and what would
clear each item, so picking it up again did not mean rediscovering the problem.

**History was rewritten (2026-08-24).** Scrubbing the working tree does not remove
anything from earlier commits, and this repository had 91 of them. Every commit
was rewritten with the same substitutions, and the result pushed to a new remote
rather than force-pushed over the old one — a force-push leaves rewritten objects
reachable by hash until the host garbage-collects them, while a fresh remote has
no such tail. Checked first, and worth recording because it changed the response:
history contained no credentials at all — no keys, no tokens, no state files; the
one token-shaped string was a fabricated fixture in a redaction test. So this was
a privacy cleanup with nothing to rotate, not an incident.

The rewrite makes the artifacts disagree with this account: the commits now show a
repository that was always clean, and the commits that did the scrubbing appear to
change nothing. That is recorded here deliberately. A project whose thesis is
honest documentation of its own failures should not let a history rewrite quietly
edit the record — the ledger is the account, and the account says the references
were there.


## The first full engagement run: iterative on paper, waterfall in practice (2026-09-02)

Session input: the architect's retrospective on the first complete run of the
pipeline against a real client engagement — one BRD, sliced into seven epics,
carried through Specification, Decompose, and app-dispatched specialists to
merged code over roughly a month. The 2026-08-23 entry above took the surface
layer and the skills mechanism from that run; this session covers what the
people in the loop said afterwards. No files other than this one were
changed in the session; the entries below are the design record the follow-on
changes to the agent definitions and skills should be built against.

**What the team said, in the order it came up.** Everyone liked the idea and
most of the design. Three complaints, all about the same underlying shape:

1. The whole process — BRD, then project, then every epic, then every story —
   felt like waterfall. The pipeline generated one large backlog and the team
   went. The designer in particular did not want to produce design for every
   area of the BRD before any of it was built; the designer's natural rhythm is
   to work an area, sign it off, and move to the next while the previous one is
   built.
2. Testing beyond unit tests did not happen until every epic was done. The
   architect's own words: a mistake, and a mess — the first end-to-end pass
   found gaps all over, including front-end screens whose backing endpoints had
   never been part of the backlog at all.
3. The API map is very hard to read. The designer had given this same feedback
   before, and the architect agrees. Too many references to files and other
   assets; not plain English; and every kind of decision — the architect's and
   the designer's — sits in one wide table.

Each is taken in turn below, preceded by a finding about this ledger itself
that two of the three complaints forced.

### Two of the three complaints trace to decisions that were recorded and never built

This is recorded first because it is the finding with the longest reach.

**Observation.** Complaint 2 — no end-to-end testing until the end — has a
design answer already in this file. The 2026-08-04 automated-dispatch session
decided that "integration and E2E run in GitHub Actions" and that "the E2E
story's PR" (later corrected on 2026-08-07 to the epic's PR into the BRD
branch) is what triggers that stage. The 2026-08-07 entries then confirmed,
twice, that no such workflow existed in any target repository and named it as
deferred. It stayed deferred for the whole engagement. Every E2E specialist
run wrote tests, reported "CI is the load-bearing check here," and handed back
— and there was no CI. The tests merged on code review alone, per the design,
into a branch where nothing ever executed them. The design placed the
per-epic execution point correctly and gave it no teeth, so "run E2E when
everything is done" became the path of least resistance for a human team.

Complaint 3 — the map is unreadable — also has a design answer already in
this file. The 2026-08-06 `tracker-writing` entry records the same feedback
("hard to read as English... interrupts itself with paths and issue
identifiers"), diagnoses the root cause (agents imitate the prose register of
their own instructions), and writes a skill with four rules and before/after
pairs. The same entry ends: "Not yet wired: no agent declares
`tracker-writing` as a loaded skill, so today it changes nothing at
runtime... Left as one deliberate next step." Confirmed this session against
`webhook-listener/src/lanes/`: Intake loads `epic-writing` and
`business-requirements-writing`; Specification loads `api-map-writing` and
`epic-writing`; Decompose loads `epic-writing` and `story-contract`. Nothing
loads `tracker-writing`. The designer gave the feedback, the fix was
designed, and the next run produced the same output because nothing reached
an agent.

**Why it happened.** Both deferrals were recorded honestly — this file is good
at that. Both were recorded *inline*, in the body of the entry that made the
decision, as a closing sentence. Neither reached the "Open items" section,
which is the only part of this document a later session reads as a to-do list
rather than as history. An inline "not yet built" is indistinguishable, three
weeks later, from the surrounding prose describing things that were built.

**Rule** (superseded 2026-09-24 — the ledger no longer keeps an open-items
list; see "The ledger stops keeping a to-do list" at the end of the file). A
decision that requires code, wiring, or infrastructure to be true
is not recorded as done in this ledger until it is. The entry that makes the
decision states the design; the build it depends on goes into "Open items" as
its own bullet naming exactly what has to exist, and that bullet is resolved
(with the resolving date, per this file's existing convention) when the build
lands — not when the decision is made. "Left as a deliberate next step" and
"not yet wired" are no longer acceptable as the last sentence of an entry;
they are the first words of an open item.

Applied retroactively in this session's additions to "Open items" below: the
E2E execution workflow and the `tracker-writing` wiring are both listed there
now, alongside the new builds this session's decisions require.

### What was actually waterfall, and what only looked like it

Before changing anything, it was worth separating the parts of the design that
were genuinely front-loaded from the parts that merely went unused.

**Iterative on paper.** The Intake checkpoint approval "may name a subset to
move now (rest stay in Backlog)." Epics are released to Evaluation one at a
time by a human act. The designer's sign-off is per epic, at the API-map gate.
The architect's review is per epic, at the epic branch's PR into the BRD
branch. The framework's founding principle — sizing is human, the scarce
resource is human review throughput — is an argument *for* iterating. None of
this is waterfall by intent.

**What the run did with it.** Seven epics were created within three days of
the BRD landing and every one was released. Nobody named a subset. The
mechanism existed and read as optional ceremony; nothing about the shape of the
checkpoint suggested that "approve" and "release everything" were different
acts, and the surrounding structure pushed toward releasing all of it.

**Waterfall in the structure.** Four things made the BRD, rather than the
epic, the unit of delivery:

- Every capability is resolved in the BRD authoring session, before the
  project exists (2026-08-03). All scope is decided up front. **Kept** — the
  PM's side of this is intent, it is cheap, and the PM did not object; the
  slicing coverage and no-overlap checks depend on it.
- Intake slices the whole BRD into every epic at once, plus the closing epic.
  **Kept**, for the dependency graph and the closing epic's seed, but with a
  changed default about what is released (below).
- The design issue is created at BRD time and *seeded* with inferred design
  specifics — form defaults, empty states, list behaviors — for every area of
  the BRD, and the designer owns it from then on. This is the one place the
  pipeline asks the designer for the whole BRD at once. **Retired** (below).
- The branch topology makes the BRD branch the integration target and `main`
  is reached only at BRD closure, so nothing is stood up and looked at until
  the closing epic's three-way sign-off. The PM's "see what shipped, confirm it
  works" moment exists exactly once, at the very end. **Moved down a tier**
  (below).

Everything before that final sign-off is a sequence of per-epic gates that
produce merges into a branch nobody can see running. That is the big-bang
acceptance the team described.

### Design iterates per area; the seeded design issue is retired

**Rule.** The designer produces design for one area at a time, one area ahead
of development, and the pipeline does not create anything below an epic until
the designer has worked that epic's area. "Iterate" here means *designing area
N while area N-1 is built*. It does not mean design-build-look-adjust; a
design change after stories exist still enters at the most upstream artifact
and regenerates downstream, unchanged from the immutability entry.

**Observation that forced it.** The designer's complaint, given directly: the
seeded design issue asks for everything up front, and the designer does not
work that way. Confirmed in conversation that the designer will have an asset
for each area as it is worked — a Figma file, functions added to an overall
prototype, transcripts of that area's review session — and that these are
what the pipeline should read. The seed, by contrast, was an agent's guess at
design specifics for areas the designer had not yet thought about, presented
for reaction. It was justified, when the design issue was introduced, by
"seed, don't blank; reaction is cheap, authoring is expensive" — a principle
borrowed from the PM's capability map, applied to a designer's process before
anyone had watched a designer live with it. The designer did not want to react
to an invented seed; the designer wanted to design.

**What changes.**

- **The seed is gone.** `business-requirements-writing` step 4b ("Create a
  design issue... Seed it, do not leave it blank") loses the seed. The design
  issue is still created at BRD time, labeled `design:asset`, but its job
  narrows to one thing: **cross-cutting experience rules** — the rules that
  span areas and therefore cannot live in any single epic. This was already
  named in the original design-issue entry as "the one place such rules can
  live — everything else is sliced." That sentence survives; the rest of the
  seed does not. A thin design issue at BRD time is now the *expected* state,
  not a gap, and the designer adds to it as areas reveal rules that span them.
- **Per-area design lands on the epic, as evidence.** The existing
  evidence-routing rule applies unchanged: text-representable artifacts become
  project documents, binaries attach via the evidence path, links are links.
  What changes is the destination — the epic whose area it covers, in the
  epic's existing Evidence section, not the project-level design issue.
  Specification already reads the epic's evidence; nothing new to teach it
  about *where* to look.
- **Design-present becomes a Specification readiness precondition.**
  `specification-agent.md` step 3 today confirms each surface's codebase is
  spec-ready and blocks if not. It gains a sibling check: design evidence for
  this epic is present, or the designer gate has been waived for this epic
  (the waiver for design-irrelevant epics already exists at the
  `spec:awaiting-designer` gate). Missing design evidence is an `ask` — the
  agent posts exactly what is absent and waits — never a map drawn against
  nothing. This reuses the existing block mechanism; no new trigger, no new
  label. If a human releases an epic to Evaluation before its area is
  designed, the visible result is a block comment, not a bad map.
- **Seed-don't-blank survives in exactly one place**, and it is a different
  place. Specification reads the designer's assets for the area and
  enumerates what it finds — screens, fields, links, states, what happens on
  click — marking each as read from the asset or inferred where the asset was
  silent. The designer confirms, corrects, and adds the specifics an asset
  cannot carry. That is still "machine drafts, human resolves," but the draft
  is now a *reading of the designer's own work*, not an invention for the
  designer to react to. Reacting to a reading of your design is not the same
  act as reacting to someone else's guess about it.
- **Standing rule, stated so it is not re-derived:** the designer's asset is
  the source of truth for design intent. The touchpoint list (below) is the
  pipeline's reading of that asset, confirmed by the designer. If they
  disagree, the asset wins and the list regenerates. Otherwise the seeded
  design issue has been rebuilt under a new name.

**A caution about the asset mix, recorded rather than resolved.** A Figma frame
or a prototype *is* the spec; a transcript of an area review is raw material
someone has to distill. If Specification reads raw transcripts, it spends most
of its context hunting for the handful of rules that matter — the "protect the
why from being drowned" problem already recorded under Guiding phrasing. The
PM has an authoring skill that turns transcripts and notes into a BRD. The
designer has no equivalent. Whether the designer wants one — a session that
takes an area's assets and transcript and produces that epic's design evidence
document plus any new cross-cutting rules — is the designer's decision, listed
in Open items. It is not assumed.

**What this supersedes.** The design-issue entry's seed ("seeded (not blank)
with inferred design specifics marked as assumptions for the designer to
confirm/correct — form defaults, required fields, dropdown contents, list
sort/filter/empty states"). The cross-cutting-rules half of that entry stands.
The "design gates against the *designer* (intent not fully externalized in any
asset)" asymmetry recorded there softens but does not vanish: with real assets
per area, more of the intent is externalized, but the specifics an asset
cannot show still come from the designer, at the gate.

### Intake slices to the designer's areas and coordinates the order

**Rule.** Intake's slice boundaries must be areas the designer can produce a
self-contained asset for, and Intake's slice map carries a proposed order of
work that the designer confirms. Intake has one behavior with two possible
inputs for that order: if the BRD (or a document beside it) records the
designer's preferred area order, that is the starting point and Intake checks
it against the dependency order; if it does not, the dependency order Intake
already computes is the starting point. Either way the checkpoint presents the
proposed order, shows every divergence from the order the pipeline can
actually build in, and asks the designer to confirm or adjust.

**Why Intake, and why boundaries matter more than order.** The architect's
framing: Intake is the only moment in the pipeline where the intent is known
but no work has been defined. It is therefore the last moment at which
reslicing is cheap. After epics exist, *reordering* costs nothing — Backlog is
inert and release is a human act, so the order can still move at release time
when the designer's real pace is known. *Redrawing a boundary* means
regenerating everything under it. So Intake must get the boundaries right
against the designer's areas and only needs the order plausible.

The boundary problem is real and was nearly missed. Intake slices by
capability — a deliberate framework decision this file declines to reopen. If
the designer's "area 2" spans what Intake would cut as epics 2 and 3, then the
designer's asset for area 2 arrives as one thing and Specification for epic 2
reads a design that is half about something else. Intake slices to match the
designer's areas where the capabilities allow and says plainly where they do
not: "your area 2 covers two capabilities with no shared definition of done;
cut as two epics, both in your slot 2."

**The checkpoint gains a second reviewer.** The PM confirms the slices cover
the intent and nothing is invented (unchanged). The designer confirms each
epic is an area a self-contained asset can be produced for, and that the order
is one they can work in. This is the same two-reviewer shape as the
Specification gate. Whether it needs that gate's formality — independent
`intake:awaiting-*` labels clearing in any order — or simply Intake reading
both replies in one thread is left to practice: start with the thread, add
labels if people cannot tell who still owes an answer.

**The order the designer wants and the order the pipeline can build in will
diverge, and Intake shows it rather than resolving it.** The designer can
design area 3 before area 1 with no penalty; but if epic 3 depends on epic 1,
epic 3's Specification waits for epic 1 to merge regardless of when the design
lands (the 2026-08-04 dependency gate, unchanged). The slice map states both
sequences and where they differ — "area 3 designed second will sit until epic
1 merges" — so the designer chooses with that in view. Information, not a
gate.

**The release default changes.** The approval reply "may name a subset" — and
in the run, nobody did, so everything released. Under this rule the approval
*names* the subset: Intake asks explicitly which epics move to Evaluation now,
and the expected answer is whatever area the designer is starting with — one
epic, perhaps two. The rest wait in Backlog until their area's design lands.
The word "all" is no longer the silent default of the checkpoint sentence, and
`intake-agent.md`'s release field ("all, absent a named subset in the reply")
inverts: no subset named is a question back, not a release of everything.

**Where the order comes from when the BRD carries it.** The capability map is
already walked row by row in the authoring session with the PM, the designer,
and whoever else is in the room. When the designer is present — which is
*variable*, confirmed, not the norm — the area order can be recorded in that
session as a short ordered list of areas, each naming the capabilities it
covers. Where it lives needs care: the BRD is pure PM intent and this file
guards that line hard, but a delivery order is not "how," it is sequencing,
which the framework already assigns to humans as the sizing decision. A section
of the BRD or a document beside it both satisfy the only test that matters —
can Intake find it. Listed in Open items as a placement decision for the
`business-requirements-writing` skill.

**What this supersedes.** The Intake checkpoint as a single-reviewer (PM)
gate; "all, absent a named subset" as the release default. It does not
supersede slicing by capability, the cross-slice invariants, or the closing
epic being created at slice time.

### An epic is done when it has run and been signed off, not when it has merged

**Rule.** An epic's definition of done is: every story under it merged into
the epic branch; the epic branch's PR into the BRD branch opened; the E2E
suite — the epic's own stories and every previously merged epic's — executed
against an environment stood up from the result; and the architect, the
designer, and the PM each signed off on that running environment. Only then
does the epic merge into the BRD branch and the environment redeploy. The
environment is cumulative: each epic adds to what is running, and every prior
epic's E2E keeps executing on every new merge.

**Observation that forced it.** No end-to-end testing was attempted until every
epic was done. When it finally ran, it found missing things "all over the
place," including front-end screens with no backend to support them. Some of
those the epic's own E2E story would have caught had it executed at epic
completion; the architect's judgment is that the missed endpoints were a
shaping-tier leak that per-epic E2E would have *detected earlier* but not
prevented. Both halves matter and they are separated deliberately below.

**This is the BRD closure's gate, moved down one tier.** The 2026-08-04
session designed a three-way sign-off (`brd:awaiting-architect`,
`brd:awaiting-designer`, `brd:awaiting-pm`), an environment stood up on demand,
and a PM walkthrough — once, at BRD closure. Every property of that design
holds per epic: the architect confirms technical completeness (stories merged,
E2E green, no open blockers); the designer confirms the area's design intent
holds in the running software — which is a *different* check from the
designer's spec-time gate, where the question was whether the map carried the
intent before anything was built; the PM confirms it works and can speak to
it, low-ceremony, "if the PM says it's good, it's good," verified against the
redeployed environment and not a report. Label shape parallel to the closure
gate's: `epic:awaiting-architect`, `epic:awaiting-designer`, `epic:awaiting-pm`,
cleared independently in any order; the epic branch's PR into the BRD branch
merges once all three are clear. The waiver that exists for design-irrelevant
epics at the spec gate applies here too.

**The trigger point does not move — it acquires teeth.** The 2026-08-07 entry
already placed E2E execution at the epic's PR into the BRD branch, in GitHub
Actions. That is exactly epic completion. What changes is that the execution
must actually exist (Open items) and that the three-way sign-off gates on its
result. "E2E stories merge into the epic branch on code review alone" still
holds; what it no longer implies is that the epic is done when they do.

**No concurrency limit.** A one-in-progress-epic rule was considered and
rejected by the architect as unreasonable: epics depend on other epics and
there is no way around that, and multiple epics will be in flight. The
throttle is not "one at a time"; it is "no epic is done until it has run and
been signed off." Epics complete in whatever order they finish, and the
cumulative environment takes them in that order.

**The E2E story is written against what is already merged.** With the
environment cumulative, an epic's E2E story can and should exercise flows that
cross into previously merged epics — those epics are real code by then, not a
plan. This is the specialist-tier rule ("read the dependency's actual merged
code") applied to test authorship. It is also what makes the next point
possible.

**The closing epic shrinks; how far is open.** The closing epic exists to cover
cross-epic flows that no single epic could test because no single epic
delivered the whole flow. Under a cumulative environment, whichever epic
*completes* a cross-epic flow can carry its test. What remains for the closing
epic is the final PM walkthrough of the whole and any flow whose completing
epic could not reasonably have known it was completing one. Whether that
justifies a separate epic, or becomes a checklist on the BRD's final sign-off,
is not decided here — it should be decided against the next run's actual
closing-epic content, per this file's standing practice of fixing what a run
shows.

**What this supersedes.** The BRD-closure entry's placement of the PM
walkthrough and the designer's cross-cutting-rules check as *only* at closure
("the first point in the whole pipeline where that's even checkable" — true for
rules spanning every epic, no longer true for anything a completed epic makes
checkable). The closure gate itself survives for what only the whole BRD can
answer.

**Not investigated, by decision.** The architect chose not to trace the missed
endpoints back to the first artifact that was wrong. Recorded here as a
hypothesis, not a finding, so a later session knows it was considered:
front-end stories carried evidence pointers to the prototype ("for UI work the
prototype screenshot is the spec"); backend stories came from the API map,
which came from capability text; if the prototype showed screens the
capability text never implied, the front-end specialist built what it saw and
the map never had a row for it — two sources of truth for one feature, nothing
reconciling them. The design-per-area rule above closes that specific hole by
construction (the map is derived from the same assets the front end builds
from), and the coverage rule between the two map views (below) is the check
that would have named it at spec time. If the hypothesis is wrong — if the map
had the row and Decompose cut only the front-end half — there is a second leak
in Decompose that nothing in this session addresses.

### The API map splits into a designer view and an architect view

**Rule.** The Specification Agent produces one set of rows and renders them as
two views, each addressed to the role that resolves it and written in that
role's vocabulary. The **designer view** lists design touchpoints — screens,
forms and their fields, links and what they do, list behaviors, states
(empty, loading, error), defaults — in plain English, each marked as read from
the designer's asset or inferred where the asset was silent, for the designer
to confirm, correct, or extend. The **architect view** lists technical
touchpoints — endpoints, data-model changes, integrations, client-only
behaviors — with what discovery found stated in ordinary words ("found in the
merchant-settings feature," "nothing like this exists yet") and the existence
call the architect is being asked to make. Codebase references move out of
both views into a `## References` footer, as symbols, routes, and component
names — never line numbers. A **coverage rule between the views**: every
designer touchpoint that needs data or an action behind it is backed by at
least one architect touchpoint, or is explicitly marked client-only; a
designer touchpoint with nothing behind it is a readiness failure at spec, not
a surprise at E2E.

**Observations that forced it, three of them.**

*The map is unreadable, and this is the second time.* The designer's feedback,
repeated from before, and agreed by the architect: too many references, not
plain English, everything in one large table. The first time it was given, it
produced the 2026-08-06 `tracker-writing` skill, which was never wired (see the
first finding above). But wiring that skill would not have been sufficient for
the map specifically, because the map's own format fights it: `api-map-writing`
requires that "every row's Notes cite what the codebase actually showed — the
file, the route, the model — as a relative path." The references the designer
could not read were *mandated by the artifact's spec*, not a stylistic drift.

*The architect never used the citations.* Asked directly what the citations
were for, the architect's answer: not once, in an entire engagement, was a
file-and-line reference used to resolve a row. "If it was found during
discovery then just say so." The citation requirement was justified by a reader
who does not exist. Its two original reasons were (a) grounding the architect's
existence call — now known to be unused — and (b) flowing codebase reality
downstream into story anchors and eventually the specialist. The second reason
is real, but it is a reason for the reference to exist *somewhere the pipeline
can find it*, not in the row a human reads. That is the split `tracker-writing`
already made for stories: prose in the body, references in a footer. The map
never received it because its format predates the skill.

*Line-number anchors were already known to be wrong.* During the first full
run, specialists reported — five times across one epic — that a story's
`component.html:296-320`-style anchor predated a sibling story that had moved
the code.
So even for the downstream consumer, line ranges are the wrong shape; a
symbol, a route, or a component name survives an edit and a line range does
not. Dropping line numbers is a correctness fix that happens to read better.

**Why two views rather than one readable table.** One table served two readers
who need different things. The architect needs the touchpoint and the discovery
result to decide existing/extend/new. The designer needs "when the gateway is
turned on, the convenience-fee section appears, defaulted off" to decide
whether the map carries the intent — and is today asked to review
endpoint-method rows that are not the designer's artifact at all. The first
full run showed at least one designer gate cleared by silence ("the reviewer
raised no objection... treating that gate as satisfied"). It is hard to object
to something you cannot parse. Each `spec:awaiting-*` label already clears
independently; the split gives each label its own artifact to point at instead
of a shared table.

The architect confirmed the split directly and the designer-touchpoint idea
specifically: the designer wants the opportunity to call out specifics in a
form, the behavior of a link, and the like. A different tone and grammar per
role is the point, not a side effect.

**The coverage rule is the part that addresses the missed endpoints.** A single
interleaved table cannot express "this screen has an endpoint under it,"
because the two kinds of row have no relation between them. Two views with a
stated relation can, and the check runs at spec — on the map, before a story
exists. Whether or not the hypothesis above about the missed endpoints is
right, this is the check that would have named a front end with no backend at
the moment it was drawn.

**Discipline unchanged.** Machine drafts, human resolves, on both sides. The
machine never resolves existence; "found" is evidence and existing/extend/new
remains the architect's call. The machine never asserts design; "read from the
asset" is a reading and confirm/correct remains the designer's call. Reviewers
resolve in the thread, the agent regenerates the document in place, the thread
is the history — all unchanged from the Shape A entry.

**Format is variant; this is a team change.** `api-map-writing` is explicitly a
team-forked template ("the *format* below is what varies by team"). The split,
the footer, and the coverage rule are edits to that skill plus
`specification-agent.md` learning it produces two views. Decompose reads both:
designer touchpoints become acceptance criteria and unit-test scenarios;
architect touchpoints become anchors and the existing→extend / new→build
pairing. No framework-layer change.

**Naming: do not rename anything load-bearing.** "API map" stops being right
for half the artifact. The `spec:*` labels have already been through one
rename, and the last vocabulary migration, mid-engagement, cost roughly fifty
fully written stories that were archived and re-cut. Title the two sections for
what they are inside the document; leave the labels, the lane config, and the
document's tracker identity alone.

**Left open (in Open items):** one document with two sections or two documents;
whether the designer authors rows or only resolves them; row-by-row with
candidate answers (the capability map's current discipline, adopted after bulk
confirms proved shallow) or the whole list at once.

### `tracker-writing` is wired, and the definitions are rewritten in the register they demand

**Rule.** Every agent that writes to the tracker — Intake, Specification,
Decompose — loads `tracker-writing`. And the agent definitions and skills those
agents read are themselves rewritten in the plain register the skill asks for,
because the 2026-08-06 root-cause finding stands: agents imitate the prose of
their own instructions, and a skill that says "write plainly" beneath a
definition that does not is asking the model to pick which instruction to
imitate.

**Observation.** Recorded above under the first finding. The wiring was
designed and not done; the definitions were named as the root cause and not
rewritten. The designer's complaint recurred exactly as the root-cause entry
predicted it would.

**Scope boundary restated, because it is the obvious way to misapply this.**
`tracker-writing` governs tracker text only. This ledger, the agent
definitions' *reasoning*, and the skills' *rationale* exist to carry argument,
and rule 1 ("state the decision, leave out the argument") would gut them. What
the rewrite changes in the definitions is the register of the *instructions* —
one idea per sentence, no mid-sentence asides, ordinary words — not the
presence of reasoning. `CLAUDE.md`'s claim that Decompose "loads none" was
already contradicted by the lane config loading two skills; it is corrected in
the same pass.

**The wiring collides with a stated principle and the principle gives way.**
"Not every agent loads a skill" was recorded as the clean example of the
variant/invariant split, with Decompose as the agent that loads none. That was
already untrue in code before this session. `tracker-writing` is a house prose
standard — variant by nature, a team may adjust it — so loading it into every
tracker-writing agent is consistent with the layering rule even if it retires
the tidy example. The example was never load-bearing; the layering rule is.

### Role names, never pronouns

**Rule.** In this ledger, the agent definitions, the skills, and every other
file in this repository, people are referred to by role — the architect, the
designer, the PM, the developer, the reviewer — and never by a pronoun that
implies a particular person. This extends the 2026-08-24 rule (attribution is
the role that made the call) from identifiers to grammar.

**Observation.** In the conversation that produced these entries, the roles
were naturally referred to by gendered pronouns, which in that room carried
identity. The architect asked that this not reach the ledger or anything else.
A pronoun is a private reference wearing grammar's clothes: it does not name
anyone, but for anyone who knows the team it identifies them, and the
2026-08-24 sweep's own finding was that the check has repeatedly missed the
next shape of the same leak. This is that next shape. Recorded here; to be
added to `CONTRIBUTING.md`'s "People" bullet and, if a pattern for it can be
written without flagging every ordinary sentence, to the check.

### Open items added by this session (closed 2026-09-24)

*Closed 2026-09-24,* like the section above: each bullet is resolved, settled
or parked with what would reopen it.

- **PARKED 2026-09-02 (same day, by decision): E2E execution at the epic's PR
  into the BRD branch.** Designed 2026-08-04, trigger point corrected
  2026-08-07, confirmed unbuilt in every target repository through the first
  full engagement. The architect's decision: hold the automation until the
  per-area flow has been seen working end to end; for the next engagement,
  humans manage merging and testing as branches are built — the architect
  stands the BRD branch up after each epic's stories merge, the E2E suite is
  run by hand, and the three-way sign-off is three people saying so in the
  epic's thread before the architect merges the epic branch. The per-epic
  rule above stands unchanged; only the light is a person, not a check. This
  is the file's standing practice applied to itself: build the mechanism after
  a run has shown what it must do, not before. What has to exist when it is
  built is unchanged: a GitHub Actions workflow in each engagement (the
  cross-repo checkout policy from 2026-08-04 applies), a docker-compose or
  equivalent that stands the BRD branch up, and the suite running against it
  with the result visible on the epic's PR. Revisit after the first epic of the
  next engagement has been signed off by hand.
- **RESOLVED 2026-09-02 (same day): wire `tracker-writing`** into the Intake,
  Specification, and Decompose lane configs. Done; 110 listener tests pass.
  `CLAUDE.md`'s "loads none" claim corrected (that file is gitignored, so the
  correction is local to each clone). The rewrite of the definitions the skill
  depends on remains open below.
- **RESOLVED 2026-09-02 (same day): agent definitions and skills rewritten in
  the plain register.** `intake-agent.md`, `specification-agent.md`,
  `decompose-agent.md`, `specialist.md` (light), `epic-writing`,
  `story-contract`, `api-map-writing`, `business-requirements-writing`.
  Sentence shape only: every rule, example, and piece of reasoning kept in
  place; one idea per sentence; asides made into sentences; correction
  patterns reduced to the positive statement; retired-model phrasing
  ("context payload", "You receive:", "the app resolves", "verdict") replaced
  with what is true. The 2026-08-03 retired-model item is closed by the same
  pass. Two judgment calls worth a reader's eye: negations that carried a
  rule were kept as instructions ("Do not report merge conflicts as a
  blocker"); negations that only denied an alternative were dropped.
- **RESOLVED 2026-09-02 (same day): `business-requirements-writing` step 4b**
  — seed removed; the design issue is created thin, for cross-cutting rules
  only, and the legend says so. The designer's area order is an optional BRD
  section, "Design order of work," recorded only when the designer is present
  — placed in the BRD because Intake already reads that document and "can
  Intake find it" was the only test.
- **RESOLVED 2026-09-02 (same day): `intake-agent.md`** — slices to the
  designer's areas (a constraint on boundary shape, stronger than the brief's
  own groupings); presents a proposed order from the BRD's record or the
  dependency order and states every divergence and its cost; the designer is a
  second reviewer at the checkpoint, read from the thread; the release set is
  asked for by name, an approval naming none is an `ask`, and there is no
  default release set.
- **RESOLVED 2026-09-02 (same day): `specification-agent.md`** — step 3 now
  gates on the area being designed (design evidence on the epic, or the
  designer gate waived) before the codebase check; the map is two sections in
  one document plus a references footer; the cross-section coverage rule runs
  before every checkpoint and after every designer addition; discovery results
  are stated in words in the row and locations go to the footer as symbols and
  routes, never line ranges; each reviewer's rows are walked one at a time
  with a candidate answer. The kickoff prompt template reads the epic's design
  evidence and treats its absence as the first `ask`.
- **RESOLVED 2026-09-02 (same day): `api-map-writing`** — rewritten to the
  two-section format (design touchpoints with Source and Backed-by columns;
  technical touchpoints with a Found column in words), the `## References`
  footer, and the cross-section coverage rule as a well-formedness guarantee.
  The inline citation requirement is gone.
- **RESOLVED 2026-09-02 (same day): `decompose-agent.md`** — reads both
  sections and the footer; design touchpoints feed requirements, acceptance
  criteria, and unit-test scenarios for user-facing stories; the footer feeds
  codebase anchors; "Backed by" is carried into the dependency graph; a design
  touchpoint with nothing behind it is a map defect to send back, not a story
  to invent a backend for. `story-contract`'s anchor format changed to
  symbols and routes, never line ranges, and `specialist.md` and the manual
  dispatch runbook were updated to read the map's design section and the
  epic's design evidence instead of a seeded design issue.
- **PARKED 2026-09-02: per-epic three-way sign-off labels.** Partly
  overtaken on 2026-09-17: Decompose now writes a definition-of-done coverage
  checklist onto the epic, and the three signers tick it ("Epic tier: the
  definition of done becomes an enumerated, human-ticked list"). The labels
  below were never built; reopen if the ticked checklist and the thread
  replies stop being enough to tell who still owes a sign-off. Original:
  `epic:awaiting-architect`, `epic:awaiting-designer`,
  `epic:awaiting-pm`, the same independent-clear shape as the closure gate;
  who applies them and what wakes when they clear; what triggers the
  environment redeploy (the same "not pinned down" item the closure entry left
  open, now needed per epic). Per the decision above, the next engagement runs
  this by hand — three replies in the epic's thread — and the labels and any
  automation are designed from what that shows. Nothing is built for it now.
- **PARKED: the closing epic's remaining job** under a cumulative environment.
  Folded into the closing-epic item under "Open items added" below.
- **RESOLVED 2026-09-02 (same day): one document or two** — one document,
  two sections (one regeneration, one thread, same as Shape A); the designer
  resolves and extends through the thread but does not author rows (machine
  drafts, human resolves, as everywhere else); both reviewers' rows are walked
  one at a time with a candidate answer offered, matching the capability map's
  discipline. Defaults the architect accepted rather than reopened.
- **RESOLVED 2026-09-02 (same day): Intake checkpoint formality** — thread
  only; Intake reads both reviewers' replies and waits for both. Reopen as
  `intake:awaiting-*` labels only if people cannot tell who still owes an
  answer.
- **PARKED: an authoring skill for the designer** for turning an area's assets and
  review transcript into the epic's design evidence document plus any new
  cross-cutting rules — the designer-side sibling of
  `business-requirements-writing`. Not assumed; reopen when the designer asks
  for one.
- **WITHDRAWN 2026-09-24: shaping overlap when epic N depends on N-1.** The
  premise was false: the 2026-08-04 Specification gate was never built, and it
  has since been dropped, so nothing puts N's shaping on N-1's critical path.
  The throughput tension that remains is the parked "surfaces within an epic
  finish at different rates" item. Original: The 2026-08-04 gate
  blocks N's Specification until N-1 merges. Under design-one-ahead, that puts
  N's whole shaping tier on the critical path whenever there is a dependency.
  Alternatives — map against N-1's resolved map with rows flagged not-yet-real,
  or story-grain dependencies (already open) — both loosen a rule that exists
  to prevent exactly the map-fiction failure the missed endpoints resemble.
  Decide against observed pain, not a scenario.
- **RESOLVED 2026-09-02 (same day), in part: role names, never pronouns** —
  added to `CONTRIBUTING.md`'s People bullet. **PARKED:** a check pattern for
  it, since one would flag every ordinary sentence. Reopen if a pronoun for a
  real person gets past review.

### Later the same day: readying for the next engagement (2026-09-02)

The architect chose to skip a sandbox dry run and get the repository ready
for the next engagement directly. Four things done, one thing found.

**The plain-register rewrite landed** (resolved above). One caution for
whoever reads the definitions next: they now say what they always meant in
shorter sentences, but they have not run. The first live activation under the
rewritten text is the test.

**`README.md` rewritten.** Its "Start here" table linked to `shared/`,
`for-pms/`, and `for-engineers/`, none of which exist and none of which ever
existed in this repository's history. Replaced with an honest map of what is
here, the pipeline in six steps, and where to start by role.

**`docs/engagement-readiness.pdf` written.** The "frontier preconditions"
list (2026-08-03) turned into the checklist it was always going to become.
The architect's rule, added the same day and then generalized to every
human-facing document in `docs/`: they ship as PDFs, because not everyone
reads Markdown. The Markdown sources live in `docs/source/`, one script
(`scripts/build-docs-pdf.py`) renders all of them, and a source and its output
never share a basename in one folder. The two developer runbooks moved the
same way. The ledger is the exception and stays Markdown in `docs/`: it is a
working record read by people and agents alike and changes every session,
and a rendered copy would be stale before it was opened. The checklist
covers: roles
and what each owns, tracker setup with the engagement-specific status literals
named, per-surface requirements, the requirements session, the per-area
rhythm, and the human procedure for epic completion while E2E automation is
parked. Also states plainly what to expect: the sandbox cannot build most
stacks, rebuilds are not idempotent, parsed formats are strict.

**Two dead files deleted** (the architect's call): `docs/specialist-prompt.md`
and `skills/story-decomposition/SKILL.md`, both stale past the point of
usefulness and referenced by nothing.

**Found: the desktop skills carried one engagement's surface names, and the
check walked past them.** `ad-hoc-epic-creation` had a table of "known
surfaces" — labels derived from the client's product names, with
descriptions of what each product was and which modules its backend held —
and `ad-hoc-story-creation` repeated the list. The 2026-08-24 sweep had
replaced the repo names with placeholders and left the surface labels, which
carry the same information in lower case. Fixed two ways. The skills are now
engagement-agnostic: they look surfaces up live from the team's `surface:`
labels and the project's recorded `Repo base` lines, and carry no table. And
the check gained the leaked shapes (ninth widening, recorded in
`CONTRIBUTING.md` per its own rule): the org rule matched a product name in
one casing and missed the same name as a lower-case surface label. The
repo-base parser's own comment and test fixtures used one of those names as
the example surface; replaced with the `web` placeholder.

**Found, and not fixed: the closing epic was never built either.** The
2026-08-04 BRD-closure design — a fourth epic created by Intake at slice time,
holding cross-epic E2E stories, signed off through `brd:awaiting-*` labels —
appears nowhere in `intake-agent.md`, `epic-writing`, or any lane. It is the
third decided-but-unbuilt item found today, and it was found only because the
readiness checklist tried to tell an architect what Intake would create.
Recorded honestly in that document (Intake does not create it; the architect
may by hand) and listed below. Whether to build it at all is entangled with
the open question of what the closing epic still owns once E2E is cumulative
per epic; decide both together, against the next engagement's end.

**Open items added** (closed 2026-09-24):

- **PARKED: the closing epic.** Designed 2026-08-04, never implemented in
  Intake, and not built by decision until an engagement reaches its end: then
  decide whether Intake should create it, whether the architect creates it by
  hand, or whether cumulative per-epic E2E has made it unnecessary.
  `docs/source/engagement-readiness.md` says what is true: nothing creates it.
- **RESOLVED 2026-09-17: the first live activation of the rewritten
  definitions.** Specification, Decompose and the specialist ran live under
  them from 2026-09-04 to 2026-09-13; what that run found is "Acceptance
  criteria become checkable, at both tiers."

### The surface registry lives in the project and is overridable in the epic (2026-09-02)

**Decision (the architect):** the surface registry — the machine-read record of
each surface's repo, ref, path, conventions file, mandatory skills, and status
— lives at the **project** level, one per engagement, and an **epic may
override it** for itself. Resolution order at dispatch becomes: the story's
`surface:` labels name the surfaces → the epic's override supplies any record
it carries for those surfaces → the project registry supplies the rest → a
surface found in neither is a hard, visible failure. The epic thread stops
being the source of truth for repo coordinates and becomes the place a delta
is *requested*; the delta is then written into the epic's override record,
not left in prose.

**What forced it.** Recorded in the 2026-08-23 entry and its source review:
across every epic of the first engagement the first human answer to the
repo-base question was non-conforming, the conforming lines arrived only after
dispatch failures forced them, and four separate defensive patches in
`resolve-repo-base.ts` were each treating the same root cause — the pipeline's
only machine-read configuration stored as free prose in a mutable, per-epic
comment thread. "A project inside a repo" was unrepresentable; the same-repo
gate fired after decomposition instead of before; adding a surface mid-flight
had no onboarding path; and cross-epic reuse was instructed in the agent
definition and unimplemented in the resolver.

**What it supersedes.** The early ruling, under "Repo coordinates captured at
the Specification tier," that a target registry was over-engineered and that
the per-epic `Repo base — <surface>: …` line would do. That line was right for
a sandbox with one repo; it did not survive an engagement with six surfaces.
The Specification Agent still establishes coordinates as its first step — that
part stands — but it reads and writes the registry rather than a comment
format a human has to reproduce by hand.

**Why project-with-override rather than either alone.** Project-only cannot
express the two real cases an epic has: a surface worked on a different ref
(an epic's own branch chain in a repo the project otherwise reads from `main`)
and a surface that exists only for one epic (a one-off test project). Epic-only
is what exists today, and it re-asks the same question every epic and lets
answers drift. Project as the default with an epic override for the exceptions
records each fact once, at the scope it is true at.

**Three details, proposed and then accepted the same day** (the architect
asked to finish the build rather than reopen them): an epic's record for a
surface replaces the project's record wholesale and an epic may add a surface;
the Specification Agent proposes the first record from what it can read and
the architect confirms in the thread, so the human never types the format; the
physical form is a Linear project document titled `Surfaces`, with the epic
override a document on the epic titled `Surfaces (override)`, because the
resolver already talks to Linear and the document sits next to the people who
confirm it. The build is the next entry.

### The surface registry, built (2026-09-02)

What exists now.

**Format.** A registry is a Linear document carrying one fenced block tagged
`surfaces`, one record per surface: `surface`, `repo` (host/org/name), `ref`
required; `path` (directory within the repo, `/` for the root), `conventions`
(path to the conventions spec), `skills` (comma-separated mandatory skills),
and `status` (`active`, `none`, `deprecated`) optional with defaults. The
project's document is titled `Surfaces`; an epic's is `Surfaces (override)`.
A record in the override replaces the project's record for that surface
wholesale and may add a surface. The parser
(`dispatch-worker/src/activities/surface-registry.ts`) is strict: an unknown
key, a placeholder, a missing ref, a duplicate surface, or a bad status is an
error that names the surface and the field. That is the opposite posture from
the retired comment line, and deliberately so — the registry is written by an
agent from a confirmed answer, so a malformed record is a bug to report, never
a typo to tolerate. There is one canonical rendering (`renderSurfacesBlock`)
so regeneration is stable, and a round-trip test proves render-then-parse is
the identity.

**Resolution.** `resolve-surfaces.ts` replaces `resolve-repo-base.ts`. It reads
the epic's documents and its project's documents, layers the override on the
registry, and requires every surface a story carries to be an active record
sharing one repo and ref. Paths may differ — that is what lets two surfaces
share a repo legitimately, the case the old four-segment line could not
express. The four defensive patches (`isTemplateLine`, the backtick
exclusion, `findMalformedCandidateLine`, `findShadowedCorrection`) are gone
with the format that needed them. Every failure is `nonRetryable` with a
message that lists what *is* recorded, so the comment on the story says what
to add rather than what went wrong.

**What flows downstream, new.** The resolver hands the workflow each surface's
`path` and `skills` as well as the repo base. `dispatch-specialist.ts` passes
them to the sandbox as `SURFACE_PATHS` and `SURFACE_SKILLS` — both optional in
the runner's env contract, so an older dispatcher still works. The runner's
prompt builder inlines every mandatory skill into the system prompt, resolving
each from the surface repo's `.claude/skills/<name>/SKILL.md` first and the
framework's `skills/<name>/SKILL.md` second, per the 2026-08-23 placement
argument (surface first so a client can override). A mandatory skill that
resolves nowhere fails the run before the session starts: "mandatory" means
guaranteed read, and a silent skip is exactly the failure discretionary
discovery already has. The resolved list is logged. `SKILL_NAMES` is no longer
a hardcoded list identical for every surface — the item the 2026-08-23 entry
recorded as "blocked on a decision, not on work" is closed. The assignment
message also tells the specialist which directories its surfaces occupy when
any is not the repo root.

**Who writes it.** `specification-agent.md` step 1 is rewritten: read the
registry, and when a surface this epic touches has no record or a wrong one,
*propose* it from what the connector can read — repos, conventions files, the
sub-projects they name — and ask the architect to confirm or correct in
ordinary words, then write the record into the project document (engagement-
wide) or the epic's override (this epic only), regenerating in place, never
deleting, marking a retired surface `deprecated`. `decompose-agent.md`'s
surface-manifest gate reads the same registry and follows the same
propose-confirm-write discipline for the test surfaces it is first to know
about; its same-repo check for multi-label stories now runs against the
registry before a story exists, instead of dispatch refusing it after. Both
desktop skills look surfaces up in the registry and write new records through
it. `specialist.md` explains the registry and the directory scoping.

**Verified for real:** typecheck and unit tests in `dispatch-worker` (100,
including 30 new registry tests) and `specialist-runner` (31, including the
skill-resolution and path-scoping cases), `webhook-listener` unchanged (110),
the private-references check clean, PDFs regenerated. **Not verified, flagged
in code:** the Linear GraphQL shape for documents on an issue and a project
(`documents { nodes { title content } }`) is taken from the public API and the
connector's own `save_document` (which attaches to exactly one parent), not
from a live query — the same "VERIFY before relying on this" category as
`tracker.ts`'s other assumptions. The first live dispatch under the registry
is the test; if the field names differ the failure will be a GraphQL error on
`resolveSurfaces`, posted to the story by the workflow's catch-all.

**What this does not do.** It does not migrate anything: the sandbox
engagement's epics carry `Repo base —` lines that nothing reads any more, and
a dispatch against them will fail with "no surface registry found" until a
`Surfaces` document exists on that project. That is the right failure — loud,
naming the document to create — and the next engagement starts clean. It does
not add an engagement-setup skill for the architect to author the registry
directly; the first Specification run proposes it instead, per the accepted
default. If that proves slow in practice, the skill is the fallback.

**Open items added** (closed 2026-09-24):

- **RESOLVED 2026-09-13: the Linear document queries** in
  `dispatch-worker/src/tracker.ts` (`getIssueDocuments`,
  `getProjectDocuments`). Every story dispatched in the 2026-09-04 to
  2026-09-13 run resolved its surfaces through them.
- **PARKED: the specialist does not enforce its directory scope.** Reopen
  when a PR first writes outside its surfaces. The
  assignment message tells it which directories its surfaces occupy; nothing
  checks the PR's diff against them. A mandatory-review flag on a PR that
  writes outside its surfaces is the natural next step, in the same family as
  the 2026-08-04 rule about diffs touching test files or environment config.

## Acceptance criteria become checkable, at both tiers (2026-09-17)

**The observation.** An epic ran from specification to its last story over nine
days (2026-09-04 to 2026-09-13) and could not reach its definition of done. Its
completion statement required four roles to sign in and reach an app reflecting
their role; six stories were shaped against it, five merged clean, and the
assembled result could not be started at all — no identity provider anywhere in
the repository, no container-compose file, no route from browser to API, no CORS
configuration.

The gap was identified correctly on the first day and then seven times over: a
runtime assumption the Specification Agent raised itself as a prose aside, two
architect questions the same evening, and four specialist reports, each more
explicit than the last, one of them under a heading that read "a defect below
this story, for a human to route." No follow-up story was ever created. The
final story was dispatched twice, four days apart, into identical conditions,
and both specialists correctly refused to write a suite that could not pass.

Three separate defects, at three tiers, all of the same kind: **something was
promised, nothing checked whether the promise was kept, and the check that was
missing was cheap in every case.**

### Story tier: the specialist traces its criteria, the reviewer ticks them

A story has carried numbered acceptance criteria and an enumerated unit-test
scenario list since `story-contract.md` was written, both specifically so that
coverage is reviewable before code exists. The completion report never walked
them. Criteria appeared in exactly one place in that spec — under *Repairs*,
"with the acceptance criterion each one restores" — cited only for work
**outside** the story's scope. The one list authored to be checkable was the
one thing nothing checked, and the reviewer's own surface, the PR diff, cannot
answer whether a promise was kept.

New step 7 in `agents/specialist.md`, placed after *Verify* so it is what
decides done rather than a report about being done: every criterion is traced
to an implementation site and an asserting test, **by reading**. The framing is
deliberately `trace`, not `prove`. Asked to prove its own work an agent writes
an argument, and an argument is persuasive by construction — a confident
paragraph about why a criterion is probably handled is worth less than a blank
row, because a blank row gets looked at. So the rule is a mapping, never a
case: name where the criterion is satisfied, or name the gap.

It is confined to what reading answers honestly. Existence is readable: is
there code this criterion refers to, is there a test asserting *this*
criterion. Sufficiency is not, and is not the specialist's to certify — that is
what CI and the human reviewer are for. The same 2026-09-04 run is the evidence
for that boundary: the Specification Agent asserted a runtime fact with the
repository open, because reading steered by an assumption confirms the
assumption.

The trace carries into the PR body as a task list, one checkbox per criterion,
**left unticked**. The tick belongs to the reviewer: the PR body, not the
tracker comment, is the surface the developer is looking at when they decide to
merge, and a tick there is a named human's record that they read the criterion
and satisfied themselves it holds. A box the specialist ticks itself is a claim
wearing a human's record. Nothing blocks on an unticked box — nothing in this
repository has standing to block a merge, and the human judgment at this gate
is wanted rather than tolerated. What changes is that merging with a gap
becomes a choice instead of an oversight, and at epic close the merged PRs say
which small things were carried deliberately.

`story-contract.md` now fixes the criterion numbering, since the trace, the
checkbox and the tick all key on it.

### Epic tier: the definition of done becomes an enumerated, human-ticked list

`epic-writing.md` asked for the definition of done as a directional
*statement*. A paragraph cannot be checked off in parts, and the skill's own
good example — all named roles can view the payment data appropriate to their
access level, finance admin controls unchanged — was two completion facts
behind one full stop. It is now an enumerated list, one fact per line, still
directional: testable criteria remain story-level. Two facts joined by "and"
hide a half-finished epic behind one tick.

Decompose gains the check the run most obviously lacked: **every line of the
definition of done needs at least one story behind it, and a line with nothing
behind it is an `ask`.** Stated explicitly as not implied by the stories being
individually well-formed, because in this run they were. The commonest shape of
the gap is named directly — a completion fact that needs a *running* system,
where every story builds a part and none makes the assembled thing runnable —
with the instruction to read the definition of done for what it asks someone to
*observe*, not only for what it asks to exist.

That mapping is then written down, as a "Definition of done — coverage" task
list in the **epic's description**. The description rather than a comment, so
the checkboxes are interactive and cannot scroll away. The epic issue rather
than the epic's pull request, for a concrete reason: epic sign-off is architect,
designer and PM, and two of those three do not work in GitHub at all. A
checklist in a PR body is one the designer will never tick. The step carries the
`save_issue` hazard explicitly — that call replaces the whole description, which
was written by Intake or a human and is not Decompose's to re-word.

Carried gaps roll up at close without new machinery: story PR bodies become
squash-merge commit messages on the epic branch, so every unticked row is
already in `git log` when the epic's own PR is raised by hand.

### Specification tier: two gates on the agent that started it

**A conventions spec describes where a surface is going, not what runs there.**
The gate in step 3 already refused to infer a runtime from a sibling surface,
and then handed the conventions spec away in one sentence — "It is not your
concern here" — which is the door the assumption walked through. Any claim that
something already runs is now checked by reading the repository in the same run
before it can become anything other than a question, and finding nothing is a
row in the map addressed to the architect, never a non-touchpoint reasoned past.
"It should already be there" is named as the sentence to distrust in one's own
drafting.

**An agent's own open question gates its own resolution label.** This one is
mechanical rather than tidy, and the mechanism is the part worth preserving:
applying `spec:resolved` is the same act as dropping the awaiting labels, and a
reply to an epic holding no awaiting label wakes no lane. Resolving over an open
question does not leave it open — it makes it permanently unanswerable, which is
why the architect's two questions that evening have no agent reply anywhere.
A question now lives in one of two places, a row of the map or an awaiting
label, and prose outside both is not asked but mentioned. No new label was
added: `spec:awaiting-answers` already exists for precisely this case, and the
label set is deliberately not growing. "Tell me if that is wrong" is called out
as a caveat wearing a question's clothes — it moves a checkable fact onto the
reviewer and stops nothing if no one answers.

This is the second occurrence of the class. `swim-lanes.ts` already records the
first: a pre-draft question matched neither the first-pass trigger nor any
awaiting label, and the fix then was to add `spec:awaiting-answers` for that one
case. The rule above is the general form, enforced in the definition rather than
by a third label.

### What this settles, and what it leaves as it is

Escalations still land in story comment threads, and story threads are still
read at exactly one moment — dispatch, by the specialist working that story.
Four correct specialist reports still had nowhere to become work. That is left
alone deliberately rather than overlooked: an escalation wants a container, and
the candidates (a seventh status, a label, an unscoped story parked in Backlog)
are a Kanban design decision for the Claude Project, against a deliberate
ceiling of six statuses and an explicit preference not to grow the label set.
What this session does instead is make the same information visible at two
gates a human already stands at, which is cheaper and spends no primitive.

Merge stays ungated and human. The post-mortem that prompted this work named
merge automation as the highest-leverage fix; there is no merge automation in
this repository to change — `awaitPullRequestOutcome` only watches a PR until it
merges or closes. A required check would have to live in the target repo, and it
would need a machine-readable escalations field to gate on, which the trace
above is deliberately not: it is written for a human reader.

Re-dispatch into unchanged blocking conditions stays as it is too, with the
cheap path recorded for whenever it is wanted: `dispatch-worker`'s `getIssue`
already maps every comment body and nothing consumes it, so a prior-Blocked
guard in `checkDependencies` needs no new tracker read.

Both are parked (2026-09-24). The escalation container reopens when the
Claude Project settles it as a board design. The prior-Blocked guard reopens
the next time a story is re-dispatched into conditions that have not changed.

### Dependencies gain a relation, stories gain a number (2026-09-17, same session)

Two additions on request, both at story creation.

**The dependency graph is now written twice.** The `Blocking dependencies`
section stays exactly as it was and stays the source of truth — it is the only
representation anything parses, in `checkDependencies` — and the tracker's own
blocked-by relation is set on the same story from the same graph in the same
pass. This reverses half of a rule: relations were prohibited alongside
sub-issue nesting, on the reasoning that one machine-readable representation is
safer than two that can drift. The nesting half stands; children are flat and
hierarchy is not what a dependency is. The relations half was wrong in one
respect the original rule did not weigh: the board is where a human decides
what to pick up next, and a dependency recorded only inside a description is
invisible there. Drift is handled by provenance rather than by prohibition —
one graph, one pass, both writes, and the parsed section wins if they ever
disagree. The `blockedBy` field is append-only, which is the mirror image of
the `labels` hazard already documented in the same file: a wrong relation is
not cleaned up by a later save, so it is rendered from the graph rather than
corrected afterwards.

**Stories carry a point estimate**, in the tracker's native `estimate` field
rather than a label — the label set is deliberately not growing, and a number
wants to be sortable and summable. The scale is 1/2/3/5/8, a team-tunable
default, and it must agree with the story's `size` label, which is the coarse
form of the same judgment: small is 1–2, medium 3–5, large 8, and anything
wanting more than 8 is two stories. `size` keeps its mechanical job of feeding
`resolveMaxTurns`; points are for humans planning releases.

The estimate is explicitly a best guess, derived from what the story itself
states — criteria count, touchpoints, surfaces, extend-versus-new, named
unknowns — and it is proposed at the checkpoint with the per-story numbers and
the epic total. That placement is the point: slicing is machine-proposable,
sizing is human always, and a number the PM never saw is not a proposal.
Nothing gates on points, no dispatch reads them, and a number a human has
changed is theirs and is never revised by an agent.

Both are mirrored in `ad-hoc-story-creation` for hand-filed stories, where the
estimate is offered rather than assumed — a bare story has no sibling set to be
relative to, and the skill says so rather than implying precision.

Noticed while editing the same example and fixed: the `shaped` example still
carried a per-story `"specialist"` field, vocabulary retired 2026-08-08 when
the four type-specific definitions collapsed into one keyed by `surface`. It
now reads `"surfaces"`.

## The specialist sandbox gains Python and .NET, and restores are locked (2026-09-19)

Prompted by reviewing a merged story whose acceptance-criteria checklist had
been ticked eighteen minutes *after* the merge. The checklist itself worked —
it named the two criteria nobody had verified, in the words the story used —
but reading the run turned up a second thing underneath it.

**The image was Node-only, which made one of the specialist's own rules
unfollowable.** Its definition says "run the surface's existing tests, not only
your own," and this ledger's isolation decision says "unit tests run in this
same sandbox — mocked, no nested Docker needed." Neither held on a Python or
.NET surface, because neither interpreter was in the image. Observed on a
2026-09-18 run against a Python surface: the specialist wrote 22 new test
cases, could not execute one of them, and said so — "CI was the first
execution." The consequence is sharper than a missing convenience. On those
surfaces, "CI is the independent check on your own green" was simply false,
because there was no green for it to be independent of. The honesty of the
report is what made it visible; a less candid agent would have produced the
same gap silently.

So the image now carries `python3` with Poetry and the .NET SDK alongside
Node, with versions matched to the surfaces' own CI workflows and verified in
the built image as the runtime user. Two build args (`POETRY_VERSION`,
`DOTNET_CHANNEL`) let an engagement retarget versions without editing the
Dockerfile. Python is deliberately not among them: it comes from the base
image's Debian release, because an apt pin on top of that installs a second
interpreter and leaves `python3` resolving to the wrong one.

**Docker stays out, and that is not a gap this closed.** Fargate offers no
privileged mode and no socket mount, which is why integration and E2E
execution live in GitHub Actions. The two criteria that went unverified on the
run above needed a live container, and no toolchain in this sandbox would have
closed them — that is a CI check or a human at a terminal, and conflating the
two problems would have bought the wrong fix.

**Restores are locked to the committed manifest.** Weighed against the
alternative of withholding toolchains to limit what the specialist can pull,
and rejected on the evidence: the sandbox's egress is already `0.0.0.0/0` (a
known gap, since the endpoints it needs publish no stable IP ranges), and
`npm install` already uses that path with `NODE_ENV=development` set so
devDependencies resolve. Withholding Python and .NET would not have narrowed
that boundary by one address; it only kept two of four surfaces from running
their own tests. The boundary that bites is the forward proxy, which remains
where it was.

What locking does buy is the difference between *restoring declared
dependencies* and *choosing new ones*: `npm ci`, `poetry check --lock`, and
`dotnet restore --locked-mode` all read a committed file, so adding a package
becomes an edit to that file — visible in the diff, in front of the reviewer —
rather than something that happens inside a container nobody watched.

**The three ecosystems do not behave alike, and the .NET one is a trap.**
Verified in the built image, all six cells:

| | no lock file | lock present, drifted |
|---|---|---|
| `npm ci` | fails | fails |
| `poetry check --lock` | fails | fails |
| `dotnet restore --locked-mode` | silently passes | fails `NU1004` |

With no `packages.lock.json`, `--locked-mode` restores normally and reports
success. A solution carrying no lock file therefore gets a check that means
nothing, which is worse than no check because the next reader believes it.
The specialist's definition states this rather than hiding it behind the flag:
a missing lock file is a finding it reports, not a fallback it takes.

That the conventions layer already held this ground is worth recording. On the
same 2026-09-18 run the specialist volunteered, unprompted, that "adding a
Python package is an architect decision here" and that none was needed. The
rule lived in that surface's conventions spec and was honoured. Locking makes
the self-report unnecessary rather than load-bearing, which is the right
direction for a control that currently depends on an agent choosing to
mention it.

## The reviewer can send the specialist back around (2026-09-19)

**What prompted it.** Several weeks of running the pipeline. A developer
reviewing a story's pull request had two options for anything they wanted
changed: fix it themselves, or re-run the story from scratch. Neither uses
the thing already sitting there — an agent that has the story, the
conventions and the branch, and that just wrote the code being reviewed. The
ask was a third option: hand the feedback back and have it applied in the
existing PR.

**The trigger is GitHub's own "request changes" review.** One deliberate act
the reviewer already performs, carrying a summary comment plus any number of
inline comments anchored to a file and a line, and — unlike a stream of PR
comments — with a boundary: submitting the review is the moment the reviewer
is finished talking. It also clears the way a human expects, by the same
person approving or by a dismissal, neither of which an agent can perform.

Requesting changes does not block merging unless branch protection is
configured to require it. That was accepted rather than worked around:
whether to merge is the developer's call, and leaving it unblocked means a
reviewer can always change their mind mid-loop instead of deadlocking.

### Detection polls; it is not a webhook, and that was the interesting call

The instinct was a GitHub webhook listener, on the grounds that it would pay
for itself later. Three things argued against it for *this* feature.

The workflow is already awake. `dispatchStoryWorkflow` does not end when the
PR opens — it sits in `awaitPullRequestOutcome`, re-fetching that exact PR
every two minutes until it merges or closes. Reading the review list is one
more request on a call already going out, and two-minute latency against a
human review cycle is nothing.

A webhook's real cost is correlation, not the endpoint. GitHub knows a repo
and a PR number; the workflow is keyed to a story. Something would have to
map one to the other, and the workflow would have to be restructured to race
a signal against the activity it is blocked in.

And **GitHub does not automatically redeliver a failed webhook** — a delivery
that fails, including one where the server takes more than ten seconds, is
recorded and dropped. The listener is a single Fargate task whose deploys
stop the old one before starting the new one, and CLAUDE.md is explicit that
the resulting gap relies on the tracker's webhook retries. Linear retries;
GitHub does not. A review submitted during a deploy would vanish, which is
exactly the silent failure the development tier's "never silent" rule exists
to prevent.

A webhook earns itself the moment something *outside* a live workflow needs
reacting to: the epic→BRD PR, which no workflow watches, or CI after a story
merges. Not this.

### The trigger is an unactioned review, never the review state

A changes-requested decision persists on the PR until the reviewer clears it
themselves — the specialist cannot, by design. So keying on the state would
re-fire forever: round one finishes, the state is still CHANGES_REQUESTED,
the next poll dispatches round two. The workflow carries the id of the last
review it acted on and only a newer one counts. The watermark is the whole
mechanism, and it is the thing that would have been easy to get wrong.

Only the reviewer-of-record's reviews count. Otherwise any passer-by could
spend an ECS task rewriting someone else's story, and "one named human owns
this review" would quietly stop holding.

### Three rounds, twenty-five turns

Both numbers are the architect's. The cap is a diagnostic more than a cost
guard: every round needs a human to sit down and submit a review first, so
the loop cannot run away on its own. Reaching it is evidence the *story* was
mis-shaped rather than the code being wrong — the same reading the size band
takes of an over-band decomposition — so the exhaustion notice recommends
closing the PR and reshaping the story rather than grinding on.

The turn budget is deliberately unrelated to `resolveMaxTurns`'s tier/size
calculation for a build. It is a scope fence: feedback that will not fit
inside it was never a review comment, it was a story change. That only works
if the specialist sizes the work *before* starting, so the definition makes
that its first act — a round that runs out half-applied leaves the PR worse
than it found it.

### The specialist never ends anything

It may recommend closing the PR; it may not close one, merge one, resolve a
conversation, or move a checkbox — not even the close it is itself
recommending. These are all the same rule, already established for the tick
on 2026-09-17: the specialist does not perform acts that record a human's
decision. Its replies go in the thread each comment was left in, because the
reviewer is reading the PR, and an answer they never see is not an answer.

### A re-run is a fresh start

Closing a PR does not delete its branch, so the specialist's own
"close it, reshape the story, run it again" recommendation walked straight
into a re-dispatch silently building on top of abandoned work. Two changes
close that.

A PR closed without merging now moves the story back to To-Do. The workflow
had been returning without doing so, leaving a story In-Process with nothing
running and no PR being watched — the exact condition the 2026-08-07 rule
retreats a story for, unhandled on that one path.

And `createStoryBranch` refuses a dispatch onto a story branch that already
carries commits the epic branch does not have. The test is `ahead_by` from
the compare endpoint, not head equality: the epic branch moves forward as
sibling stories merge, so a story branch cut an hour ago legitimately points
at an older epic sha while carrying no work of its own, and comparing heads
would refuse a perfectly good branch. Nothing is deleted — an agent never
destroys commits — and the refusal names the branch deletion as the remedy so
the fix is one command. The check sits in the app rather than the specialist
because it is mechanical, and because failing there costs one API call
instead of a whole container.

### The reviewer mapping stopped being cosmetic

`REVIEWER_EMAIL_TO_GITHUB_LOGIN` was best-effort by design: a missing entry
meant a reviewer was not formally requested, which changes nothing about
whether a human reviews the PR. Keying revision rounds on that login made it
load-bearing — an unmapped mover means the developer requests changes and
nothing happens, with nothing anywhere saying why.

So the workflow announces it, once, when the PR opens: revision requests are
off for this story, here is who could not be matched, here is the table to
add them to, reviewing and merging are unaffected. The alternative considered
was falling back to accepting any write-access reviewer, which fires more
often but dissolves the reviewer-of-record property. Turning a silent gap
into a visible one was preferred to widening who counts.

Notifying the reviewer that a round finished is left to GitHub's own
subscription rather than a fresh review request, so the person can silence it
if they want to.

### What the app says, and what it deliberately does not

The app posts round started, round finished with the count remaining, rounds
exhausted, and round failed. None of them says what the specialist did —
that is the specialist's own reply, in its own words. Same split as the
tracker notifier, which posts "working on it" and never a summary.

Two smaller shapes worth recording. The exhaustion notice goes up the moment
the cap is spent rather than when a fourth review arrives: a developer who
submits one and hears nothing cannot tell a spent cap from a broken pipeline,
and by then it is too late to tell them. And the PR notices are edited in
place rather than deleted, which inverts the tracker's progress comment —
that one is removed once the agent posts its own. A PR conversation is a
review record people scroll back through when deciding to merge, so "round 2
finished, one remaining" is exactly what belongs there later; a comment that
vanishes leaves a hole where a round happened.

The workflow cannot tell a round that applied the feedback from one that ran
out of turns. `awaitSpecialistTask` returns on STOPPED whatever the exit code
was, and nothing reads the specialist's own outcome — the same limit that has
always applied to a first build, where the workflow infers what it needs by
asking whether a PR now exists. So the app's notices state only what the app
knows, and the mitigation for a misjudged budget lives in the definition
rather than in the worker. A stale comment claiming a `read-specialist-
outcome.ts` did this was corrected while here. That file was built with the
outcome labels and deleted along with them on 2026-08-07 ("Outcome labels
removed"); nothing has read the specialist's own outcome since.

### The story stays In-Process while a PR is open

Including after the cap is spent. The work is genuinely live and the board
should not say otherwise; the exhaustion notice lives on the PR, where the
person who needs it is already looking.

## The packages' own tests run on a pull request (2026-09-19)

**The observation.** A session changing `dispatch-worker` and
`specialist-runner` found no `node_modules` in either one. Those suites —
100 and 32 tests at the time — had never been run in that working copy.
CONTRIBUTING.md has always asked contributors to run typecheck and
`test:unit` for whatever they touched, and nothing checked whether they had.

That is the same shape as the rule this repository already learned the hard
way about private references: it "was violated within an hour of being
written down, which is why it is checked here rather than remembered." Tests
that run only when somebody remembers are not a gate. It is also the standard
this framework asks of target repos, where a story PR is CI plus a human
reviewer — the framework repository was not holding itself to it.

**A separate workflow, not another job on the existing gate.**
`private-references.yml` is dependency-free on purpose: its own comment says
it "needs no install step and cannot be broken by a lockfile change... which
is what makes the check unskippable." Four `npm ci` runs bolted onto it would
spend exactly the property worth keeping, so the suites got their own file.

`infrastructure` is deliberately outside it. Its typecheck needs generated
provider bindings, so it wants a synth step ahead of the compile; including it
would have meant either a second shape of job or a red gate on day one.
CONTRIBUTING.md now says plainly that this one is still the contributor's to
run, rather than leaving the omission to be discovered.

**One property to know before making it required.** The workflow is path
filtered, so a docs-only pull request skips it. A required check that a path
filter skips never reports at all and the pull request waits forever — so
making it required means either dropping the filter or adding a job that
reports a skip. Recorded in the workflow itself, where someone turning on
branch protection will be looking.

## The ledger stops keeping a to-do list (2026-09-24)

**The observation.** A documentation pass found four open-item lists in this
file — the "Open items" section and three "Open items added" lists under the
2026-09-02 entries — holding about 35 bullets between them. Most were already
resolved, or rested on premises that no longer existed: specialist types,
outcome labels, a developer dispatching from a local workspace. A reader could
not tell the live items from the dead ones without checking each against the
code. One item, "shaping overlap when epic N depends on N-1," argued from a
gate that had never been built. Five more decided-but-unbuilt rules sat inline,
outside any list. And four decisions that *were* built — the turn budget, the
shared SSM prefix, the desktop skills, the wider story band — had no entry at
all, because they landed as commits with no session writing them down.

**Rule.** This ledger records settled decisions only. A decision that needs a
build is entered when the build lands. A deferral is a settled decision too —
not to build yet — and is entered with the condition that would reopen it.
Publication, admin and verification chores are not recorded here.

**What it superseded.** The 2026-09-02 rule that sent every unbuilt build into
"Open items" as its own bullet. That rule was answering a real failure: two
deferrals recorded as the last sentence of an entry were invisible three weeks
later. The new rule answers the same failure differently. A deferral with a
reopen condition cannot be mistaken for built work, and a decision that is not
entered until it is built cannot be either. What the old rule added, a list
to maintain, was what decayed.

**What changed in this file.**

- Both "Open items" headings are marked closed. Every bullet under them is now
  resolved, settled, parked with its reopen condition, or withdrawn.
- Removed outright as chores rather than decisions: exhibit redaction depth,
  the designer's sign-off on the first article, and whether the repository's
  org home is final.
- **Dropped, never built: the dependency gate on an epic's Specification
  pass** (2026-08-04, "The dependency block gates any epic's Specification
  pass"). The architect's decision: the flow as it runs works. A human
  releases each epic into Evaluation when it is ready, and story dispatch is
  where dependencies are checked mechanically. The shaping-overlap item that
  assumed the gate is withdrawn with it.
- The five inline rules, settled the same day. Parked: the sandbox and
  workers' egress allowlist, the credential-injection proxy, sibling-repo
  reads, and the escalation container with its prior-Blocked guard. Dropped:
  the rule against the specialist writing test files or environment config
  during the integration/E2E stage, a stage it no longer runs.
- **Accepted: the sandbox shares the listener's credentials.** Found while
  settling the proxy — the 2026-08-11 prefix consolidation had quietly ended
  the sandbox-only separation.
- Backfilled, each in date order: "The specialist's turn budget comes from
  tier and size" (2026-08-10), "One SSM prefix for every stack" (2026-08-11),
  "Work that skips Intake enters by conversation" (2026-08-17), and
  "Decompose's story band widens to 3–15" (2026-08-20).
- The earliest sections carry a note under their headings where a later
  entry superseded them, instead of being edited; the history is the point of
  the file.
- Corrected: the 2026-09-19 entry said `read-specialist-outcome.ts` was never
  built. It was built, and deleted with the outcome labels on 2026-08-07.

## Intake's follow-up is a project comment again (2026-09-25)

**The observation.** Linear now sends a `Comment` webhook for comments on a
project. On 2026-07-16 it did not — only issue and document comments were
webhook-visible — so a PM's reply to Intake had to be posted as a Project
Update ("status update"), which the adapter mapped onto `comment_added`.
That workaround left a gap recorded in `webhook-listener/README.md`:
`intake-agent.md` reads the project's comment thread, and a status update is
not a comment, so Intake's follow-up could run without seeing the reply.

**Decision** (the architect). Replies to Intake are ordinary project
comments; nobody needs to post a status update. No code changes: the
adapter's comment branch already reads a comment's `projectId` and routes it
to the Intake lane, and `intake-agent.md` already reads the comment thread,
so the gap closes by itself. The webhook needs no Project updates
subscription. The adapter's `ProjectUpdate` branch still maps a status update
the same way; it is now redundant rather than wrong.

## The specialist loads `tracker-writing` (2026-09-25)

**Rule.** The specialist loads `tracker-writing` alongside `story-contract`
and `epic-writing`. This is the 2026-09-02 rule ("Every agent that writes to
the tracker loads `tracker-writing`") applied to the one tracker-writing agent
it did not yet cover.

**Observation.** A docs-only pass found `specialist.md` telling the specialist
to "See `tracker-writing.md`" for its report's References footer, while
`specialist-runner` never loaded that skill. The specialist was pointed at a
file it could not see. The 2026-09-02 wiring named Intake, Specification and
Decompose because they were the agents writing to the tracker then. The
specialist writes to the tracker too: its completion report is a comment on
the story, and a repair outside its story's scope is a comment on the story it
restores. The skill's own description already names completion reports. The
gap was never a decision; the specialist was wired to the app after the rule
was written and the list was not revisited.

**Decision** (the architect). Load the skill rather than drop the reference.
The skill limits itself to tracker text, so it leaves the specialist's code,
tests and PR body as they were. The reference in `specialist.md` now names the
loaded skill instead of a file path.

## Intake does not bounce on an unset epic-count band (2026-09-25)

**Rule.** The epic-count band's value lives in the
`business-requirements-writing` skill's "Scope band" section, and while that
section sets no number, epic count alone never sends Intake to `ask`. The
recorded-decision override stays written in `intake-agent.md`, ready for when a
number is set.

**Observation.** A docs-only pass found the two files pointing at each other.
`intake-agent.md` bounced a brief that "exceeds the scope band defined in the
brief skill"; the brief skill set no number and said the epic-count band was
Intake's to apply. The value was parked on 2026-09-24 with no number. Intake
was left holding a trigger it could not evaluate, and the way to evaluate it
anyway is to invent a number — the size question re-litigated without grounds
that activation 1 of the parity test showed to be a defect.

**Decision** (the architect). Keep the mechanism and state the gap plainly in
both files, rather than set a number from one data point or delete the trigger.
Sizing stays human: the slice map lists every slice, so the designer and the PM
see the size at the checkpoint. Setting a number is an edit to the variant
skill alone; the agent does not change.

## A project status update is no longer read as a reply (2026-09-25)

**Rule.** The Linear adapter does not map a `ProjectUpdate` ("status update")
post onto `comment_added`. A reply to Intake is a project comment, and only a
comment wakes Intake's follow-up.

**Observation.** The entry above ("Intake's follow-up is a project comment
again") left the adapter's `ProjectUpdate` branch in place as redundant. Read
again, it was not only redundant. It turned any new status update on a project
carrying `ready for intake` into a follow-up activation framed as "A human
replied in the comment thread", and a status update is usually a health post,
not a reply. Whether it fired depended only on whether the webhook's Project
updates subscription was left on, and nothing in the repository sets
subscriptions. Intake's prompt template also still told the model that
"a human's reply arrives as a status update".

**Decision** (the architect). Delete the branch and its tests, and keep one
test asserting a status update parses to nothing. Intake's template now
determines state from the comment thread. It still reads the status-update
history as context, because a project started before today may hold earlier
replies there.

## A paused turn is re-sent with its MCP tool arguments intact (2026-09-28)

**Rule.** The activation runner streams through the SDK's beta Messages
stream (`openActivationStream` in `webhook-listener/src/activation-runner.ts`),
never the non-beta one. Only the beta stream builds an `mcp_tool_use` block's
input from its streamed argument fragments, and a `pause_turn` resume re-sends
the paused turn exactly as the stream assembled it.

**Observation.** A week of listener logs (2026-09-21 to 2026-09-26) held a
steady run of tool calls rejected for missing arguments: `save_comment` without
a `body`, `save_issue` without a `title`, `save_project` without a `name`,
`get_issue` without an `id`, GitHub reads without an `owner`. They clustered at
the first content-block indices of a resumed response, up to eight in one
batch. The non-beta stream tracks arguments for `tool_use` and `server_tool_use`
only, so every `mcp_tool_use` in a paused turn came back with the empty input
it opened with, and any call the server had not yet run executed with no
arguments. Claude usually noticed and retried, which is why most of these never
surfaced; one Intake run after three pauses ended on an unrecovered
`save_comment` and posted a pipeline error. The 2026-07-17 and 2026-07-29
entries on corrupted calls at a pause boundary were this.

**Decision** (the architect). Switch the stream, and pin it with a test that
streams a paused `mcp_tool_use` through a fake response and asserts its
arguments survive `finalMessage()`. The retry tolerance in `findMcpError` stays
as a defence: with arguments intact it should rarely fire.

## Replies are placed with `parentId` (2026-09-28)

**Rule.** Decompose and Intake place a reply with `save_comment`'s `parentId`,
and a new top-level comment omits it.

**Observation.** Both definitions still named `replyToCommentId`, a field from
when the app posted Claude's comments for it. The tracker connector's
`save_comment` rejects it as an unrecognised key, and between 2026-09-22 and
2026-09-26 Decompose's first attempt at a threaded reply failed on it in every
run that made one, then succeeded on a retry without it.

**Decision** (the architect). Name the connector's own field. The worked
examples in `decompose-agent.md` still show the old whole-response object and
are a separate cleanup.

## Attachments reach Claude as documents, images and sandbox files (2026-10-07)

**Rule.** For Intake and Specification, the listener pre-loads the evidence
files into the request before the call (`webhook-listener/src/attachments/`),
and the agents never fetch an attachment through the tracker connector. A PDF
goes in as a document block, an image as an image block, text as text, and
anything else — or anything over the budget — into the code execution sandbox.
A manifest at the end of the attachments tells Claude where each file went.
Which files: the walker follows issue and document links from the project and
its documents (Intake) or the epic (Specification), plus the `design:asset`
issue, three hops deep and across projects. The budget is 250K tokens of
attachments, no text file over 100K, at most 20 images; the pre-flight ceiling
is 600K.

**Observation.** On 2026-10-06 an Intake run fetched a 16-page captioned
screens PDF through the connector's attachment tool. The tool returns a file
as base64 text; the request came to 1,623,952 tokens against a 1M window and
was refused before Claude read anything. The same PDF as a document block is
about 64K tokens, and a probe confirmed Claude reads its pages visually.
Designing the scope against two real projects ruled out "every issue in the
project": one runs a second business-requirements document in the same
project, where membership would pull in every delivered epic; the other keeps
its design evidence in a proof-of-concept issue in a different project. One
evidence chain needed three hops (brief → its evidence issue → a shared
evidence issue and a scope-authority issue). The probe
(`scripts/probe-attachment-preload.ts`) also settled what the documentation
doesn't: an upload URL needs the API key despite its signature; the token
counting endpoint refuses file sources, so the pre-flight counts an inline
copy; code execution and the MCP connector share a request; sandbox files land
at `$INPUT_DIR/<name>`. It also showed one PDF read three times uncached across
the server's tool passes (192K input tokens), which is why the request now
carries an automatic cache breakpoint at the tail beside the system prompt's
and the manifest's.

**Decision** (the architect). Fetching is the app's mechanical job; what the
files mean stays Claude's. Nothing is ever truncated: a file that doesn't fit
the prompt reaches Claude in the sandbox, and a file Claude can't use — not
loaded, or a deck whose visuals matter but arrived as extracted text — becomes
a question in the thread, never a gap reasoned past. Files go to the Files API
once with a one-day expiry and are reused by content hash, so a resume re-sends
ids rather than bytes and nothing ever has to be deleted. The code execution
tool is attached only when a file went to the sandbox, because preloaded
sandbox files are billed whether or not Claude runs anything. `maxInputTokens`
moves from 180K, sized for a 200K window, to 600K, since every lane runs a 1M
model. The pre-flight adds the per-file measurements to a count of the text
alone, rather than re-sending every file inline to a counting endpoint with its
own request size limit, and a file that endpoint refuses goes to the sandbox
instead of failing the run.

Downloads are capped at 50 MB per file and 150 MB per activation, and run one
at a time. The listener is one task with 1 GB of memory shared by every
concurrent activation, and an uncapped download of one large attachment could
take the process, and every run in it, down. A file over the cap is listed as
not loaded, with a note that a smaller export would load. The caps sit in
code, so the task stays its current size.

The specialist gets the same files the same way, on disk instead of in a
request: `specialist-runner` downloads the epic's evidence beside the surface
checkout before the run, with the same walk and caps, and writes a manifest
the assignment names. The Agent SDK would not have overflowed — it saves an
oversized tool result to a file and hands over the path — but what it saved
was still base64, and turning it back into a file was left to the specialist's
improvisation. On disk the Read tool shows PDFs and images natively, and there
is no token budget to manage, because a file costs nothing until it is
opened.

## Parallel stories on one surface must not change the same code (2026-10-21)

**The observation.** The question was whether a second developer on the same
surface would get an engagement's work done faster, and what that would do to
the design. The timestamps from the second engagement's first three epics
answered half of it before the design did. One developer already runs several
specialists on one surface at once: three services stories started within
forty seconds of each other one evening, and two libs stories in the same
minute the week before. Every mechanism the development tier has is already
per story — a branch off the epic branch, a pull request, a reviewer-of-record,
revision rounds, the `ahead_by` check — and none assumes one human per
surface. What a second developer adds is not specialist capacity. It adds human
review and merge throughput, which is the resource the framework says is
scarce.

The cost moves to collisions. Today, when two parallel pull requests on a
surface conflict, the person resolving it wrote both stories and reviewed both
diffs. With two developers, the second to merge resolves a conflict against a
story they never read, and merge conflict resolution is human-only by rule. The
same applies to repairs: two parallel specialists may each fix the same broken
thing on the epic branch, differently, and nothing tells either about the
other.

And Decompose did not shape for it. It orders stories by what each needs from
another, and slices by capability and surface. Nothing in it asked whether two
independent stories on one surface would write the same files. The places they
most often do — a migration and its model snapshot, dependency-injection or
route registration, a module's barrel file, a per-surface version file, a
lockfile — are exactly the places an API map never names.

**Rule.** Two stories on one surface with no dependency path between them must
not change the same behavior. Decompose works out what each story changes from
its touchpoints and anchors, reading a pattern-following anchor as a read, and
checks the shared files the map does not name. Two stories that change the
same component, endpoint, handler, model or migration are sequenced — a
Blocking dependencies entry carrying its reason after the title, `(sequenced:
...)` — or merged when both are small. Two stories that only add an entry to a
shared file are never sequenced: the conflict is mechanical, and each story's
scope boundary names the file and the sibling so the reviewer expects it. The
checkpoint and the summary comment state, per surface, which stories can run at
the same time and which edges exist only to avoid a collision.

**Why sequencing, and why not more of it.** A collision edge goes in the same
Blocking dependencies section as any other, so dispatch enforces it
mechanically and the board shows it, with no parser or label change — prose
after the identifier was always free. The reason in the entry is what lets a
developer tell it from a dependency on the blocker's output. The line between
the two cases is drawn where serializing stops paying: an edge for a shared
registration line would throw away real parallelism to avoid a thirty-second
merge. A false edge costs exactly the throughput the rule is for.

**What it does not cover, by decision.** Two developers each working a
different epic on the same surface. That moves collisions from story pull
requests onto two epic branches merging into one BRD branch, where they arrive
later, larger, and on the architect — who already answers every story thread's
questions and reviews every epic pull request. The architect's read: it
complicates the whole game and makes the architect an almost guaranteed
bottleneck. Not pursued; it reopens if an engagement's surfaces outgrow one
epic in flight at a time and the architect role is shared.

**Also noted, not acted on.** A second developer per surface brings the
upstream constraints forward. The designer works one area ahead and the
architect reviews every epic; neither scales with developer count. The second
engagement already showed a ten-day wait for design on its first area
transition.

## An epic's title carries its wave (2026-10-22)

**The observation.** A numbering convention had been used and never recorded.
The first engagement's September epics were titled `#2 Epic: …` through
`#5 Epic: …`, numbered by hand in the order they were meant to run. Nothing in
the repository asked for it, so the second engagement's epics carried no
numbers, and when the architect went looking for the rule it was not in this
file, either skill, or the history. Only the `Epic: ` / `Story: ` prefix from
2026-08-06 had been written down.

Reconstructing it surfaced two problems with a plain sequence number. The
order of work moves: since 2026-09-02 it is the designer's, confirmed at the
slice checkpoint and free to change at release time, and titles are bodies no
agent edits, so a reorder would leave a stale number or a human renumbering by
hand. And epics with no dependency between them have no order at all — the
architect's point: two things that can be built at the same time are not
sequential to one another, and a sequence number says they are.

**Rule.** An epic sliced by Intake is titled `Epic <wave>: <area>`. The wave is
the epic's depth in the dependency graph: no dependencies is wave 1, anything
else is one wave after the latest wave it depends on. Epics sharing a wave can
be built at the same time and carry a letter, `Epic 2a: `, `Epic 2b: `,
assigned in the proposed order of work and never reassigned; a wave of one has
no letter. Intake computes it from the graph it already builds and shows it in
the slice map. A standalone epic created outside Intake has no sibling graph
and keeps `Epic: ` with no number. Stories are unchanged.

**Why the graph and not the order.** It follows the line the framework already
draws between slicing and sizing. Dependencies are slicing — structural,
machine-proposable, and changed only by a re-slice that regenerates the epics
anyway. Order is sizing — human, and expected to move. A number taken from the
graph stays true through every reorder, so nobody renumbers; a number taken
from the order would be wrong the first time the designer swapped two areas.
The letters say only that two epics are different, never which goes first.

**Format.** `Epic 2a:` rather than `#2 Epic:`, the architect's choice: the word
comes first, so a truncated view still reads as an epic, and the tracker's
branch name reads `epic-2a-…`.

**One hazard, recorded rather than verified.** The tracker derives an issue's
branch name from its title, and dispatch finds an epic's branch by the name
the tracker reports. Retitling an epic after its branch is cut may change that
name and point dispatch at a branch that does not exist. Wave numbers make a
retitle rare — it takes a change to the graph — and `epic-writing` says to
check the branch name if one happens.

## A running build is rendered before the map is worked (2026-10-23)

**The observation.** On 2026-10-22 the main design asset in a
requirements session was a running prototype of a payment form and its list
view. The skill had no route for it. Step 4 places text as documents and
binaries as attachments. Its fallback, a URL, is for an attachment that
fails, and a link to a running build fails step 4's own reachability test:
no downstream activation can open a URL. Step 4b said to place a full
prototype "like any other artifact", which sent it back to step 4 with
nowhere to go.

The run rendered the build instead. The PM fenced it to one path and named
the few URLs outside it that belonged. Claude drove the build and captured
one image per state, 72 in all, with a manifest that keyed each image to the
capability map and marked what was visible but `out` and what was the
prototype's demo behavior. The set went onto one evidence issue. The marking
did real work. The build listed cancelled and timed-out terminal attempts as
sales where the document says nothing is charged, and its list offered an
action its detail view did not. Unmarked, either reads downstream as a
requirement.

Two things came out wrong. The set was derived from the map after its rows
were resolved, so every disagreement it found arrived after the decision it
bore on. And the evidence issue told downstream readers that Specification
would re-capture wherever the build had moved. On 2026-10-23 Intake repeated
that while slicing. No agent can drive a build.

**Rule.** When the evidence includes a running build, the session renders it
after the map is drafted and before the map is worked. The session fences
the build, captures every state inside the fence, and sorts every state
against the map: it supports a row, or no row covers it (a new `confirm` row
or a demo convention), or it contradicts a row. Then it names the rows no
state stands behind. A state is evidence for a `confirm` row, never its
resolution. The `out` and demo-convention marks are structural. The set is
placed as binary evidence, one evidence issue per area, with the build's URL
recorded as provenance. With no build, nothing changes, and a document with
no capture has no gap.

**Why before resolution.** The case against: capturing against a resolved
map is cheaper, because it skips states already decided `out`, and the room
can decide from the build directly. But a room looking at a build sees the
tour someone drives, not every state. A capture fitted to resolved rows can
only find what the rows already name. Sorting first is what turns an
uncovered state into a `confirm` row while it can still be decided. For the
same reason the capture is not taken from a checklist derived from the map,
which would also find only what the map names. The speed a checklist promised
comes from the fence and the definition of a state.

**Why per area.** The evidence pre-load sends every attachment on a linked
issue into each activation that reaches it, and the specialist runner
downloads the same files. One issue holding every capture puts all of it in
front of every epic. Split by area, an epic's evidence links only its own
area.

**What it does not do, by decision.** The set does not satisfy the design
gate. Specification still waits for the designer's asset for each area. The
set adds to that asset and changes no decision point for an agent or an
approver. Once the document is placed, no agent re-captures. An agent that
wants a state the set lacks asks, and a person adds it from their own
session. A session with no browser to drive the build has the designer or
PM supply the screens, and the rule applies unchanged. What counts as a
state, and the manifest's format, are marked variant.

**What slicing showed about paging, 2026-10-23.** Intake reported that the
evidence issue held 50 of the 72 captures, and that the 19 October review
transcript and the first four sets were missing. Every file was attached. The
tracker returns an issue's attachments 50 at a time, newest first, and the
connector's issue lookup returns only the first page. The 23 oldest uploads,
including the transcript, were on the second. Intake's count was an accurate
report of what it could see. Reading the pre-load walkers for the cause found
the same defect in the app: both asked for `attachments` without paging, so a
pre-load of that issue would have stopped at the same 50. The transcript was
also attached as a file, although step 4 already routes text to a project
document. As a document it could not have fallen off the page.

A Specification pass the same day showed that the pre-load was not running at
all. Its activation carried no manifest, although the pre-load writes one
even when it finds nothing, and the agent drew the epic's design rows from
the captures' titles and descriptions. So the walker defect explains what an
activation would have received, not what these ones did.

Two rules follow from that pass. An activation with no manifest has seen no
attached file, so Intake and Specification now say so and stop instead of
working from titles; the captures' titles and descriptions were detailed
enough that the map read as if its rows had been checked against the images.
And once the pre-load runs, a flat cap of 20 images per request would have
sent ten of that epic's thirty captures to the sandbox, where Claude opens a
file but never sees it: the same bend to a limit as a cap on attachments. The
API takes up to 100 images in a request on a 200K-context model, and above 20
image and document blocks every image must be at most 2000 px a side. The
budget now sends every image that fits that limit, up to the API's 100,
and stays at 20 only when too few do. A ceiling of 50 was tried first: the
Intake preview on the payments project then sent 22 of its 72 captures to the
sandbox, and because images are taken newest first, those were the oldest,
the core form. The captures are 1358
by 896.

**What the preview showed, 2026-10-23.** Running the pre-load for that epic
against the live tracker and API confirmed the paging (all 73 files on the
evidence issue, the oldest included) and the image rule (all 30 captures as
images, two 2880 by 1800 prototype images held back). It also found two
faults the unit tests could not. The request was refused: the API takes at
most 16 files added to the code execution sandbox in one request, and this
one had 24. Every sandbox file now goes into one tar archive, a single file
however many it holds, and the manifest says to extract it. And the walk
pulled in 139 items for one epic. It followed a dependency link into a
finished epic, then into that epic's stories and their merged pull requests,
reached its 40-lookup ceiling, and left 29 links unfollowed with only a log
line to show for it. The walk now skips closed issues, by the state's type
(completed or canceled) rather than its name, along with everything they
link to. Filtering on the `Epic` and `Story` title convention was considered
and rejected: titles are typed by people. A status filter alone would also
have dropped real evidence. The shared evidence issue holding the
stabilization analysis was closed, and the payments evidence issue had been
created closed, because evidence is not work. So an issue labelled
`evidence` or `design:asset` is followed whatever its state, and the skill
now labels each evidence issue it creates. Links left at the ceiling are
named in the manifest.

A cap of 50 attachments per evidence issue was considered and rejected. Nobody
knows how many states an area will have before it is captured, and the
document must not bend to the tracker's page size. Splitting by area narrows
what each epic loads; it is not a fix for this. What a cap would have avoided
falls to the readers. The walkers in both packages now follow every
connection they read, attachments, project documents, and the design-issue
lookup, until the tracker reports no further page. Intake and Specification
now take the pre-load manifest as the inventory of attachments, not the
connector's single page; without that line a complete manifest and a
50-item lookup would disagree and the same report would come back the other
way.

**Not set.** A size signal. One form with five payment types and a list view
came to 72 states and about an afternoon of driving. One engagement is one
data point, and a number waits for a second. Splitting by area gives a count
per area without extra work.

## A running service names its build (2026-10-23)

**The observation.** On 2026-10-23 a Specification pass ran with no attachment
manifest. The evidence pre-load, merged on 2026-10-07, writes one on every
pass, even when it finds nothing, so the listener answering the webhook was
not running that code. It had been that way for about two weeks. In that time
every Intake and Specification pass worked without the evidence files, and
the agent prompts, which ship in the same image, were as old as the code.
Nothing the pipeline wrote showed it. The ECR workflow builds and pushes an
image on every merge to `main`, but a push does not restart the service, and
no output named the code it came from. Part of a day went to reasoning about
code that was not running.

**Rule.** Every image carries the commit it was built from. The ECR workflows
pass the checked-out commit as a build argument, and each Dockerfile sets it
as `BUILD_COMMIT`. The listener logs it at startup, returns it from
`/version`, and ends every comment it posts on the tracker with it. The
dispatch worker logs it at startup, and the specialist runner logs it at the
start of each run. After a deploy, the check is `/version` against the commit
meant to ship.

**Why the comments carry it.** The tracker is where people watch the pipeline
work. A build line on the "working on it" comment and on every error comment
puts the running commit where the person who notices something odd is
already looking, without opening the logs. The progress comment is deleted
when a run ends cleanly, so the line is there while it matters.

**Not done.** Nothing checks the running commit against `main` on its own, and
the deploy itself is still a separate step. Both wait until a stale deploy
recurs with this line in place.

## Anyone with write access can send the specialist back (2026-10-26)

**The observation.** On 2026-10-26 an architect submitted a "request changes"
review on a story PR whose reviewer had been requested of the developer who
moved the story. The workflow was healthy and watching the PR, and the round
never started: the poll accepted only a review authored by the mover's mapped
login, and the architect was someone else. Nothing on the PR said so. The
developer was unreachable that day, so the only ways forward were a by-hand
specialist run or waiting. This is the silent failure "The reviewer mapping
stopped being cosmetic" (2026-09-19) set out to remove, arriving by a path that
entry did not cover: the mover was mapped, so the unmapped-mover notice never
fired.

**Rule.** A "request changes" review starts a revision round when its author
has write access to the repository (`admin` or `write` from the collaborator
permission endpoint, which folds `maintain` into `write` and `triage` into
`read`), whoever moved the story. The watermark is unchanged: only a review
newer than the last one acted on counts, and a refused review is remembered so
a persistent changes-requested state costs one permission read, not one per
poll. A failed permission read is asked again next poll; it is not a refusal.

**What this reverses.** The 2026-09-19 entry considered accepting any
write-access reviewer and turned it down because it "dissolves the
reviewer-of-record property." That property is kept where it matters: the mover
is still requested as reviewer, and still the person the review and merge are
addressed to. What it never needed to protect was the right to *start a round*.
The question the gate answers is whether the author is trusted to change code in
this repository, and the repository already records that. A named login was a
proxy for it, and the proxy was wrong the first time someone else reviewed.

**Why write access and not anyone.** A round spends an ECS task and puts the
review's text in front of the specialist. On a public repository, a login-free
rule would let any GitHub account do both. The permission check is one extra
read per new review and closes that.

**What follows.** `REVIEWER_EMAIL_TO_GITHUB_LOGIN` goes back to being cosmetic:
a missing entry costs the reviewer request and nothing else, and its notice on
the PR now says so. The GitHub token needs push access to read other users'
permissions, which the specialist's account already has. A running dispatch
picks the change up when its worker restarts onto the new image, because the
watch is an activity retried with its recorded input; no workflow history
changes shape.


## The framework assumes no cloud (2026-11-10)

**The observation.** On 2026-11-03 an issue asked for the container images to
be published somewhere public, because a private registry made adoption
harder. Answering it showed the problem was wider than the registry. The
framework repository carried one operator's deployment: the CDK Terrain stacks,
the script that derives a new deployment from an old one, and three workflows
that pushed images to that operator's private ECR with that repository's
secrets. The infrastructure stacks would only take an image from ECR, so a
public image would not have helped anyone deploy. And `dispatch-worker` could
only start a specialist through `ecs:RunTask`, so even the local stack had to
emulate ECS with LocalStack, which since its 2026-03 licensing change needs an
account and token just to run.

**Rule.** The framework assumes no cloud and ships no deployment. How and where
it runs is each operator's own repository, and no operator's gets special
treatment, including the one that maintains the framework. The deployment code
moved out with its history.

**The launcher seam.** The only cloud-specific code in the application was the
specialist launch, so that is where the seam went.
`dispatch-worker/src/launchers/specialist-launcher.ts` is the whole contract:
`launch` starts one container with the dispatch's environment and returns an
opaque handle, and `describe` says whether it has stopped. The framework ships
one implementation, a Docker launcher that talks to the Docker Engine API over
its socket. An operator elsewhere writes their own launcher and an entry file
calling `runWorker` (`src/run-worker.ts`), in an image built `FROM` the
published one. Every activity and the workflow stay as published.

**Why the activities kept their names and signatures.** `dispatchSpecialist`
still returns a string and `awaitSpecialistTask` still takes one, so no
workflow history changes shape and a dispatch already running is unaffected by
the change. The string was always opaque to the workflow; it is called a
handle now instead of a task ARN.

**Where the specialist's credentials come from.** A task definition used to
carry them. With Docker the worker is the one place they are configured:
`SPECIALIST_FORWARD_ENV` names which of its own variables every specialist also
gets, and a named variable that is unset stops the worker at startup instead
of failing every specialist at launch.

**Two choices in the Docker launcher.** Exited containers are kept, labelled
`itp.role=specialist`, because `docker logs` is the only record of a run that
never reached the tracker. A container removed by hand counts as stopped, or
the wait would poll it for the rest of its four-hour timeout.

**The cost.** Mounting the engine socket into the worker gives it
root-equivalent access to that host, and locally the worker runs as root so it
can open the socket. LocalStack needed the same mount, so nothing got worse on a
development machine; anywhere else it is a reason to supply a different
launcher.

**What replaced the ECR workflows.** One workflow,
`.github/workflows/publish-images.yml`, publishes all three images to the
GitHub Container Registry under this repository's own namespace, so a fork
publishes to its own without edits. A version tag publishes `1.2.3`, `1.2` and
`latest`; a push to `main` publishes `main` and `sha-<12 chars>` but never
`latest`, so `latest` always means a release. The three images always carry
the same tags, even when only one package changed: the worker hands the
specialist its environment, so a deployment that mixed versions could break
without anything saying why. They are built for amd64 and arm64, because the
first place most people run the pipeline is their own laptop.


## Skills hold procedure; engagements hold facts (2026-11-30)

**The observation.** On two engagements in October and November 2026, skills
used on one product collected that product's facts. A skill for closing an
epic, written for one product, accumulated real lessons over a month, each
with the incident behind it. They sat beside that product's addresses,
commands, test data and scripts, in one person's skill folder. The specialist,
the developers and other teams never saw the lessons, and the skill could not
be shared without rewriting it. A prompt for answering an API map as the
architect was about four fifths procedure any team could use and one fifth
facts about one system: which channels were retired, what could not be run in
production, where one job scheduler's tasks lived. The fifth made the whole
unusable elsewhere. In both cases the facts were true and useful. They were in
the wrong place.

**Rule.** A skill or agent definition in this repository says what has to be
accomplished and how to go about it, and nothing that is true of only one
system. The test for any sentence is: would this be true for another team's
stack? A named technology may appear as an example, marked as one, when the
sentence still holds with a different example in its place. The rule and what
it keeps out are in `CONTRIBUTING.md`, "Skills hold procedure; engagements hold
facts".

**Where the facts go.** Each kind of fact has a home, which is the home of the
role that owns the decision: the requirements document for what the product
must do, the design evidence and the design issue's description for how it
looks and behaves, and each surface's conventions file for how that surface is
built, run, tested or changed. A skill reads a fact from its home, asks when it
is not there, and offers to record the answer in that home. There is no
separate document for technical facts that span surfaces: a fact about several
surfaces is written into each one's conventions file. The specialist reads
conventions files and the design issue and never a person's desktop skill, so
a fact that matters to how code is written has to be where the specialist
looks.

**Why this is not "No Private References".** That rule keeps out anything that
identifies a real team, client or person. A sentence can identify nobody and
still be true of only one system. The two rules are stated separately for that
reason.

**Why it is not pattern-checked.** Whether a sentence is true of only one
system is a judgment, and a pattern check would be wrong too often.
`scripts/check-no-private-references.mjs` is unchanged, and the test is put to
each line by the reviewer.

**What it does not do.** It changes no existing skill or agent definition, and
it does not tell a team what to put in a private fork, though the same test is
a good one there.


## The specialist reports Testing and Risk in the pull request body (2026-11-30)

**The observation.** The specialist already said what it tested and what it
could not. It said it in prose, worded differently each time, in its report on
the tracker, while the reviewer was reading the pull request. On a services
story on 2026-11-18 the report said twice, in two different sentences, that
integration tests had been built and not run because the environment could not
run them. On a web story the next day a different sentence said the flow-test
suite had not been run. On 2026-11-06 the first full run of a flow suite on an
epic branch gave 7 failures out of 91: the tests had been written without a
running stack, each story's report had said so in its own words, and nothing on
any pull request did. Asked in November 2026, the developers on one engagement
said that at review they run the story's new tests and the existing ones they
judge relevant. So what the specialist could not run is what a reviewer most
needs to see, and it was the part hardest to find.

**Rule.** After the acceptance-criteria trace, the pull request body always has
two sections, under fixed headings, in this order.

- **Testing.** *Ran*: each level of test, its scope (the tests the story added,
  the surface's existing tests, or the full suite on the epic branch), and the
  result as counts. *Not run*: every test the specialist wrote or changed and
  did not execute, and every test level the conventions spec names that it
  could not run, each with the reason. "Nothing" when there is none.
- **Risk.** The specific things in its own diff a reviewer should look at
  first, each naming the file or symbol: shared code changed, something another
  surface depends on changed, stored data or its shape changed, existing
  behaviour changed, an existing test modified or deleted, code changed that no
  test it ran exercises. "Nothing identified" when none apply.

A revision round corrects both sections when its changes move them. The
completion report's Tests section carries the same facts as the Testing
section, so the two cannot disagree. It replaces a Tests section that asked
only for "what you wrote, and the result of running the surface's existing
tests".

**Why the pull request.** The definition already said it about revision rounds:
the reviewer is reading the pull request, and an answer they never see is not
an answer. The same holds for what was and was not tested.

**Why facts and not a rating.** A list of facts points a reviewer at the diff.
A rating does not, and it would be the specialist grading its own work. So
there is no risk level, no coverage figure, no score, and no section on how to
revert. The Risk section holds what the specialist can see and says so; a
reviewer who knows the whole system will still catch things it cannot.

**Why fixed headings.** A reviewer looks in the same place on every pull
request, and a skill can read the sections without interpreting prose.

**What did not change.** What the specialist is responsible for: it runs what
it ran before, and only where and how it says so moved. The criteria trace and
the rule that the specialist never ticks a box. The dispatch code, the runner
and every skill. Nothing gates on these sections; they are read by a person.


## The specialist reads how to restore from the conventions spec (2026-11-30)

**The observation.** On 2026-11-30 the test from "Skills hold procedure;
engagements hold facts" was applied for the first time, to
`agents/specialist.md` and `skills/conventions-writing/SKILL.md`, read in full.
Three sentences failed it. The specialist definition named `npm ci`,
`poetry check --lock` and `dotnet restore --locked-mode` as the commands to
run, which held only for the three package managers the sandbox carries: a
specialist on any other stack got a rule and no way to apply it. It also named
the trunk `main` in its branch-chain diagram and four rules, though no
application code depends on that name. And `conventions-writing` opened with a
test tool named as the thing a flow-test directory uses, without marking it as
an example.

**Rule.** The rule about lock files is unchanged: restore from the committed
lock file, never resolve fresh, and report a missing lock file. How a surface
restores now comes from its conventions spec, beside how its tests run. Where
the spec is silent, the specialist uses its package manager's locked or frozen
mode and reports the command it ran. The three commands stay as marked
examples. Because one locked mode passes silently with no lock file, the
specialist looks for the lock file itself rather than trusting a passing
restore; which command behaves which way is recorded in
`specialist-runner/README.md`, "Locked-mode restore", not in the definition.

The trunk is referred to by role, "the trunk", with `main` as its usual name,
in the specialist definition and in `docs/source/development-tier-dispatch.md`.
The opening of `conventions-writing` names its test tool as an example.

**What did not change.** `conventions-writing` asks the architect nothing new:
whether it should ask how a surface restores is a question for its additions
list. Its "Useful:" examples stay; they pass the test, though they lean toward
one stack. The other agent definitions and skills were not reviewed here.


## A story review leaves a record, and reviews current code (2026-11-30)

**The observation.** Across two engagements in October and November 2026, 266
story pull requests merged. 95 carry no review, approval or review comment of
any kind; on one epic, 19 stories merged in about a day with none. Where
revision rounds did run (75 pull requests, 89 rounds), only the submitted
comments survive: what `review-story-pr` proposed and the reviewer dropped,
and why, was gone when the session ended. So a careful review that found
nothing could not be told from one that did not happen, a lesson a reviewer
acted on once was not available the next time (one defect was found in review
on 2026-11-05 and fixed again, silently, on 2026-11-17), and there was nothing
to judge the skill itself against. Asked in November 2026, the developers on
one engagement said that at review they run the story's new tests and the
existing ones they judge relevant, and end-to-end tests when the skill
happens to suggest them; what was chosen was not recorded. Separately, sibling
stories kept merging into the epic branch while a story was in review, so a
story branch fell behind, was reviewed against stale code, and spent one of
its three rounds catching up.

**Rule: the review record.** At three moments the skill posts one comment on
the pull request: when a round is submitted (every finding, who raised it, the
reviewer's decision and reason, and any choice between fixes), when a round
comes back (each ask, the specialist's answer, and whether it was accepted),
and when the story is accepted (the commit, CI, how each criterion was
checked, the rounds used). Each starts with a marker line carrying its kind,
round and commit, and uses fixed outcome words: five for a finding (Sent,
Later round, Wrong, Intentional, Not worth a round) and three for an ask
(Accepted, Carried to next round, Dropped). The skill writes each record from
the conversation and posts it under an approval the reviewer already gives.
The marker, headings and outcome words are a contract with whatever reads the
records, and change only with it.

**Rule: what was run.** With its findings the skill reports two facts, and
both go in the record. What was run, by whom and with what result: it always
names the tests worth running, the reviewer decides, and what they chose not
to run is recorded with the reason; every result states its scope, who ran it
and the commit; every run the reviewer makes gets a screenshot with the counts
beside it as text. And whether any existing test was modified or deleted,
worked out from the diff, not taken from the specialist's report. Anything
less than every test passing needs the reviewer's reason before acceptance,
and is carried forward to the close of the epic.

**Rule: bring the branch up to date first.** Before the review, and again
before planning each later round, the skill checks how far the story branch is
behind its epic branch. If it is behind, it stops and proposes a merge of the
epic branch into the story branch. Merge, never rebase: a rebase would rewrite
the commits earlier reviews were anchored to, and the specialist verifies the
branch chain against real history. A push does not start a revision round, so
syncing costs nothing from the cap.

**Why on the pull request.** It is where a review is read. The specialist
definition already says to reply where you were asked, and a record in the
tracker would be one more place to look.

**What did not change.** The reviewer's work, except being asked for a reason
when one is missing. The skill still posts nothing without approval and never
submits a review, approves, merges or moves a status. No change to the
dispatch code, the specialist or the revision-round trigger. No code measures:
no coverage, duplication or other score. Nothing reads the records yet.

## An epic close leaves evidence, and what it taught (2026-11-30)

**The observation.** The framework had no skill for closing an epic;
`docs/source/engagement-readiness.md` described it as a human procedure, and
on two engagements in October and November 2026 each team improvised. The
check worked and its evidence was lost: on one engagement it ran with a skill
written for that one product, and of four epics closed there in November none
has the evidence of its check on the epic's thread; on the other, a close
mapped all 27 lines to named tests and ticked them, and that table existed
only in the session. One epic closed with a line of its coverage checklist
unticked and nothing saying why. Lessons were learned and not kept: on one
engagement four conventions files went from 185, 163, 74 and 95 lines to 187,
163, 74 and 95 across about 110 stories, while across both about 35 of 200
reviewer comments said existing code had been copied instead of reused, in
nearly every epic. The lessons that were kept sat in one person's
product-specific skill, beside addresses, commands and test data, where the
specialist, the developers and other teams never saw them. And the developers
on one engagement said that at story review they run the story's new tests and
the existing ones they judge relevant, not the full suite, so the close is the
first time everything runs together.

**Rule: `desktop-skills/epic-close` is the architect's.** It knows what is
being proven (the definition of done, the coverage checklist, recorded
decisions, and each story's review record, including every test accepted as
failing at story level), proves that what is running is the epic branch's
head, agrees a plan before testing, shows each line by observation or by a
named test that was read and seen to pass, runs the suites in full, and
reports by line: holds, fails, conflict, or another role's. It holds no
command, address, tool or product name; it reads how from the surface registry
and each surface's `CONVENTIONS.md`, asks where they are silent, and offers to
record the answer there.

**Rule: the evidence stands alone.** When the architect accepts the report,
it is posted on the epic as one comment starting
`<!-- epic-close:v1 kind=evidence commit=<sha> -->`: a row per line, each
full-suite run with its scope, who ran it and the commit, how each test
accepted as failing at story level was settled, and every existing test
modified or deleted during the epic. A coverage line is ticked only when the
architect names it; one left unticked has its reason in that comment. A check
that finds nothing still leaves the comment, because a clean close with no
record cannot be told from a close nobody checked.

**Rule: a lesson goes to the home of whoever owns the decision.** After the
evidence, the skill reads the review records, the specialist's reports,
stories added after decomposition, changes on the epic branch after its last
story merged, and the check itself, plus the lessons records on the project's
recent epics. It sorts each problem by cause before proposing anything: a
failure of tooling is not fixed by a rule for the specialist, and a rule that
exists and did not work is not fixed by writing it again. A few lessons, not
thirty, each with its surface, frequency, cause, home and proposed change. A
surface's lesson goes to its `CONVENTIONS.md` (one proposal per surface, no
cross-surface document); one about how the product behaves goes to the
project's design issue as a comment and binds nobody until the designer writes
it into the description; one that needs a check built becomes a story; one
true for any team becomes an issue on the framework. The architect's answers
are posted as a second comment, `<!-- epic-close:v1 kind=lessons -->`.

**Why one skill, not two.** The lessons step is part of the close because a
step that depends on someone remembering to run it is the thing this removes.
It never holds up the merge.

**What did not change.** The procedure in `engagement-readiness.md` section 6,
how an epic is merged, and who signs. Nothing is ticked, fixed, committed,
pushed, merged, posted or deleted without the architect saying so. No code
measures. No change to any agent definition, the application, or
`conventions-writing`. The markers and headings are a contract with whatever
reads them, and change only with it.

## Answering an API map has a fixed meaning for "ready" (2026-11-30)

**The observation.** When the Specification agent posts an API map, the
architect and the designer each have rows to answer, and the framework gave
them no skill for it: `api-map-writing` says the rows are walked one at a time
with a candidate answer for each, and stops there. Each person wrote their own
prompt. In two architect sessions on one engagement, on 20 November and 20 to
24 November 2026, about half the rows were settled from code without the
architect being asked, and the open rows were put as plain questions with
options and a recommendation the architect could answer in a few words. That
worked. What did not: the architect had to keep asking whether the work was
complete, and each time it was not. Verification after "everything verified by
fact or code, no assumptions" overturned four things already stated as fact;
asking again produced six more; in the second session the question was asked
three times. An independent review, by reviewers given the reply and the code
but not the working notes, found six decisions the reply had not covered, one
of which would have left a deleted customer's payment still being charged. It
ran only because the architect asked why things kept being found. Asked why,
the session said it had checked in pieces and never as a whole. Four rows were
repeated from the map without tracing the code. One question was decided four
times in an hour as the architect's limits arrived after the options had been
laid out. The size of the change, six definition-of-done lines reworded, one
removed and four services changed against an expectation of "quite easy", was
stated only after the architect said they were not comfortable. And the
architect does not read the finished reply; they approve on the session's word
that it is ready, and that word had no fixed meaning.

**Rule: `desktop-skills/architect-answers` and `designer-answers`.** One for
each role, with the same outline. Each keeps what worked: settle from the
evidence what the evidence settles, and bring the rest one at a time as plain
questions with options and a recommendation. Each adds what the sessions
showed was missing. The architect's asks two things before proposing any
option (how big the architect expects the epic to be, and what they do not
want touched), says what the epic is before the first row, puts each open row
in a fixed short shape in plain words with the row number only in brackets,
and after every decision says what it changes elsewhere, or "nothing else
changes". The designer's checks every row in the design evidence itself,
treats an inferred row as always the designer's to confirm, and proposes
wording the evidence does not give, labelled as proposed.

**Rule: every claim is tracked by how it is known.** Read, run, said, from the
map, or inferred for the architect; seen, said, from the map, or proposed for
the designer. A row is settled without the person only on read or run (seen,
for the designer), because nobody else looks at those rows.

**Rule: "ready" is a gate with conditions.** The skill states readiness
unprompted, or says what is open, and may say a reply is ready only when every
claim is read, run or said, every decision is in the person's words, everything
found has been put to them, and an independent review has run with each
finding fixed or decided. The review is split across a few reviewers who have
not seen the notes, because one reviewer on a whole reply stalled twice and
three smaller ones finished. Where the session cannot start reviewers, the
skill says the reply was not independently reviewed, each time it would
otherwise say ready. The architect approves on a short statement that sets
what they expected beside what the reply changes.

**Why constraints before options, and consequences at the decision.** Options
built without the architect's limits were rebuilt each time a limit arrived,
and consequences found at the end arrived as a batch that reopened decisions
already made.

**What did not change.** The limit between the roles: neither skill answers
the other's rows or contradicts the other's approved answer, and neither has a
path for one role answering for the other. Nothing is posted, edited or
recorded without the person's approval. A standing rule about a surface goes to
its `CONVENTIONS.md` when the architect accepts the offer; `conventions-writing`
is unchanged. No change to the Specification agent, `api-map-writing`, or the
application.

## The review skill is graded against past review records (2026-11-30)

**The observation.** `review-story-pr` is changed by editing its words, and
there was no way to tell whether an edit made its reviews better or worse; the
only test was the next real story, on a team relying on it. Across 266 merged
story pull requests on two engagements in October and November 2026,
reviewers sent back 89 rounds and left about 200 inline comments, and none of
it could check the skill, because nothing recorded which of its findings the
reviewer kept and which they rejected. The skill's text was revised several
times in November 2026, each revision reasoned from conversation and none
tested against a past review. About 35 of those 200 comments were the same
finding, that existing code had been copied instead of reused, and whether a
given wording of the skill catches it reliably is exactly what nobody could
answer. The review record (above) now says, for each finding, who raised it
and what the reviewer decided.

**Rule: `desktop-skills/review-eval` is for whoever maintains a deployment.**
It is run after `review-story-pr` changes and before the change is rolled out.
One run grades one version, against a list of past pull requests with a
round 1 record. Sent and Later round are findings the skill should raise;
Wrong and Intentional are findings it should stay quiet on; Not worth a round
is not scored. Both halves are needed, because a skill that raises everything
would find every sent finding and be useless.

**Rule: the replay must not see the answers.** A finished pull request holds
the review, the replies and the fixes. So each replay is given only the story
as it stood when round 1 was submitted, the pull request body with every box
unticked, and the diff and conventions at the record's commit, and runs in a
fresh subagent that is not told the pull request and cannot read it. Where the
session cannot start such a subagent, the skill stops: a replay in the same
conversation would see the record.

**Rule: three replays per case.** One review run does not repeat exactly, so
without repeats a difference between two reports could be noise. A finding is
Found, Unsteady or Missed by how many of the three raised it; Unsteady findings
usually mark an instruction the skill states vaguely. Findings the record does
not hold are listed and not scored, because the record cannot say whether they
are noise or something nobody saw.

**Rule: one report, in a fixed shape, with no pass mark.** A run before a
change and a run after it are read side by side, and compared only when they
used the same cases. Whether to roll the change out is the maintainer's
decision.

**Why a skill and not a script.** Deciding that two differently worded findings
are the same finding is a reading task.

**What did not change.** The framework ships no cases: a case is a link to a
team's pull request, and the case list and reports stay with the maintainer,
outside this repository. Round 1 only, since later rounds depend on what the
specialist did in between. Read only. No change to `review-story-pr`, any
agent definition or the application.

## Conventions files record how far they are reconciled with the skill (2026-11-30)

**The observation.** `conventions-writing` improves over time, and a
conventions file written before an improvement never receives it: nothing
compared the two. On one engagement in October and November 2026, four
conventions files went from 185, 163, 74 and 95 lines to 187, 163, 74 and 95
across about 110 stories. The skill's own "Keeping it current" loop relies on
someone noticing the same assumption twice in specialists' reports; nobody was
assigned to notice, and nobody did. And other parts of the framework now read
facts from conventions files (how a surface is run and checked at an epic's
close, how willing the architect is to change it), each useless on a file
written before the skill asked for it.

**Rule: the skill keeps a dated list of its own additions.** A last section,
`## Additions`, with one entry under `### Entries` each time the skill gains
something a conventions file should now answer. It starts empty, so no
existing file is behind on the day it ships. Rewording that asks nothing new
is not an addition, and a past entry is never edited or removed, because
footers in teams' repositories refer to it by date.

**Rule: every conventions file says how far it is reconciled.** The skill ends
every file it writes with a `## Reconciled with conventions-writing` footer:
`Through`, the date of the newest addition the file has been taken through,
and `Declined`, each addition the architect chose not to answer, with the
reason. A decline with no reason is not recorded. An addition is outstanding
when it is dated after `Through` and not declined; a file with no footer is
reconciled through nothing. Run on an existing file, the skill asks about the
outstanding additions and only those, then updates the footer.

**Rule: Specification warns and Decompose blocks.** Specification, reading each
surface the epic touches, says once in the epic's thread which additions are
outstanding and that decomposition will wait, and carries on with no label and
nothing held. Decompose treats an outstanding addition on a surface it will
assign stories to as a readiness gap, as it already does a missing
conventions spec: it names the surface and the additions, says running the
skill clears it, and waits, re-reading the footer rather than taking the
thread's word that it is done. A surface the epic does not need is never
checked.

**Why a block, not a suggestion.** The value of an addition is in the files
that predate it. If catching up is optional, those are the files that never
catch up. Decomposition is the place, because it is the architect's own gate,
the last before work is cut into stories, and already blocks on a missing
spec for the same reason; Specification's notice gives the architect the
length of the specification to act, so the block is rarely the first they hear
of it. Declining is always allowed, with a reason: the block is on leaving an
addition unanswered, not on disagreeing with it.

**Why the whole skill is attached.** Both lanes load `conventions-writing` in
full, rather than the list living in a file of its own beside it. One file to
maintain, and the list stays with the questions it describes. Each agent
definition says it loads the skill for the list only, and that the interview
is the architect's and never the agent's.

**What did not change.** Agents never write a conventions file or its footer;
the architect does, through the skill. The check compares dates and a list and
does not judge content. Dispatch, the specialist and every developer-facing
skill ignore the footer, and a story already decomposed is never held by it.
No new label or status.

## A review record keeps what no round carried, and an accepted departure changes the story (2026-12-07)

**The observation.** `review-story-pr` was run with its review records and the
specialist's Testing and Risk sections on a real story for the first time on
1 December 2026. The story was accepted with no rounds, and the run showed
where the skill left the session to invent. A duplication finding the reviewer
chose not to send had no place in the accepted record and went under a heading
the skill does not define. The marker's `round` on that record was written as
`0` with nothing saying it should be. CI's check was green, and only its log
showed one test that passed on a retry; it had also run three of the four
things the specialist reported as not run. The specialist's **Questions and
assumptions** held a candidate addition to a conventions file, and the skill
never asked for them to be read. And posting the record failed where GitHub's
GraphQL API was blocked, because `gh pr comment` and `gh pr view` use it.

On one engagement's epic closed in December 2026, 3 of 11 stories had a
departure accepted at review — a broader rule for refused HTTP methods, one
more fenced field, a page judged on its intent rather than its letter. Each
was recorded correctly, and each story still said the old thing, so the
epic-close check had to find the review record before it could tell whether
the system or the story was wrong.

**Rule: the accepted record ends with Not sent.** Every finding no round
carried, one line each, with its kind, its outcome (Wrong, Intentional or Not
worth a round) and the reviewer's reason. Departures accepted as is go there
too. On a story accepted with no rounds it is the only place those findings
survive, and the records are counted at epic close only if they share
headings. `round` on the accepted record is the number of rounds used, `0`
when there were none.

**Rule: CI is a source of a run, read from its log.** Counts come from the
job's log, not its status; a test that passed only on a retry is named, with
whether the story added it; and what CI ran is compared with the specialist's
Not run list.

**Rule: the specialist's questions reach the reviewer.** Each is brought with
the findings. One about what a conventions file should say is the architect's,
and the skill says so and never edits the file.

**Rule: an accepted departure changes the story's text.** In step 3 the skill
drafts the new wording of any requirement, criterion or fringe case the
departure no longer matches. The final acceptance question covers it with the
ticks and the record; with that OK, only those lines change, each followed by a line that
quotes what it said before and points to the accepted record, and the story
is diffed before and after. Keeping the old wording is what lets `review-eval`
put the story back as the reviewer first saw it.
The accepted record says, for each departure, whether the story changed and
quotes the new line. A departure a later story will undo is left out, with the
reason in the record. The specialist still never edits a story: its text is
the human's, and the change is approved with the acceptance, as the ticks are.

**Rule: the skill's GitHub commands use the REST API.** Every `gh pr`
subcommand in its reference went through GraphQL, so the whole reference moved
to `gh api` REST calls, each run against a real pull request first. Listing
and resolving review threads stay on GraphQL, which has no REST equivalent for
resolution; where it is blocked the skill says so and the user resolves them
on GitHub.

**Rule: `review-eval` follows both.** It reads an accepted-only case's Not
sent list as its findings rows, and restores any line changed at acceptance
before a replay.

**What did not change.** The record headings, the outcome words, the round
tables, the order of the steps, the specialist, and the pipeline. Records
already posted keep their headings.

## A screen story's test doubles belong to the story it depends on (2026-12-07)

**The observation.** On one engagement's epic in December 2026, a client-layer
story wrote its test doubles from the service's contracts. Two screen stories
built in parallel after it needed scenarios it did not have: ids that had to
pair across two clients, and a mocked search that matched the way the service
does. Each altered the mocked answers in its own specs to get by, which that
surface's conventions forbid. The reviewer accepted both rather than spend a
round and filed a story after decomposition to add the scenarios and remove
the stand-ins. Four stories touched the doubles, and nothing in the
decomposition had given them an owner.

**Rule: the doubles a screen needs are part of its "Backed by" dependency.**
Decompose names each scenario in the screen story's requirements and puts it
in the scope of the client-layer story the screen story already depends on,
looking hardest for cross-client cases and doubles that must behave as the
service does. The checkpoint names these scenarios beside the collision
edges, so the human sees them before anything is built.

**Rule: the screen story's scope boundary forbids the stand-in.** It neither
adds nor alters a double's answers in its own specs, and reports a missing
scenario as a gap in the client-layer story. The rule is written into the
story because the specialist reads the story, not Decompose's definition; a
rule only in the definition would not reach the one place it applies.

**What did not change.** Whether a surface tests against doubles, and where
they live, is still its conventions spec's answer. No new story type, label
or status.

## A row that points to a source is not resolved until the source is read (2026-12-07)

**The observation.** On one engagement's epic in December 2026, an API map row
deferred a file's location and format to an external specification's
reference repository. The row counted as resolved and a story was written
from it. The specialist was the first to open the repository, and it
disagreed with the story on four points: where the file lives, whether a
second discovery file was needed, how one criterion could be tested, and two
required values the story never named. The story was reported blocked twice
on the same questions; the answers came about 45 hours after the first
report, and the story then moved to a different surface.

**Rule: a pointer is not an answer, at each of the three places that could
catch it.** In `architect-answers`, a pointer in the architect's own words is
a debt like **from the map** or **inferred**: the skill reads the source,
brings back what it says in the row's terms, and the row settles on the
architect confirming that, as **read**. The Specification agent, which is what
applies `spec:resolved`, keeps such a row at `confirm` and puts the source's
content back to the architect, read by itself where it can be or asked for
where it cannot; the row resolves on the architect's answer, never on the
pointer and never on the agent's reading alone. Decompose treats a row that
defers to a source with nothing recorded from it as unresolved and sends it
back, rather than writing a story that tells the specialist to find the
answer.

**Why not the specialist.** The cost lands on the story, but the cause is the
row being marked resolved before anyone knew what it said. A rule for the
specialist would move the same stop somewhere else.

## The answer skills edit first and comment last (2026-12-07)

**The observation.** On one engagement's epic on 5 December 2026, the
architect's round-two reply was posted, and only then were its follow-up
edits listed: the epic body's scope and definition of done, and one line on a
sibling epic. The reply had already woken the Specification agent, which
started from the old body; its run never saw the edits, and they could not be
made safely until it finished. Both answer skills' `## Posting` sections put
the comment first and the re-read and any edits after it.

**Rule: the thread comment is always the last action.** Every direct edit the
reply implies — the epic body, sibling epics or stories, documents — is
listed beside the reply, approved with it, applied and re-read, and only then
is the comment posted. The map document is the one exception, because it is
the Specification agent's to regenerate. After posting, the skill re-reads
and reports and edits nothing; a later change is its own round, ending with
its own comment.

**A premise corrected.** The issue that raised this said the agent patches the
epic body and that a concurrent edit would make its patch fail. It does not:
the Specification agent never edits an epic body. The cost is the stale read,
not a write conflict, and it is why every epic-body change the reply implies
is the skill's to make directly rather than the reply's to ask for.

**Checked and left alone.** `review-story-pr` posts on pull requests, where no
comment starts anything; a revision round starts only on a Request changes
review, which the user submits. `epic-close` posts on an epic that carries no
awaiting label, and no lane wakes on such a comment.

## The architect is no longer asked about size and limits up front (2026-12-08)

**The observation.** `architect-answers` opened every session by asking the
architect how big they expected the epic to be and what they did not want
touched (2026-11-30, "Answering an API map has a fixed meaning for 'ready'").
In use, the architect found the two questions not useful in practice.

**Rule: the skill starts with what the epic is, then settles rows.** The step
asking the two questions is gone, and with it the instruction to build every
option inside the answers and the approval statement's line setting what the
architect expected beside what the reply changes.

**What this gives up.** The questions answered two observations from the
2026-11-30 run: a limit that arrived after the options were laid out, so one
question was decided four times, and a reply's size stated only once the
architect was uncomfortable. Nothing in the skill now asks for either up
front. What remains is the fixed row shape, with each option's cost, and the
approval statement's list of what changes on each surface and which lines of
the epic it rewrites.

## The deployment provides the specialist's tools; the framework does not know them (2026-12-08)

**The observation.** On one engagement's epic of 11 stories, closed in
December 2026, the repository's `engines` asked for Node 24 and its dev
container was built on a Node 24 image with Terraform installed. The
specialist image has Node 22 and no Terraform. Every specialist report on the
epic said Terraform was missing, and each skipped the infrastructure suites;
root lint later showed 50 infrastructure errors, and one story merged with
infrastructure tests failing that its specialist could not run. Six review
records say the specialist ran Node 22, so the only Node 24 runs were CI's.
One specialist installed Terraform itself partway through a run and could not
check the binary's signature. Another engagement's repositories target
`net8.0` throughout; the image's .NET 10 SDK builds them, but nothing built
will start without the 8.0 runtime, so none of their unit tests could run
either.

**Rule: each deployment builds its own specialist image `FROM` the published
one, holding every tool its surfaces need.** It is the pattern an operator's
`dispatch-worker` image already follows. Nothing in the framework, the surface
registry or the tracker names an image, so the tracker never chooses what a
dispatch runs. `specialist-runner/README.md`, "Extending the image", gives an
example and what an extension must keep.

**Rule: the specialist never installs a toolchain or a tool during a run.**
That includes a build tool fetching one for itself, as Gradle does for a
missing JDK and Go does for a newer `go` line. What is missing goes under Not
run with the reason, and a result on a different version says which. What the
lock file pins, such as a test framework's browser or a wrapper's build tool,
is a dependency and is restored as before.

**What was built and taken out: a toolchain check in the runner.** It read
what the repository declares (`engines`, `.nvmrc`, `requires-python`, project
files' target frameworks, `pom.xml`, `go.mod`, dev container features) and
named each gap in the assignment before the session started. It was removed
before it shipped, for two reasons. It put knowledge of every stack's
declaration files into the framework, which is meant to be generic about how
to build. And it was wrong in the case that mattered: it read `net8.0` as
"any SDK from 8 on" and would have passed the second engagement's sandbox,
whose tests could not start. Once each deployment's image carries what its
surfaces need, the check had little left to catch. A gap the image still has
is found when a command fails, and reported under Not run.

**What was weighed and set aside: a sandbox per surface.** A `sandbox:` key on
each surface record, passed through the launcher, would let each surface run
in its own image. That keeps a surface's tools to itself and each image
smaller. But tools sitting together in one image give the specialist no extra
reach, because its reach comes from its credentials and the repository it
clones. The cost would be spread across the framework: a registry key for
agents to write, a Decompose rule that a story's surfaces share a sandbox, a
new way for dispatch to refuse a story, and a launcher field every operator's
launcher must handle. Variation already exists where it matters, because each
deployment chooses its own image. It is worth revisiting only if two surfaces
in one deployment need tool versions that cannot coexist in one image.

## A running stack is the deployment's to provide, like any other tool (2026-12-10)

**Observation.** On an epic closed in December 2026, 14 of its 15 stories had
integration or browser flow tests that needed a running stack. The specialist
wrote them and never ran them, and each report said Docker was not available.
On a services surface, six stories' tests drove a full `docker compose` stack.
The reviewer ran them by hand and found concurrent writes lost, ids changing
between reads, a count query going from under a second to sixteen, and stored
values erased by unrelated updates. Each cost a revision round. On a web
surface and its flow project, eight stories never ran their browser tests, and
the end-to-end story reported twelve written and none executed.

**What the framework had said.** The runner image, its README and this ledger
("Integration and E2E run in GitHub Actions, not a new AWS service", 2026-08-04)
said Docker was absent and not coming. The reason was that the specialist could
not assume its launcher grants privileged mode, so running-stack suites would
run in GitHub Actions on the epic's PR into the BRD branch. That reasoning came
from the first deployment's platform, Fargate, and stayed in the framework
after the framework stopped assuming any cloud. The epic-PR automation was
parked on 2026-09-02, so in practice nothing ran these suites before review.

**Rule: whether the specialist can stand up a running stack is the
deployment's to provide, the same as every other tool.** This follows the
2026-12-08 entry: the framework does not know what a surface's tests need, and
a Docker engine is one more thing a deployment's image and launcher supply.
The published image still carries no engine and no `docker` client, because not
every launcher can give a container an engine to reach.
`specialist-runner/README.md`, "Extending the image", says what a deployment
adds. The specialist needed no change: it runs what the sandbox can and lists
the rest under Not run with the reason. In a deployment without an engine,
those suites are still first run by the reviewer.

**What was weighed and set aside: a CI job on each story's PR.** It would run
the suites the specialist could not, before review. But the specialist has
finished by the time it runs and never sees its result, so a red run still
costs a revision round, which is the cost observed. A team can already add such
a job to the CI that runs on story PRs, with no framework change.

The epic-level procedure stands as it was: the architect stands the epic up,
runs the suites, and three people sign off. The GitHub Actions automation on
the epic's PR stays parked.

## Framework terms name a role, not a tracker's object: engagement, requirements document, grouping (2026-12-10)

**Observation.** A designer moved an engagement's work from one tracker project
per requirements document into a single project, grouping each document's
epics and stories with the tracker's milestones. Working out what the framework
would need for that, the discussion kept using the tracker's own objects as
framework concepts. The framework's documentation already says "issue tracker"
rather than a product name, but its agents and skills say "project" about a
hundred times, and the word names a different scope in each tracker. A Linear
project is one body of work. A Jira project is a whole team's space, closer to
a Linear team. A GitHub Project is a board that can span repositories.
"Milestone" differs the same way: inside a project in Linear, inside one
repository in GitHub, and a fix version in Jira. With support for other
trackers an open goal, a term borrowed from one tracker misleads the teams on
the others.

**Rule: framework text names a thing by the role it plays.** Three terms are
added for the roles that had only tracker names:

- **Engagement:** the container for all of one client's work. It holds what is
  shared across that client's requirements documents, such as the surface
  registry and the designer's standing rules.
- **Requirements document:** the unit the Intake agent slices into epics. It
  needs its own text, something that triggers Intake, a status and a thread for
  the slice checkpoint.
- **Grouping:** how the epics and stories that came from one requirements
  document are collected on the board. A grouping holds work; it carries no
  document, trigger, status or thread of its own.

Epic, story, status, label, thread and document keep their framework meanings.
Where a tracker lacks one of them, supplying it is that tracker's adapter's
job, not a change to the framework's vocabulary.

A tracker's own object names appear only where the framework talks to that
tracker: the names of its tools, and the adapters in `webhook-listener` and
`dispatch-worker`.

**Scope.** Text added or rewritten from this date uses the role terms. Existing
uses of "project" are not renamed by this decision; they change when the text
around them does.

## The intake request: one engagement, many requirements documents, one epic at a time (2026-12-10)

**Observation.** On one engagement the designer, who is also its PM, kept a
single tracker container for the client's work instead of one per requirements
document, and collected each document's epics and stories in a grouping. To
bring in a new document she reset the engagement by hand: back to Backlog, the
Intake Agent's labels cleared, the document added, a comment describing the
new work, then `ready for intake`. The thread showed the same reset used far
more often for something else. Since late October, about fourteen of twenty
Intake runs began with her request for one specific epic, cut from a document
already placed: rows named, each in-scope item tagged happy path or edge case
with her dated decisions, out of scope sorted into later with a named home,
covered by work already done, and not built on purpose. Intake proposed exactly
that slice. A nineteen-slice map proposed in October was never answered. The
writing skill always created a new container, Intake read "the" requirements
document, and nothing placed work in a grouping. The practice worked because
her comments were carefully prepared.

**Rule: the reset is how work enters intake, and every run starts from an
intake request.** The request is a top-level comment on the engagement, written
in full by the writing skill before the PM applies `ready for intake`. The
label is the approval; until then the request is the PM's to edit, and a change
afterwards is a new reply. Its form lives in `business-requirements-writing`,
which Intake already loads as its input contract. It has two kinds. A new
requirements document names its evidence, the engagement's other documents as
context only, and where they meet. An epic request names the rows, in-scope
items tagged happy path, likely error or edge case with their decisions,
out of scope in the three groups, dependencies and questions, and asks for one
slice. Only one request is open on an engagement at a time: the skill refuses
to reset while `ready for intake` or `intake:awaiting-approval` is on it.

**Rule: the writing skill does both jobs.** It already knows how a document was
written and what was decided, and an epic request assumes that history and asks
only for the specifics of one cut. At placement it asks whether the document
joins a new engagement or an existing one. For an existing one it adds the
document beside the others, reuses the engagement's design issue and surface
registry, and resets.

**Rule: Intake reads the request first and treats everything else as
context.** It never re-slices an earlier document or touches an existing epic.
For an epic request it proposes the one slice, and instead of whole-document
coverage checks three things a person cannot easily see from inside one
request: a row an existing epic already covers, a conflict with the document,
the thread or the standing rules, and the epic contract. No request, or one
whose kind it cannot tell, is a question, never an inference from which
document looks unsliced.

**Rule: agents use groupings and never create them.** Intake places each epic
in the grouping the request names, and Decompose places each story in its
epic's grouping. The writing skill creates a grouping only on the PM's word,
because in some trackers a grouping carries release planning that belongs to
the team.

**What was weighed and set aside.** A grouping as the requirements document's
home: no tracker lets a grouping hold a document, a status or a thread, so it
can carry none of what Intake needs. A separate skill for epic requests: it
would have shared little with the writing skill but the reset, and split the
document's history from the requests made against it. Having the writing skill
confirm the engagement's surfaces at placement: where a surface lives is the
architect's answer and too technical for the PM's session, and Specification
already checks every surface against the code. Agents creating groupings:
see above.

## The listener shrinks an image Claude could not see whole, instead of setting it aside (2026-12-10)

**Observation.** A designer reported that full-size screen captures in a
requirements document's evidence did not reach Claude, and had taught herself
to save each one at "the smallest readable PNG size". The listener sent an
image to the code sandbox, where Claude can open a file but never see it,
whenever a request carried more than 20 images and documents and the image was
over 2000 px a side. Re-reading the API's vision documentation showed three
things. The model never sees more than 2576 px on an image's long edge (1568
on models before Claude 4.7): the API shrinks anything bigger first. The
many-image side limit is 3000 px, not 2000. On the Anthropic API, PDFs do not
count toward the 20; they do only on Bedrock and Google-managed Vertex, which
the listener does not call.

**Rule.** Before an image is measured or placed, the listener shrinks any
image whose long edge is over 2576 px to that size, keeping its format and
aspect ratio and turning a rotated JPEG upright. A copy at the model's own
maximum loses nothing the model would have seen, so the person preparing
evidence never sizes captures by hand. The many-image limit is 3000 px a side
and counts images only. The manifest names each shrunk image and its original
size. GIFs, and images the library can't read, are sent as they are and keep
the old rules.

**What was weighed and set aside.** Asking people to export smaller captures:
it is the workaround the designer already found, and it fails silently when
forgotten. Sending the original to the sandbox beside the shrunk copy, for
zooming: it doubles what the small listener process holds and uploads, for
detail no run has asked for. Matching the visual-token ceiling exactly: the API
already applies it, and the long edge alone keeps every image under the
many-image limit.

## Intake's evidence walk starts from the intake request (2026-12-10)

**Observation.** With one engagement holding several requirements documents,
the listener's evidence walk for Intake started from the engagement's
description and every document in it. Each run therefore collected every
document's evidence, attachments of documents nobody had asked about, on the
same 250K-token budget and 40-lookup ceiling as the evidence that mattered.
Reading the tracker's API for the fix showed that a project's own `comments`
field returned nothing for projects whose threads held dozens of comments;
the root comments query, filtered by project, returns them.

**Rule.** The walk for Intake starts from the intake request, the latest
top-level comment whose first line starts `Intake request:`, plus the design
issue as before. The request links the requirements document and its
evidence and nothing else: other documents are named by title and other
issues by identifier, and the walk never follows a bare identifier. A run
therefore sees this document's files, and the Intake Agent can still read
anything named through the tracker connector. New evidence goes on the
document's evidence issue rather than in a reply to the request, because only
the request's own links are followed. An engagement with no request is walked
as before, from its description and every document.

**What was weighed and set aside.** Having the listener work out which link
in the request is the document by its position in the request's form: it
would break the first time the form's order changed, where "a link means
evidence" holds for any order. Following the request's replies: a reply is
conversation, and following one would let a passing link pull a whole
document's evidence in. Shrinking images further to save cost instead: the
difference was about a dollar a run, against captures whose small text
becomes unreadable.

## designer-answers counts its decisions and records the tricky ones on the engagement (2026-12-10)

**Observation.** A designer working through long rounds of design rows asked
two things of the skill. She wanted to know the size of a session before
starting it and where she was in it: her own copy already tagged each question
happy path, likely error or edge case, but gave no totals and no position. And
she had built herself a private mechanism: marking an answer `#tricky` filed
the decision into a document kept outside the tracker, with what was decided,
why, what people see, where it is recorded and what would reopen it. She uses
it to answer the client's quick "does it work like this or that?" questions,
which come to her because nobody else could find the answer.

**Rule.** The skill tags each decision `[happy path]`, `[likely error]` or
`[edge case]`, brings them in that order, opens with the totals by tag and
overall, and starts each with its position, such as "Decision 4 of 16". Rows
the evidence settled are not counted. A decision marked `#tricky` gets an
entry in the engagement's `Tricky decisions` document in the tracker, under its
epic's heading, newest epic first, in her five parts. The entry is written in
the same approved batch as the reply's other edits, before the comment, and
says nothing the reply does not.

**What was weighed and set aside.** Keeping the record where she kept it: only
she could find it, and the people answering those questions are the PM, the
architect and whoever talks to the client. Keeping the decision itself in the
document: the reply is the record, and a second full copy would drift from it,
so the entry summarises and points.

## designer-answers sends a decision's loose ends to their homes (2026-12-10)

**Observation.** After one designer session's reply was posted, four pieces
of work the decisions implied were left over, outside the epic: a rule that
should bind every later epic, a wrong colour in another epic's resolved map, two
screens already built with wording the decisions ruled out, and corrections to
the designer's own prototype. The session found them only at the end, and
worked out a home for each from scratch: the design issue, a comment on the
other epic, a new standalone epic, and a patch file because the connector could
not push. The skill knew two kinds of change, edits to this epic before the
comment and nothing after it, and taken literally its "edit nothing once the
comment is up" forbade all four.

**Rule.** A loose end is recorded in the draft file when it is found and listed
under "carried forward" in the statement the designer approves. After posting,
each is offered on its own with its own approval, and goes to a fixed home: a
standing rule to the design issue's description in the designer's words; a
correction to another epic as a comment there, never an edit to its map; built
work as a new epic through `ad-hoc-epic-creation`; design assets to the
designer, pushed only with access and their word. "Edit nothing once the
comment is up" covers this epic and what the running agent reads for it.

## Dispatch finds a renamed issue's branch by its identifier (2026-12-10)

**Observation.** On 8 and 9 December, story dispatches under one epic failed
with "Could not read epic branch … GitHub returned 404", and the branch name in
the two errors differed. The epic had been renamed between them. The tracker
builds an issue's branch name from its identifier and its current title, so a
rename moves the name while the branch cut under the old one stays where it
was. Every story dispatched under the renamed epic failed and went back to
To-Do; renaming the epic back is what made dispatch work again. Fourteen
renamed issues checked on the same day all carried a branch name built from
the new title.

**Rule.** The branch step looks for a branch under the tracker's name first.
When it isn't there, it lists the branches starting with the issue's
identifier and the dash after it (`proj-10-`, which never matches
`proj-101-`). One match is used. None fails as before. Several fail the
dispatch and name them, because which one is meant is a person's call. The
same lookup runs for the story branch before one is created, so a story
renamed between dispatches reuses its old branch and the abandoned-work check
runs on it rather than being skipped by a fresh branch beside it. The step
returns the names it settled on, and the specialist's environment, the PR
lookup and revision rounds use those. A run started before the step returned
names replays with none, and keeps the tracker's names it already had.

**Set aside.** Recording the branch name on the issue at first dispatch, and
reading it back later: it adds stored state, a write to the tracker the app
would own, and still misses an epic renamed before any of its stories was
dispatched. Asking people not to rename in-flight issues: a rule nobody can see
on the board is one that breaks again.

## Wrapping up a requirements document is the writing skill's third job (2026-12-10)

**Observation.** On 8 December the PM, with the designer's role in the same
person, finished one requirements document as its epics neared completion,
by hand in a long session. Every row not built was sent somewhere: parked for
a later follow-up epic, moved to another requirements document by name,
design debt, de-scoped by the client, or deleted. "Not planned" was tried as a
home and dropped; each such item was re-decided as parked or deleted. The
document was rewritten so its capability map held only built rows, with one
section for everything else, and its scope boundary and open-items sections
went. A parity check against the code of the system being replaced turned up
seven gaps, each settled the same way. The epics' design records were read
for decisions the client's support would need explained, one epic first, then
the rest. The session ended in a review message for the architect, which the
PM posted. Three times, what someone remembered differed from the record, and
checking the record first decided it. The PM was explicit that this is not
the engagement finishing: an engagement holds many documents.

**Rule.** `business-requirements-writing` gains a third job, *Wrapping up a
requirements document*, with those homes and that order. It finishes one
document and never moves, resets or closes the engagement. Tricky decisions go
in the engagement's `Tricky decisions` document in the form `designer-answers`
uses, and the document gets a short table linking to it. Parity gaps are
recorded in business terms, with the code as evidence only. When a new
document is written, the cross-document check reads wrapped-up siblings for
rows moved to it, so a row moved to a document that did not yet exist is
picked up when it is written.

**Set aside.** A separate wrap-up skill: the wrap-up changes the document's
form, which this skill defines, and the moved rows are the next document's
starting rows, which this skill writes. A separate parity document: each gap
gets a home in the requirements document like any other row, so a second
record would only drift. The user-acceptance pass and its final epic, which
the PM planned after the architect's review: it had not been run, so there is
nothing yet to base a rule on.

## architect-answers lists what it settled without the architect (2026-12-10)

**Observation.** Across four architect sessions in early December, two
opposite failures kept costing time. In one, Claude reported that every
remaining row "settles from the code"; the architect asked "You don't have any
questions for me?", and three judgement calls came out, then a fourth and two
weak spots on later "are you happy" checks. The architect asked "happy?"
before every post, because "ready" was not trusted. In another, Claude asked
the architect to choose things the code had already settled, and was told so.
The skill already forbade both. Writing that rule again would not have changed
either session.

**Rule.** A row is settled by the code only when the code leaves one answer;
a choice between answers the code allows is the architect's, however small.
Every row settled without the architect is kept in a list with the line of
evidence that settled it, and the approval statement carries that list. The
skill still settles what the code settles, and the architect sees each of
those decisions before approving, rather than finding them by asking.

## An architect question says where it happens and why it comes up now (2026-12-10)

**Observation.** In the same December architect sessions, questions in the
skill's shape still left the architect asking what they were for: "What is the
ask for this work?", "You've got to give me some context … instead of dropping
the ask out of thin air", "I am lost", "I don't understand whats being asked?".
Each question had named its case, but not which screen or service it was in,
or what had made it a question at that moment.

**Rule.** Each open row now opens with where it happens (the screen, flow or
service) and why it comes up now: what in the map, the code or an earlier
answer raised it.

## A decision that raises new questions is restated before they are worked (2026-12-10)

**Observation.** In one December architect session, the architect stated a
rule about the product's two data modes. Claude read it as asking for more
than it said, and built three follow-up questions, a filter change and an
enforcement question on that reading, over about five hours, along with a
posted reply that was later withdrawn. Part of the reading rested on a code
comment mistaken for code. The architect ended it: "You are looking way too
deep into mode … We don't need a lot of provision to guard against this."

**Rule.** When an architect's decision raises new questions, Claude first
restates the decision in one sentence, as what the system will do, and asks
whether that is what was meant, before working any of them.

## An architect question says what the product already does before giving options (2026-12-10)

**Observation.** In one December architect session, Claude proposed a
complex way to answer a row, and the architect found the simpler one himself
in an existing search: "I am a little concerned that you didn't find that in
transactions search and was proposing much more complex solution." In the
same session Claude's options followed another agent's framing and a
neighbouring epic's plan, which the architect questioned, and an option
the architect thought might be easy had been listed as unchecked.

**Rule.** Each open row's "what the code shows" now includes what the
product already does near the case (an existing search, screen, query or
data already loaded), looked for before options are built. Options another
agent, issue or epic proposed are leads, checked against the code like any
other, and their framing does not set the question's.

## architect-answers makes each conventions offer once and gathers them for approval (2026-12-10)

**Observation.** In one December architect session, the offer to add a
standing rule to a surface's conventions file was made eight times across the
session and answered once. In another, offers stayed open for hours, and one
was dropped without an answer. Repeating the offer in every message turned a
useful step into noise the architect stopped reading.

**Rule.** Each conventions offer is made once, when the rule is stated, and
kept in a list in the draft file. The approval statement carries every offer
not yet answered, where the architect accepts or declines them together. An
offer left unanswered once the reply is posted is dropped, and nothing is
written.

## A follow-up review reads only what changed since the last one (2026-12-10)

**Observation.** In December architect sessions, independent reviews caught
real errors (one reply promised text that shrinks to fit, which the PDF
library cannot do below a floor), but each new round re-read the whole reply
and reopened settled rows: nine questions from one round, seven from the
next. The architect broke off a third round ("Really hoping to move past
review") and four sets of changes went to approval unreviewed. In another
session, a row added after the review was never reviewed at all.

**Rule.** After the first review, a follow-up review gets only the rows that
changed or were added since, plus the rows those changes touch. Rows the last
review passed, and nothing has touched since, are not re-read. A follow-up
that finds nothing new ends the reviewing.

## The architect may answer design rows for the designer, on their word (2026-12-10)

**Observation.** In one December architect session, the design gate was the
only thing holding an epic, and the designer was not available. The architect
told Claude to answer the design rows: "Be direct with the response we want
to speak for her and clear the design gate." The skill refused at first,
because design rows are not the architect's, and the architect had to insist
before Claude posted the answers.

**Rule.** architect-answers still never answers a design row on its own. It
does when the architect says so in that session: only the rows they name, in
their words, posted as a reply of its own that says it answers for the
designer at the architect's word and names the designer. A row the designer
has already answered is never answered again, and the instruction does not
carry into another session.

## epic-close keeps a deferred lessons draft where a later session can find it (2026-12-10)

**Observation.** In two of three December epic closes, the architect merged
before the lessons, as the skill allows, and held the lessons for later on
purpose. Doing them after the merge, often in another session, is the
architect's practice. What put them at risk was where the drafts lived: one
only in a scratch folder that a cleanup can clear, the other only in the
conversation, which survived because the architect saved a transcript.

**Rule.** When the lessons wait past the merge, the skill saves its draft
beside the epic's other working files and says where in the close-out
summary. A later session starts from that draft and checks each lesson
against what has happened since before bringing it to the architect. The
skill does not hold the close open for the lessons, and does not post them as
left for now.
## epic-close offers to bring a stale epic branch up to date before testing (2026-12-10)

**Observation.** In all three December epic closes, the epic branch was
behind its base when the close began, and each time the architect wanted it
brought up to date before anything was tested, since that is the code that
will merge. The skill only said to report it. Each session worked out the
merge on its own, and in two of them the base moved again before the final
merge and was judged by hand.

**Rule.** When an epic branch is behind its base, the skill offers to merge
the base into it (never a rebase, so nothing is force-pushed), away from the
architect's own checkouts. It shows what comes in and any conflict with a
proposed resolution, pushes on the architect's word, and tests the merge
commits. Before the final merge it says whether the base has moved again,
and what the new commits touch.

## epic-close puts each commit outside the stories to the architect (2026-12-10)

**Observation.** In December epic closes, commits pushed straight to an epic
branch, with no story and no pull request, turned up in two of three epics:
several test-only fixes, and one change to how the product removes a replaced
recurring template, which touched behaviour well outside the epic's
definition of done. Each was found by accident while reading the branch, and
each needed the architect's decision ("Accept it") before the evidence could
be posted. The skill read such commits only for lessons, after the merge.

**Rule.** Step 1 lists every commit on the epic branch that came through no
story's pull request and is not a merge from its base, with who pushed it,
what it changes, and whether it touches only tests. The report puts each to
the architect as accept into this epic, or take out into its own story, and
the evidence comment records the answer.

## epic-close looks for an existing issue before proposing one (2026-12-10)

**Observation.** In one December epic close, the architect stopped two
lessons to ask whether an issue already covered them: once to decline a
lesson because "we already opened another issue about this", then "Wait
before declining why not have a look and confirm?", and later "Look at the
open issues. I think there is already one for this." The first was covered in
part, and became a comment on the existing issue; the second was not, and was
filed new. Each check happened only because the architect asked.

**Rule.** Before proposing an issue or a story for a lesson, the skill
searches the target repository's open and recently closed issues and the
tracker, and says what it found and where it looked. A lesson an existing
issue covers becomes a comment on that issue with this epic's evidence.

## An epic-close lesson opens with the problem in plain words (2026-12-10)

**Observation.** In one December epic close, a lesson about rate-limit tests
that fail when the clock minute turns was presented in the skill's fixed
shape (surface, how often, cause, where the fix belongs) and the architect
answered "What?". Retold plainly (the problem, what had been done, what was
still open, what was proposed), it was accepted at once. The shape held the
facts the record needs but never said what went wrong or why it mattered.

**Rule.** Each lesson opens with two plain sentences, the problem as someone
new to the epic would understand it and what it cost, before the fixed
fields.

## A CI run is recorded by its link; only a run nobody else can see needs a screenshot (2026-12-10)

**Observation.** epic-close asked whoever ran a full suite to add a
screenshot to the epic. In one December close the full run was CI on the
epic's pull request, which already had a permanent link with the job, commit
and counts. The architect still had to get a screenshot made, which meant
driving the browser to capture a page anyone could already open.

**Rule.** A run anyone can open later is recorded by its link, with the
commit and counts. A screenshot is needed only for a run nobody else can see,
such as one on a local machine.

## review-story-pr gives a true finding outside the story somewhere to go (2026-12-10)

**Observation.** In one December epic, a story's reviewer found a real gap
next to the story's work: an agreement whose runs had all been declined never
showed its warning. The review record marked it "Not worth a round … proposed
separately as a story", and no story was ever filed. It came back as a failed
line of the definition of done at the epic's close, and cost a fix and a
rebuild there. The skill's outcomes had nowhere to put a true finding that
belonged to no story: "Not worth a round" meant dropped, and nothing followed
up "raised separately".

**Rule.** A new outcome, Outside the story, is for a true finding worth
fixing that is not this story's. It is only recorded with something behind
it: a story filed through ad-hoc-story-creation, or a comment on the epic, on
the reviewer's word, linked from the record. A finding nobody files stays
Not worth a round, with that reason.

**Set aside.** The same close proposed that a specialist nearing its turn
limit push what it has. Declined: the remedy for a story that outgrows its
budget is for the developer to raise its size or tier label and dispatch it
again, which gives the run more turns; a half-built pull request is not
opened.

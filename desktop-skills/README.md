# Desktop skills

The skills a **person runs in their own Claude session**, listed by the role
that runs them. Find your role, and every skill you need is under it — whether
it lives in this directory or in `skills/`.

Roles appear in a fixed order: product manager, designer, architect,
developer, then the person maintaining a deployment. A role is listed once it
has a skill; a skill used by two roles appears under both.

## Product manager

- [`business-requirements-writing`](../skills/business-requirements-writing/SKILL.md)
  (in `skills/`) — turning raw evidence into a business-requirements document
  and placing it into the pipeline, in a new engagement or one that already
  exists; requesting the next epic from a document already placed, both ending
  in an intake request, the comment the Intake Agent works from; and wrapping a
  document up as its epics finish, giving every row it did not build one home.

## Designer

- [`designer-answers`](designer-answers/SKILL.md) — answering the design rows
  of an epic's API map, or a later design question from the pipeline, checked
  against the design evidence.

## Architect

- [`architect-answers`](architect-answers/SKILL.md) — answering the technical
  rows of an epic's API map, or a later question from the pipeline, checked
  against the code, with a fixed meaning for when the reply is ready.
- [`conventions-writing`](../skills/conventions-writing/SKILL.md) (in
  `skills/`) — writing or extending a surface's `CONVENTIONS.md`, before the
  surface's first story is dispatched.
- [`ad-hoc-epic-creation`](ad-hoc-epic-creation/SKILL.md) — setting up an
  epic for new work or a bug with no BRD behind it.
- [`epic-close`](epic-close/SKILL.md) — once every story under an epic has
  merged: checking its definition of done against the running system line by
  line, recording the evidence on the epic, closing it out, and capturing
  what it taught.

## Developer

- [`review-story-pr`](review-story-pr/SKILL.md) — reviewing a story's PR in
  revision rounds, then recording acceptance by resolving threads and ticking
  the criteria trace in the PR body. It names the tests worth running, reports
  what was run, and leaves a record on the PR at each decision.
- [`ad-hoc-story-creation`](ad-hoc-story-creation/SKILL.md) — filing a story
  for a blocker found mid-work, under a real epic, that no existing story
  covers.
- [`ad-hoc-epic-creation`](ad-hoc-epic-creation/SKILL.md) — setting up an
  epic for new work or a bug with no BRD behind it.

## Maintaining a deployment

For whoever runs a deployment of the pipeline and rolls skill changes out to
the teams using it. This is not a role on the product team.

- [`review-eval`](review-eval/SKILL.md) — after `review-story-pr` changes
  and before the change is rolled out: grading that version against past pull
  requests whose review records say what a human reviewer decided.

## How these differ from `skills/`

The split between the two directories is about how a skill is loaded, not who
uses it:

- `skills/` is the framework's own skill set. Most of it is code-consumed:
  `webhook-listener` attaches skills to the shaping agents it runs
  (Intake, Specification, Decompose), and `specialist-runner` loads
  `story-contract`, `epic-writing` and `tracker-writing` into every
  specialist run. Two are run by a person in their own session and are
  listed above under their roles: `business-requirements-writing` and
  `conventions-writing`. They stay in `skills/` because the application and
  the published images read that folder. The Specification and Decompose
  agents also load `conventions-writing`, for its dated `## Additions` list
  only, to check each surface's conventions file is up to date with it.
- `desktop-skills/` is uploaded through Claude's own org skill-sharing
  feature so each person's Claude Desktop can load it, and used
  conversationally by a human with the Linear MCP connector attached.

## Each skill's source of truth

The two creation skills do, by conversation, the same shaping judgment
Intake/Specification/Decompose apply automatically — for the two cases
where a human is creating work outside that automated flow. Each points back
at its contract in `skills/` — `skills/story-contract/SKILL.md` for a story,
`skills/epic-writing/SKILL.md` for an epic — as the actual source of truth
for what a well-formed one contains, and summarizes that contract rather than
re-defining it — if the two ever disagree, the `skills/` file wins.

`review-story-pr` works on the other end of the flow: accepting what a
specialist built. Its sources of truth are `agents/specialist.md` ("A
revision round") for how the specialist answers a review, and
`dispatch-worker/README.md` ("Revision rounds") with `REVISION_ROUND_CAP` and
`REVISION_MAX_TURNS` in
`dispatch-worker/src/workflows/dispatch-story-workflow.ts` for the round cap
and budget, and `agents/specialist.md` ("The pull request body") for the
Testing and Risk sections it starts from. It also needs GitHub: a GitHub
connector where one is attached, otherwise an authenticated `gh` CLI. The
review records it leaves on each PR carry a marker line, fixed headings and
fixed outcome words, so they can be counted across an epic's stories; change
those only together with whatever reads them.

`epic-close` works at the end of an epic. It reads the epic's definition of
done and the `Definition of done — coverage` checklist Decompose wrote
(`agents/decompose-agent.md`), and the review records `review-story-pr` left on
each story's pull request. How the team's system is started, seeded and
tested comes from the surface registry and each surface's `CONVENTIONS.md`,
never from the skill. The two records it posts on the epic, evidence and
lessons, start with an `epic-close:v1` marker; like the review record, the
marker and headings change only together with whatever reads them.
`docs/source/engagement-readiness.md`, section 6, is the procedure it follows.

`architect-answers` and `designer-answers` work in the middle, while an epic
is in Specification. Their source of truth for the map's rows is
`skills/api-map-writing/SKILL.md`; for the gate they clear,
`agents/specification-agent.md` and the `spec:awaiting-architect` and
`spec:awaiting-designer` labels in `webhook-listener/src/swim-lanes.ts`. They
answer as a reply under the Specification agent's comment. Each keeps the
existing limit between the roles: neither answers the other's rows. The rules
they share are written in both, because a skill shared with a team is loaded
on its own.

`review-eval` grades `review-story-pr` rather than any story. Its answer key
is the review records `review-story-pr` writes: it reads their marker, the
findings table's columns and the outcome words, so a change to those in
`review-story-pr` needs a matching change here. The framework ships no cases;
each maintainer keeps their own list of pull requests, and the reports, outside
this repository.

**Nothing here is enforced by the pipeline's own code.** What is
code-enforced (the `surface:<name>` label, the surface registry documents,
the `Blocking dependencies` heading, the epic branch's real git ancestry) is
called out explicitly inside each skill, sourced from the actual dispatch
code, not restated from memory — if that code changes, these skills need a
matching pass.

## Changing a skill

A skill here is used by teams on products its author never saw, so it holds
procedure and never one system's facts. Read "Skills hold procedure;
engagements hold facts" in [`CONTRIBUTING.md`](../CONTRIBUTING.md) before
editing one.

## Distributing these

Claude's org skill-sharing feature is how these reach each person —
there is no MCP tool that manages it, so keep this directory as the source
of truth and re-upload after any edit rather than editing the uploaded copy
directly.

See [`starting-prompts.md`](starting-prompts.md) for the message to send
each person along with their skills, in the same role order.

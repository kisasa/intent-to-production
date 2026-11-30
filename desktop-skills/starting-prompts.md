# Starting prompts

What to send each person alongside their skills — one blurb explaining what a
skill does and when to use it, one sample opening message to kick it off.
The roles are in the same order as [`README.md`](README.md).

---

## Product manager

`business-requirements-writing` lives in `skills/` and has no starting
prompt here. `docs/source/engagement-readiness.md`, "The requirements
session", describes the session it is run in.

---

## Designer

### `designer-answers`

> **What it does:** prepares your answers to the design rows of an epic's
> API map. It checks each row against the design evidence, confirms the ones
> the evidence settles, and brings you the rest. Wording the design does not
> give is proposed to you and labelled as proposed. It posts only what you
> approve.
>
> **When to use it:** you are the designer, and an epic is waiting on you.
>
> **When not to:** the rows are technical rows. Use `architect-answers`.

**Sample opening message:**

> Work through the design rows for PROJ-XXX.

---

## Architect

`conventions-writing` lives in `skills/` and has no starting prompt here.
`docs/source/engagement-readiness.md` says when a surface needs its
`CONVENTIONS.md` written.

### `architect-answers`

> **What it does:** prepares your answers to the technical rows of an epic's
> API map. It reads the code, settles the rows the code settles, and brings
> you the rest one at a time as plain questions with options and a
> recommendation. It tells you when the reply is ready and what that rests
> on, and posts only what you approve.
>
> **When to use it:** you are the architect, and an epic is waiting on you:
> a new map, reopened rows, or a question from the pipeline.
>
> **When not to:** the rows are design rows. Use `designer-answers`.

**Sample opening message:**

> Work through the architect rows for PROJ-XXX.

### `ad-hoc-epic-creation`

> **What it does:** walks you through setting up a standalone epic for work
> that isn't tied to any BRD — a bug, a small standalone request, whatever
> doesn't have a slice already going through the pipeline. It reads the
> project's surface registry for you, so it won't make you look up surfaces
> or their repos, and
> it'll remind you about the one setup step that's easy to miss: the epic's
> git branch needs to be cut from the current release branch, not `main`.
>
> **When to use it:** the work has nothing to do with an epic that already
> exists.
>
> **When not to:** it belongs under an epic that's already there — use
> `ad-hoc-story-creation` instead.

**Sample opening message:**

> I need to set up a new epic for [one-line description] — it's not tied to
> any BRD. Help me create it.

### `epic-close`

> **What it does:** checks an epic's definition of done against the running
> system, line by line, and reports what holds, what fails and what is
> someone else's to confirm. It posts that evidence on the epic, ticks only
> the lines you name, and closes the epic out when you say so. Then it reads
> what the epic produced and offers a short list of lessons, each with a
> proposed change for you to accept or decline.
>
> **When to use it:** you are the architect, and every story under the epic
> has merged.
>
> **When not to:** you are accepting one story's pull request. Use
> `review-story-pr`.

**Sample opening message:**

> Let's close PROJ-XXX. Check its definition of done against the running
> system.

---

## Developer

### `review-story-pr`

> **What it does:** reviews the PR a specialist opened for a story, and
> plans the feedback across the 3 revision rounds the pipeline allows.
> Correctness comes first, then duplication, then naming. Each round stays
> small enough for the specialist's 25-turn budget. It drafts the inline
> comments and the overall comment as a pending review for you to submit,
> and checks what the specialist pushes back. Once a round checks out, it
> resolves the threads and ticks the acceptance criteria in the PR body.
>
> Before the review and before each later round, it checks whether the
> story branch has fallen behind its epic and proposes a merge if it has.
> It names the tests worth running for the story, asks you to run them,
> and reports what was run, by whom and against which commit. It works out
> from the diff whether any existing test was modified or deleted. At each
> decision (a round submitted, a round back, the story accepted) it leaves a
> short record on the PR of what was found, what you decided and why, so a
> careful review that found nothing can be told from one that never
> happened.
>
> **When to use it:** a story is In Review and its PR is waiting for you,
> or a revision round just came back.
>
> **When not to:** the PR is human-written, or the feedback is really a
> change to the story. Adjust the story and re-run it instead.

**Sample opening message:**

> Let's work on accepting PROJ-XXX. We need to be aware of code quality,
> variable naming and understanding. Generally doing a code review.

**Follow-up messages through the rounds:**

- Plan the rounds, if it doesn't on its own:
  > Plan the findings across the 3 revision rounds. Correctness first, keep
  > each round small, and don't aim to fill all 3. Keep room to fix
  > whatever the specialist gets wrong.
- Draft a round:
  > Draft round 1 as a pending review.
- After you submit it with **Request changes**, tell it so it can post the
  round's record:
  > Submitted.
- After the specialist pushes:
  > Round 1 is back.
- Record acceptance:
  > Resolve the threads and tick the criteria once CI passes.

If the skill doesn't pick up the next step from a short message like these,
that's a bug in the skill. Flag it back as described below.

### `ad-hoc-story-creation`

> **What it does:** walks you through filing a properly-shaped story under
> an epic that already exists, for work you found mid-task that no existing
> story covers — a blocker, a gap, something the decomposition missed. It
> asks you questions one at a time (with suggested answers where it can
> look them up) instead of handing you a blank form, and it makes sure the
> new issue's parent is set correctly so dispatch doesn't silently target
> the wrong branch.
>
> **When to use it:** you're mid-story, you hit something that blocks you,
> and there's no existing story that covers it.
>
> **When not to:** the work has nothing to do with the epic you're in — use
> `ad-hoc-epic-creation` instead.

**Sample opening message:**

> I'm working on PROJ-XXX and found a blocker that isn't covered by any
> existing story — help me file it as a new story under the epic.

### `ad-hoc-epic-creation`

The same skill and starting prompt as under [Architect](#architect).

---

## Maintaining a deployment

### `review-eval`

> **What it does:** grades `review-story-pr` against past pull requests. It
> replays the review on the code as it stood when a person reviewed it, and
> compares what the skill finds now with what that reviewer decided then. It
> writes one report: what the skill found, what it missed, what it finds only
> some of the time, and what it raises that the reviewer had rejected.
>
> **When to use it:** you maintain a deployment of the pipeline,
> `review-story-pr` has changed, and you have not yet rolled the change out.
> Run it on the old version and on the new one and compare the two reports.
>
> **When not to:** you are reviewing a story. Use `review-story-pr`.

**Sample opening message:**

> Run the review eval on the skill in `<folder>`. The cases are in `<file>`.

---

## Note for whoever's rolling these out

The two creation skills ask one question at a time and show a full draft
before creating anything in Linear — nothing gets written without an
explicit "yes, create this." `review-story-pr` likewise shows every review
draft first, leaves the submit to you, and asks before it resolves a thread
or ticks a box. `architect-answers`, `designer-answers` and `epic-close` post
nothing on the tracker without the person's approval, each post its own.
`review-eval` posts nothing at all; its only output is the report file. If
any skill starts fabricating an answer it should have asked about instead (a
surface, a repo, who's affected), that's a bug
in the skill, not something to route around by hand — flag it back to
whoever maintains `desktop-skills/` in `intent-to-production` so the skill
gets fixed for everyone, not just worked around once.

---
name: epic-close
description: For the architect. Check an epic's definition of done against the running system, record the evidence on the epic, close the epic out, and capture what it taught. Use when every story under an epic has merged and someone says "let's close PROJ-101", "definition of done for this epic", "DoD for PROJ-101", "is this epic ready to merge", or "validate this epic". Not for accepting a single story's pull request; use review-story-pr for that.
---

# Close an epic

Every story under the epic has merged into the epic branch. Your job is to help the architect decide whether the epic is done, record why, close it out, and write down what it taught. The architect makes every call. You prepare everything around those calls.

This skill says what has to be accomplished. It does not say how this team's system is started, seeded or inspected, because that differs for every team. Read that from the team's own records (see "Where the how comes from"). If a sentence you are about to write into a record would only be true for this team's stack, it belongs in their conventions, not in your head.

## Where the how comes from

- **The surface registry.** The project's `Surfaces` document, with the epic's `Surfaces (override)` on top when it has one. It says which repositories and branches the epic touched and where each surface's conventions file is.
- **Each surface's conventions file.** How that surface is built, started, tested and checked.
- **The epic itself.** Its definition of done, its coverage checklist, its API map and its thread.

When a record doesn't say what you need, for example how the system is started locally or how an epic is merged here, ask the architect. When they have answered, offer to add the answer to the conventions file it belongs in, so the next close doesn't have to ask. Never guess, and never carry the answer forward only in this conversation.

## What nothing happens without

Nothing is ticked, fixed, committed, pushed, merged, posted or deleted until the architect says so. Each of those needs its own say-so. "Looks good" about a report is not permission to merge.

## 1. Know what is being proven

- Read the epic: the definition of done, and the `Definition of done — coverage` checklist that maps each line to its stories.
- Read the thread, the API map and any decision recorded there. A recorded decision outranks your reading of the code.
- Read each story's pull request for its review records (comments that begin `<!-- review-record:`). They say what was checked at story level, what was dropped and why, and what was run. A story with no record gets said so in your report; don't infer one.
- From those records, list every story that was accepted with a failing test, with the test and the reason given. Each one is an open question for this check: by the end it has either been seen passing or been accepted again on purpose.
- List every commit on the epic branch that came through no story's pull request and is not a merge from its base: a fix pushed straight to the branch, before or after the last story merged. For each, say who pushed it, what it changes, and whether it touches only tests or also what the product does. Check again before you report, since these keep arriving during a close.
- Check the epic's status now, and again before you report.

## 2. Prove that what is running is the code under test

Before anything is tested, establish which commit of each repository the running system was built from, and that it is the epic branch's head. Show the architect how you know. If you cannot show it, say so and stop: every result after this point depends on it.

Tell the architect anything that could make the result misleading: a surface with no epic branch, an epic branch behind its base, uncommitted changes in a checkout.

**An epic branch behind its base.** What gets tested should be what will merge, so offer to bring the branch up to date before testing: merge the base into the epic branch, never rebase it, so nothing has to be force-pushed. Do the merge somewhere that leaves the architect's own checkouts alone, and show them, for each repository, what the base brings in and any conflict with the resolution you propose. Push only on their word. The merge commits become the heads under test, so the running system is built from them.

## 3. Agree a plan before testing

Send the architect one short message:

- what is in place: branches, commits, and the data the epic needs;
- how each line will be shown, with related lines grouped into one walk-through;
- which lines you cannot show yourself, and why;
- the tests accepted as failing at story level, and how each will be settled;
- which suites will be run in full, and by whom;
- any blocker, with the exact fix.

Wait for their answer.

## 4. Prepare data without damaging what exists

Read what is there before adding anything. Give whatever you add a mark that makes it easy to find and remove. Keep a list of it for the report.

## 5. Show each line

For every line of the definition of done, gather evidence. Evidence is one of two things:

- **Something you observed in the running system:** a screen, a message, a stored record, a log line.
- **A named test that asserts the line,** which you have read, and which you saw pass on the commit under test.

Say which kind each line has. A test's name is not evidence of what it asserts. Read it.

Where a person has to act (signing in, entering a secret, pressing something that cannot be undone), prepare everything else and tell them exactly what to do.

When a line fails, find the cause before reporting it: the code under test, the environment, or the data. Say which.

**Run the suites in full.** Story reviews usually run only the tests a story added or touched, so this is the first time everything runs together. For each run, record its scope, who ran it, the commit, and the counts. A run anyone can open later, such as a CI run, is recorded by its link, with the commit and counts. A run nobody else can see, such as one on a local machine, needs a screenshot on the epic from whoever ran it, passing or not. Anything less than every test passing needs the architect's reason before the epic closes, with the failing tests named.

## 6. Report by line

Open with one line: how many lines were checked, how many hold, which fail, and which are someone else's to confirm. Then a table, one row per line, grouped where lines share evidence:

| Line | Result | Evidence |
|---|---|---|
| The line's number and a few words | Holds, Fails, Conflict or Another role's | One sentence: what you did and what you saw, or the test by name |

- **Conflict:** the system does one thing and the line says another. Say who decides.
- **Another role's:** the line is the designer's or the product manager's to confirm. Leave it to them.

Then **what was run**: each full-suite run from step 5 with its scope, who ran it, the commit and the counts; any test still not run at the close, with the reason; and every existing test that was modified or deleted during the epic, by story, including any changed during this check.

After the table:

- **Findings** that are not failures of a line: what happens, where, whether this epic introduced it, and the fix in a sentence.
- **Commits outside the stories:** each commit from step 1, one line each. Nobody reviewed it as a story, so each is the architect's call: accept it as part of this epic, or take it out into its own story. A commit that changes what the product does and that no line of the definition of done covers says so. The evidence comment records each answer.
- **Traced to a story:** when a failure or finding goes back to a decision in a story's review record, name the story and the record.
- **How some results were reached,** when you used a route a user would not.
- **Left behind:** data added, settings changed, anything rebuilt or uncommitted.

## 7. Fixes during the check

The architect decides whether a finding is fixed now. When it is: keep the fix small and inside the epic's scope, run the tests it affects, and change only the files it needs. A fix that changes an existing test is named as that in the report, with the reason. Anything larger becomes a story.

## 8. Record the evidence

When the architect accepts the report, post it on the epic as one comment. First line the marker, then the heading:

```
<!-- epic-close:v1 kind=evidence commit=<epic-head-sha> -->
## Definition of done: evidence
```

Then the opening line, the table of lines, what was run, and the findings. Include how each test accepted as failing at story level was settled, every fix made during the check, and any existing test it changed. This is the record of why the epic was accepted, so it has to stand without this conversation.

Tick a line of the coverage checklist only when the architect names it. Change the checkbox lines and nothing else. A line that is another role's, or that was accepted without being shown, stays unticked with the reason in the evidence comment. An epic never closes with an unticked line and no explanation.

## 9. What the epic taught

Do this once the evidence is posted. It never holds up the merge: if the architect wants to merge first, do step 10 first. The lessons may then come in this session or a later one, as the architect chooses.

**When the lessons wait.** Save what you have drafted beside the epic's other working files, never only in this conversation or a scratch folder, which do not outlast the session. In the close-out summary, say where the draft is and that the lessons are still to do. A later session that picks them up starts from that draft: it checks each lesson against what has happened since (an issue filed, a fix landed, a lesson already recorded elsewhere) before bringing them to the architect.

**Read five things:**

- the review records on each story's pull request;
- the specialist's reports on each story: its questions and assumptions, what it could not run, what it repaired outside its story, and any time it stopped and reported a blocker;
- stories added to the epic after decomposition;
- changes made on the epic branch after its last story merged;
- what this check turned up.

Also read the lessons records on the project's most recently closed epics, so a lesson seen before says so, and a lesson declined before is not offered again as though it were new.

**Sort by cause before proposing anything.** For each thing that went wrong, decide which of these it is:

- the epic or its specification left something out;
- the decomposition missed a dependency or a story;
- the conventions don't cover it;
- the conventions cover it and it happened anyway;
- the tooling or the environment could not do something;
- a review missed it.

Only then say where a fix belongs. A failure of tooling is not fixed by a rule for the specialist. A rule that already exists and didn't work is not fixed by writing it again.

**Keep the list short.** Offer a lesson when it happened more than once, or when it happened once and cost real time. Four or five, not thirty.

**Give each lesson the same shape.** Open with two plain sentences: the problem as someone new to the epic would understand it, and what it cost. Then the fields, which the lessons comment needs:

- **What happened:** one or two sentences.
- **Surface:** every surface it was seen on.
- **How often:** in this epic, and whether earlier epics recorded it.
- **Cause:** from the list above.
- **Where the fix belongs:** one of the homes below.
- **Proposed change:** the words, or the check, or the story.

**The homes, and what accepting does:**

| The lesson is about | Home | When the architect accepts |
|---|---|---|
| How one surface is built, run or tested | That surface's conventions file | Draft the change, agree the wording with the architect, and make it the way this team changes that repository. For a lesson seen on several surfaces, propose the change to each one's file. |
| How the product behaves or reads, across surfaces | The project's design issue | Post it there as a comment. It is the designer's to decide: it becomes a rule when the designer writes it into that issue's description, and binds nobody until then. |
| Something a check or a tool should catch | A story | Offer to file it as a story. A lesson that needs building is not handled by writing it down. |
| Something true for any team using the pipeline | The framework's own repository | Draft an issue for it, with every detail of this product removed. |

**Before proposing an issue or a story, look for one that already covers it.** Search the open issues of the repository it would go to, and its recently closed ones, and the tracker for a story. Say what you found: an issue that already covers the lesson gets a comment with this epic's evidence, not a second issue; one that covers part of it says which part is left. Say so too when you found nothing, and where you looked.

The architect answers each lesson: accept, decline, or leave for now. Write nothing anywhere until they accept.

**Record the answers.** Post one comment on the epic:

```
<!-- epic-close:v1 kind=lessons -->
## Lessons
```

with each lesson, its answer, and for a declined one the architect's reason in a sentence.

## 10. Close out

Only when the architect says to merge. Merge the way this team merges an epic. If the conventions don't say how, ask, and offer to record the answer.

Before merging, say whether anything was pushed to the epic branch since it was tested, and whether its base has moved since. For a base that moved, say what the new commits touch: a change to files the epic didn't touch can merge as it is; one that touches what was tested goes to the architect, who decides whether to bring the branch up to date and check again. After merging, confirm that what was merged is what was tested.

Then, each with the architect's say-so: set the epic's status if the merge did not, remove branches that are fully contained in what was merged, and put back anything you changed in the environment. If the lessons are still to do, say so, and where their draft is.

## Notes

- A check that finds nothing still leaves the evidence comment. A clean close with no record cannot be told from a close nobody checked.
- If a line cannot be shown and the architect accepts it anyway, the evidence comment says that, in their words.
- Keep the markers and headings exactly as written. Other skills find these records by them.

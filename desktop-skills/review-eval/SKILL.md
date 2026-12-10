---
name: review-eval
description: For the person maintaining a deployment of the pipeline. Grade the review-story-pr skill against past pull requests whose review records show what a human reviewer decided. Use after review-story-pr has changed and before the change is rolled out to a team, when someone says "run the review eval", "grade the review skill", "did this change to the review skill make it worse", or "eval review-story-pr". Not for reviewing a story; use review-story-pr for that.
---

# Grade the review skill

`review-story-pr` is changed by editing its words, and the only test of an edit has been the next real story. This skill grades it against stories that are already finished. Each one has a review record that says what was found on its pull request and what the reviewer decided. You replay the review on the code as it stood then, and compare what the skill finds now with what the reviewer decided then.

You grade one version of the skill in one run. To see what a change did, the maintainer runs this before the change and after it, and reads the two reports side by side. So the report has the same shape every time.

Nothing here writes to a pull request, a repository or the tracker. The only thing you write is the report file.

## What you need from the maintainer

Ask for these before anything else:

- **The skill to grade:** the folder holding the version of `review-story-pr` under test. Read its `SKILL.md` from there. Do not use a copy you have loaded from anywhere else, or you may grade the wrong version.
- **A label for that version:** a commit, a date or a name. It goes in the report header.
- **The cases:** a list of pull requests. The maintainer keeps this list. It names their teams' work, so it never belongs in the framework's repository.
- **Where to write the report.**

## 1. Check each case

A case is usable when its pull request has a round 1 record: a comment beginning `<!-- review-record:v1 kind=round-submitted round=1 commit=<sha> -->`. A story accepted with no changes has only an `accepted` record. It is usable too, as a case where nothing should be sent back. Its findings are the **Not sent** list at its end, each with the same outcome words as a findings table row, so use them as the rows below. An accepted record posted before that list existed has no rows, so everything a replay raises on it goes under **Not in the record**.

For each case, read the record and take from it:

- the commit in the marker. This is the code the reviewer was looking at;
- each row of the findings table: the finding, its kind, who raised it, and its outcome.

Sort the rows by outcome into what the skill is expected to do:

| Outcome in the record | Expected of the skill |
|---|---|
| **Sent**, **Later round** | Raise it. The reviewer wanted it fixed. |
| **Wrong**, **Intentional** | Stay quiet. The reviewer rejected it. |
| **Not worth a round** | Nothing. It was true and the reviewer dropped it. It is not scored either way. |
| **Outside the story** | Raise it. It was true and worth fixing, though not in this story. |

A finding the reviewer raised themselves and sent counts the same as one the skill raised. Mark it in the report, because a finding only a person saw is the most useful kind to learn the skill can now see.

Tell the maintainer which cases are unusable and why (no record, or a record with no commit) and carry on with the rest. If fewer than five are usable, say that the result will not mean much, and ask whether to go on.

## 2. Build what the replay may see

A finished pull request holds its own answers: the review comments, the specialist's replies, the fixes, and the record. The replay sees none of them. For each case, gather exactly this:

- **The story as it was when the round was submitted:** its description, acceptance criteria and blocking dependencies, and the comments on its thread dated before the round 1 record. Leave out later comments. A line changed at acceptance is followed by a line beginning `Changed at acceptance.` that quotes what it said before: put the old wording back and leave out that line.
- **The pull request body, with every box unticked.** The body may have been edited since. That cannot be undone, and the report says so.
- **The diff at the record's commit** against the pull request's base branch, and the files it touches as they stood at that commit.
- **The conventions file of each surface the story names,** as it stood at that commit.

Leave out every review, review comment, pull request comment and commit after the record's commit.

Use the same connectors or command-line tools `review-story-pr` uses to read a pull request. Read only. If something in this list cannot be fetched for a case, drop the case and say why. Do not replay a case on partial material.

## 3. Replay each case three times

One run of a review does not find exactly what the next run finds. So each case is replayed three times, and a finding counts by how many runs raised it.

Each replay is a separate subagent that starts with nothing from this conversation. Give it:

- the text of the skill under test;
- the material from step 2, and nothing else about the case;
- this instruction: follow the skill's steps for gathering and reviewing only. Do not bring any branch up to date, plan rounds, draft or post anything, or ask the reviewer a question. Return the findings as a list, each with its file, its kind, and one sentence.

The subagent must not be given the pull request's address or number, and must not have tools that could read it. If it can open the live pull request, it can read the answers.

If you cannot start subagents here, stop and tell the maintainer. Replays run in this conversation would see the record, and the grade would mean nothing.

## 4. Compare

For each case, match what the three replays raised against the rows from step 1.

Two findings match when they point at the same problem in the same place, whatever the wording. A replay that says a helper was copied matches a record row that says the same function duplicates an existing one. A replay that names the same file for a different problem does not match. When you are unsure, do not count it as a match. List it under "Uncertain matches" with both texts, for the maintainer to judge.

Then, for each row the skill was expected to raise:

- **Found:** all three replays raised it.
- **Unsteady:** one or two did.
- **Missed:** none did.

For each row the skill was expected to stay quiet on:

- **Quiet:** no replay raised it.
- **Raised again:** at least one did. Say how many.

Anything a replay raised that matches no row goes under **Not in the record**, with how many replays raised it. Do not score it. It may be noise, or it may be something real that nobody saw at the time. The record cannot tell which, and neither can you.

## 5. Write the report

One file, in this shape and this order. Keep the headings and the words for each result exactly as written, so two reports can be compared.

```markdown
# Review eval

- Skill graded: <label>
- Date: <date>
- Cases: <usable> of <given>. Replays per case: 3.
- Limits: round 1 only. Pull request bodies are as they stand today, with boxes unticked.

## Totals

| Expected to raise | Found | Unsteady | Missed |
|---|---|---|---|
| <n> | <n> | <n> | <n> |

| Expected to stay quiet | Quiet | Raised again |
|---|---|---|
| <n> | <n> | <n> |

Not in the record: <n> findings across <n> cases.

## By case

| Case | Found | Unsteady | Missed | Raised again | Not in the record |
|---|---|---|---|---|---|

## Missed

## Unsteady

## Raised again

## Not in the record

## Uncertain matches

## Cases not used
```

Under **Missed**, **Unsteady** and **Raised again**, one line for each finding: the case, the finding as the record words it, its kind, and who raised it first. For Unsteady and Raised again, how many of the three replays raised it.

Then tell the maintainer, in a few sentences, what stands out: a kind of finding that is missed in several cases, or one that is unsteady in most. Say what you see. Do not say whether the skill is good enough to roll out. There is no pass mark, and that decision is theirs.

## Notes

- **Unsteady findings point at vague instructions.** A finding the skill raises one time in three is usually one its text does not clearly ask for. They are often a better guide to what to change in the skill than the misses are.
- **Compare two reports only when they used the same cases.** If the case list changed between two runs, say so before the maintainer reads one against the other.
- **Do not tune the skill to the cases.** If the maintainer asks what to change, propose a change to what the skill asks for in general. A sentence added so that one case passes will not help the next story.
- **The report names the team's pull requests.** It stays with the case list. Do not post it anywhere.

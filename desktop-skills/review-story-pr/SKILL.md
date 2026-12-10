---
name: review-story-pr
description: Review an agent-built pull request when accepting a Linear story, in throttled Request Changes rounds. Use this whenever someone wants to accept, review or sign off a story (e.g. "let's work on accepting PROJ-101", "review the PR for this story", "round 2 is back", "the agents pushed their fixes"). Covers reading the story and its acceptance criteria, reviewing the diff for correctness, duplication and naming, drafting inline and overall review comments as a pending GitHub review, checking each round the agents push, resolving accepted threads and ticking acceptance-criterion boxes in the PR body, naming the tests worth running and reporting what was run, and leaving a review record on the PR each time something is decided.
---

# Review a story PR

The specialist builds a Linear story and opens one PR into the epic branch. The reviewer accepts the story by reviewing that PR on GitHub. The code usually works when it arrives. The job is to make it correct first and better second, without big rewrites, and to record acceptance as you go. The user submits every review themselves. You draft, set it up and verify, and you leave a record on the PR of what was found and what the reviewer decided.

## What the pipeline does, and why rounds stay small

These rules come from the dispatch code, not from convention. If that code changes, this skill needs a matching pass.

- **What starts a round.** A **Request changes** review from anyone with write access to the repository dispatches the specialist again, at the same story, branch and PR. It takes a newer, unactioned review, not the review state. See `dispatch-worker/README.md`, "Revision rounds".
- **The cap.** There are **3 rounds per PR**: `REVISION_ROUND_CAP` in `dispatch-worker/src/workflows/dispatch-story-workflow.ts`. After the third, a further Request changes dispatches nothing.
- **The budget per round.** Each round gets **25 turns**: `REVISION_MAX_TURNS` in the same file. This is a scope fence, not a target. Feedback that won't fit was a story change, not a review comment. This is why every round has to be small.
- **How the specialist answers.** It reads the review, its own completion report and the PR's criteria trace before touching code. It answers each comment in one of four ways: apply it, decline it as out of scope, push back because it contradicts a recorded decision, or recommend closing the PR because it's too large. It replies in the thread each comment was left in. See `agents/specialist.md`, "A revision round". A comment that contradicts its report gets pushed back, so read the report first.
- **What it never does.** It never resolves a conversation and never moves a checkbox. The criteria trace in the PR body is an unticked task list, and **the tick is the human's record that the criterion holds**. Thread resolution and ticking are yours, in step 8.
- **The app's own notices.** The app posts notices on the PR for round started, round finished with the count remaining, rounds used up, and round failed. They come from `dispatch-worker/src/workflows/revision-notices.ts`, and they never say what changed. The specialist's thread replies say what changed. A failed round moves the story back to Todo, and nothing further runs on that PR.

## Tools: connectors first, CLI as fallback

Use whatever connectors the session has, and fall back to the command line for anything they can't do. Check what's available before step 1. A connector's tools may be listed only by name until you load them, so search for them rather than assuming they're missing.

- **Linear:** use the Linear connector to read the issue and its comments. In step 8 it also changes the lines of the story an accepted departure no longer matches. If there's no connector, ask the user to paste the story and the agent's completion comment. Don't guess at the criteria.
- **GitHub:** if a GitHub connector is available, use it to read the PR, its diff, files, reviews and comments. Also use it to create the pending review, add inline comments to it, and edit the PR body. For example, the official GitHub server has `pull_request_read`, `pull_request_review_write` and `add_comment_to_pending_review`. Tool names vary between servers, so match on what each tool does.
- **The `gh` CLI covers the rest.** Use it when there's no GitHub connector, when a connector call fails, or for steps a connector usually lacks:
  - resolving review threads, which needs the GraphQL `resolveReviewThread` mutation
  - checking pending comment anchors through `position` and `diff_hunk`
  - reading files at a commit with line numbers, through `git show`

  `references/github.md` has the exact commands for every step, so read it whenever you use the CLI.

If neither a GitHub connector nor an authenticated `gh` is available, say so, and give the user the drafted comments with file, line range and body, so they can add them by hand.

Whichever route you use, the rules below don't change:
- The review stays pending until the user submits it.
- Every anchor is verified.
- The overall comment is handed over as Markdown to paste.

## The review record

What you propose and what the reviewer decides are otherwise lost when the session ends. Only the comments that were submitted survive, and a story accepted with no changes leaves nothing behind. So at three moments you post one comment on the PR that says what was found, what the reviewer decided and why.

| Moment | When to post | Heading |
|---|---|---|
| A round is submitted | Step 6, once the review is confirmed as sent | `## Review record: round N submitted` |
| A round comes back | Step 7, once the reviewer accepts your report | `## Review record: round N returned` |
| The story is accepted | Step 8, after the ticks | `## Review record: accepted` |

A story that needs no changes gets the third record only.

**Rules for every record**

- **Write it from the conversation.** The reviewer has already said what they want and why. Don't ask them to restate it. Ask only when a reason is missing: "You dropped the rename. Why?"
- **Record decisions, never open questions.** Nothing is posted before the reviewer has decided.
- **Post it under an approval the reviewer already gives.** Show each record beside the thing they are approving anyway: the draft, your report, the ticks. Don't ask a second time.
- **Start with the marker line,** then the heading: `<!-- review-record:v1 kind=round-submitted round=1 commit=<head-sha> -->`. `kind` is `round-submitted`, `round-returned` or `accepted`. `round` is the round the record is about; on the accepted record it is the number of rounds used, `0` when there were none. `commit` is the head commit the decisions were made against.
- **Keep the headings, the marker and the outcome words exactly as written here.** The records are read across an epic's stories when the epic is closed, and they can only be counted if they match.
- **Don't reconstruct what you didn't see.** If an earlier moment's record is missing, for example because a session ended first, say so in the next record and carry on.

**Round submitted.** One row for every finding from step 3, and one for anything the reviewer raised themselves:

| Finding | Kind | Raised by | Outcome | Why |
|---|---|---|---|---|
| One line, with the file | acceptance criterion, correctness, departure, duplication or naming | skill or reviewer | one of the six below | the reviewer's reason, in a sentence |

The outcomes:

- **Sent:** it is in this round's review.
- **Later round:** it is planned for a later round.
- **Wrong:** you misread the code.
- **Intentional:** the code is that way on purpose.
- **Not worth a round:** it is true, and the reviewer dropped it.
- **Outside the story:** it is true and worth fixing, but it is not this story's to fix. It goes somewhere it will be picked up: a story filed through `ad-hoc-story-creation`, or a comment on the epic. Offer both; the reviewer chooses, and nothing is filed without their word. The record links to whichever was made. A finding the reviewer wants fixed but will not file is **Not worth a round**, with that reason, never this outcome with nothing behind it.

Under the table, add the **What was run** block as it stood at this commit.

When the reviewer chose between fixes, add a **Choices** list under the table. For each: the finding, the options that were on the table, the one chosen and why. This is the decision an unrecorded review loses first.

**Round returned.** One row for each ask of that round:

| Ask | Specialist's answer | Result | Why |
|---|---|---|---|
| As numbered in the review | applied, declined, pushed back or recommended closing | Accepted, Carried to next round or Dropped | a sentence, when the result isn't Accepted |

**Accepted.** In this order:

- the commit accepted and the state of CI on it;
- the **What was run** block, and **Accepted with failing tests** when there are any;
- each acceptance criterion, and whether it was checked by reading the code and its test or by running it;
- the rounds used;
- anything still marked **Later round**, with its final outcome;
- **Not sent:** every finding from step 3 that no round carried, one line each, with its kind, its outcome (**Wrong**, **Intentional**, **Not worth a round** or **Outside the story**, with its link) and the reviewer's reason. A departure from the story accepted as is goes here too. For each one, say whether the story's text was changed and quote the new line, or say why it was left as it is. When no round was needed, this is the only place those findings are kept.

## What was run

Alongside your findings, report two facts about the story. They are what a reviewer needs in order to know what their acceptance rests on.

**1. What was run, by whom, and the result.** The specialist cannot run every level of test everywhere, and a reviewer usually runs only some of the tests. So:

- **Always name the tests worth running for this story:** the tests it added, the existing tests that exercise the code it changed, and any level the specialist reported as not run. Ask the reviewer to run them. They decide. Record what they chose not to run, and why.
- **Every result states its scope and its source:** the new tests, related existing tests, or the full suite; run by the specialist, the reviewer or CI; and against which commit. "All passing" with no scope is not a result.
- **A CI run on the commit counts as a run.** Read its counts from the job's log, not only its status, and name any test that passed only on a retry, and whether the story added it. A green check can hide a flaky test. Compare what CI ran with the specialist's **Not run** list, and say which of those items it covered.
- **Not run is a result too.** Say plainly which tests were written and have never been executed, and why.
- **Every run the reviewer makes gets a screenshot,** passing or not. They add it to the pull request and the record points to it. You record the counts as text beside it.
- **Anything less than every test passing needs a reason before the story is accepted.** Name the tests that failed and give the reviewer's reason in a sentence. These are carried forward and checked again when the epic is closed.

**2. Whether any existing test was modified or deleted.** Work this out from the diff yourself. Don't rely on the specialist's report for it. List each one, and say what changed in it. A test changed so that it passes is the one edit where the author's interest and the project's diverge, so the reviewer should always see it.

**In the record.** The round-submitted and accepted records each carry a **What was run** block: the commit, each run with its scope, source and counts, anything not run, and the existing tests modified or deleted. The accepted record also carries **Accepted with failing tests** when there are any: each test, and the reason.

## 1. Gather

- **Read the Linear issue:** description, numbered acceptance criteria, fringe cases, scope boundary and references. Also read its comments, especially the agent's completion comment, which maps each criterion to code and tests, and ends with its **Questions and assumptions**. The PR is in the issue's attachments.
- **Read the PR:** its base and head branches, CI status, and its body. The body lists each acceptance criterion as a checkbox, with the agent's evidence under it. After the criteria it has two sections from the specialist: **Testing** (what it ran, and what it wrote and could not run) and **Risk** (the specific things about this change a reviewer should look at first). If either section is missing, say so and work from the completion comment.
- **Read the diff:** read the non-test source diff in full. For tests, list the test names, and read a test body only when you need to know what it asserts.
- **Read the cited rules:** read the parts of the repo's conventions and ADRs that the story cites, such as error codes, data access and logging.
- **Read what was run:** what the specialist ran and what it could not, from the pull request's Testing section (see "What was run").

Don't claim what a test asserts from its name alone. Read it first.

## 2. Bring the story branch up to date with its epic

Do this before reviewing, and again before planning each later round. Sibling stories developed alongside this one keep merging into the epic branch. A story branch that falls behind gets reviewed against stale code. Worse, a round gets spent on the specialist catching up, which is mechanical work that doesn't need one of the three.

**Check how far behind it is.** The epic branch is the PR's base.

```bash
gh api repos/OWNER/REPO/compare/<base>...<head-branch> --jq '{behind_by, ahead_by}'
gh api repos/OWNER/REPO/pulls/N --jq '{mergeable, mergeable_state}'
```

If `behind_by` is 0, say so in one line and carry on. Otherwise, stop and suggest the user update the branch locally. Give the commits it's behind by, whether GitHub expects conflicts (`mergeable: false`, `mergeable_state: dirty`), and the commands:

```bash
git fetch origin
git switch <head-branch> && git pull --ff-only
git merge origin/<base>                   # merge, never rebase
# resolve any conflicts, then run the surface's tests (its CONVENTIONS.md says how)
git push origin <head-branch>
```

Offer to run these for the user. The push changes the PR, so run it only with their explicit OK.

**Merge, never rebase.** The specialist verifies the branch chain against real history and never rebases. A rebase and force-push would also rewrite the commits earlier reviews were anchored to: open threads go outdated, and the reviewed SHA used for the round diff stops existing.

**Conflicts or failing tests are the user's call.** If the merge needs real conflict resolution, or the surface's tests fail once the epic's changes are in, help the user work through it. The merge commit is theirs. If fixing it properly means changing the story's own code, they can make it a correctness item in the next round instead.

**Then resume, from the new head.** Wait until the user confirms the push. Re-run the compare to confirm `behind_by` is 0, take the new head SHA, and wait for CI on it. Review, anchor and stage everything against that SHA. Never stage a pending review before a sync, because the merge push would leave its anchors on an old commit.

A push doesn't start a revision round. Only a Request changes review does, so syncing costs nothing from the cap.

**In a later round** (step 7), check the specialist's round first, then sync, then plan. That keeps the round diff to the specialist's own changes. If the branch already took a merge in the middle of a round, read the specialist's commits only:

```bash
git log --no-merges -p <reviewed-sha>..origin/<head-branch>
```

## 3. Review

Start with the pull request's **Risk** section. Read each item it names in the diff before anything else, and say what you found there. It lists the risks the specialist could see, so it is where to start, not where to stop.

Then check, in this order:

1. **Acceptance criteria.** For each criterion, find the code and a test that proves it.
2. **Correctness.** Look for races, wrong status codes or problem types for edge cases, and missing clean-up. Write each finding as a concrete failure scenario: these steps lead to this wrong result.
3. **Departures from the story or conventions.** Present each as a decision for the user, not as a bug. The code often has a good reason. When the user accepts one that changes what a requirement, acceptance criterion or fringe case in the story says, draft the new wording of that line too. It is applied in step 8.
4. **Duplication.** Compare against existing code, not just within the diff, because agents often copy a helper from a neighbouring resource. Also look for work-arounds that belong in a shared helper, near-duplicate types and unused fields.
5. **Naming and readability.** Present naming as a table: current name, problem, suggestion.
6. **What was run.** Name the tests worth running for this story and ask the reviewer to run them. Work out from the diff whether any existing test was modified or deleted. Report both facts.

Before suggesting a fix, check it against the existing tests. An obvious fix can break a valid test, and the suggestion then needs refining. Before suggesting a rename, check the surrounding code. Consistency with existing names beats a locally better name.

Bring the specialist's **Questions and assumptions** to the reviewer with the findings, each in a line, with your view. A question about what a surface's `CONVENTIONS.md` should say is the architect's to answer: say so, and suggest the reviewer passes it on. Never edit a conventions file from this skill.

Report briefly what's good too, and whether you'd accept the PR as is. If the reviewer accepts it with no changes, go to step 8. The accepted record is then the only record this PR gets.

## 4. Plan the rounds

Treat the 3 rounds as a **priority queue, not a schedule**:

- **Round 1:** correctness only.
- **Planned after that:** duplication, then naming and types.
- **Before each later round,** check the last one. If the specialist got something wrong, fixing it comes first. Use any remaining room for the next planned batch.
- **Never spend a round on catching up with the epic branch.** Step 2 handles that before any round is planned.
- **The lowest-value batch is dropped first.** Usually that's naming.
- **The last round should contain only zero-risk changes,** such as renames and type tidying. Nothing can fix a mistake made in it.

Name what you drop and what you accept as is. Drop readability preferences that aren't worth a round.

Show the plan to the user before drafting. They may reorder it or cut it.

## 5. Draft a round

**Inline comments:**
- Anchor each to an exact file and line range at the PR's current head commit.
- Start each with **Required.**
- Say what's wrong and why, in a sentence or two. Include a code snippet when the fix is short.
- Name the test to add, such as a unit test asserting that a call is not made.
- When the specialist asked a question in a thread, answer it in the next round's comment on the same code.

**Overall comment:**
- Open with thanks and one line on the previous round, if there was one.
- List this round's asks as a numbered list.
- Say "Please keep this change to those items and their tests."
- Note any departure from the story you're accepting as is.

Show the draft to the user, with the round-submitted record beside it (see "The review record"). Their approval of the draft covers the record. Post nothing without their approval.

## 6. Set it up for the user to submit

- **Confirm the head hasn't moved** since you anchored. If anything was pushed, including a sync merge, re-anchor first.
- **Create a pending review** with the inline comments and the overall body (`references/github.md`, "Create a pending review"). With no `event`, only the user sees it.
- **Verify every anchor.** While a review is pending, `line` reads null, so check that each comment's `position` and the last line of its `diff_hunk` match the intended code.
- **Hand over the overall comment.** GitHub's **Finish your review** box does not load the pending review's body. Give the overall comment as a raw Markdown code block for the user to paste.
- **The user submits.** They paste the comment, choose **Request changes** and submit.
- **Confirm it went out.** The review state should be `CHANGES_REQUESTED`. If the user says they submitted but the threads still read pending, tell them.
- **Post the round-submitted record.** Only after the review is confirmed as sent, and with the head commit it was anchored to (`references/github.md`, "Post a review record").

## 7. Check what comes back

When the user says the round is back:

- Fetch the new commits, the diff since the reviewed commit, CI status, the specialist's replies on each thread and on the PR, and the app's latest notice. The specialist's replies usually name the criteria they touched.
- If the notice says the round **failed**, stop. The story is back in Todo and no more rounds will run on this PR. Tell the user.
- Check **only that round's asks**: is each one done correctly, with its test? Did the change stay in scope?
- Handle answers other than "applied":
  - If the specialist declined a comment as out of scope, or pushed back citing a decision from its report, put its reason in front of the user and let them decide. Either accept it, or carry it into the next round.
  - If it recommended closing the PR, treat that as a sign the story was mis-shaped, and raise it with the user rather than pressing on.
- If you said something wrong in the last round, such as what a test asserted, say so plainly.
- Report in a table: ask, then result. Show the round-returned record with it, and post that record once the reviewer accepts the report. They accept it by telling you what to do next.
- Then bring the branch up to date with its epic (step 2) before recommending the next round's contents, or approval. Siblings may have merged while the round ran.

## 8. Mark acceptance

Acceptance is recorded in two places on the PR:

- **Review threads:** resolve each thread whose ask is verified. Leave a thread open if its ask isn't done, and make it the first item of the next round.
- **Criterion checkboxes in the PR body:** tick a criterion only when its code and tests are verified and no planned round will touch it. The specialist marks criteria a round changed as *(Touched in round N)*. Untick a ticked criterion that a round touches, and recheck it when the round comes back.

Do both only after CI passes on the new head, and with the user's OK. Ask once per round: "Resolve these threads and tick these criteria?" When ticking, change only the checkbox lines. Diff the body before and after to make sure.

When the last criterion is ticked, post the accepted record. Show it with that final question, so the one OK covers the ticks and the record.

**Then bring the story's text into line with what was accepted.** A departure the reviewer accepted as is still leaves the story saying the old thing, and the next reader of the story — the epic close, a story that builds on this one, someone new to the epic — finds a requirement the code doesn't meet. So the same final question also covers the new wording you drafted in step 3 for each such line. With the user's OK, after the accepted record is posted:

- change only those lines of the Linear story;
- under each changed line, add one line that keeps the old wording: `Changed at acceptance. It said: "<the old line>". See the review record, <link to the accepted record>.`;
- read the story before and after, and diff the two, as for the PR body. Nothing else in it may move.

The story's text is the human's. The specialist never edits it, and you change it only with this OK. A departure the story shouldn't take on, for example one a later story will undo, is left as it is, with the reason in the accepted record. With no Linear connector, give the user the new lines to paste.

The PR is ready to approve when every box is ticked, every thread is resolved and CI is green. If any test the reviewer or the specialist ran is failing, it also needs the reviewer's reason on record first. Approving, squash-merging the story into its epic branch and moving the Linear issue to Done are the user's steps. Remind them, but don't do these steps yourself.

## Notes

- The app's "Revision round N of 3 — finished" notice puts the round count on the PR. Read it from there rather than tracking it yourself.
- The app's "No revision rounds remaining" notice says that using all 3 rounds usually means a mis-shaped story. That doesn't apply when the later rounds were planned improvements.
- Anything you drop is gone for this PR. If it's worth keeping, say it can become its own story. Either way it stays in the review record, with the reviewer's reason.
- The review record is for people as well as for counting. Keep each row to one line and each reason to one sentence.

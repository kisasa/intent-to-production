# GitHub commands for story PR reviews

Replace `OWNER/REPO` and `N` (the PR number) throughout. These commands use `gh` authenticated as the reviewer.

Every command here calls GitHub's REST API through `gh api`, except the two for review threads. `gh pr view`, `gh pr checks`, `gh pr edit` and `gh pr comment` all go through GitHub's GraphQL API, which some environments block, so they are not used. Resolving a thread has no REST equivalent: if GraphQL is blocked, say so and ask the user to resolve the threads on GitHub.

## PR overview

```bash
gh api repos/OWNER/REPO/pulls/N --jq '{title, state, base: .base.ref, head: .head.ref, head_sha: .head.sha, mergeable, mergeable_state}'
gh api repos/OWNER/REPO/pulls/N/files --paginate --jq '.[] | {filename, status, additions, deletions}'
gh api repos/OWNER/REPO/commits/<head-sha>/check-runs --jq '.check_runs[] | {id, name, status, conclusion}'
```

A check is still running while its `status` is not `completed`. `mergeable` is `null` until GitHub has worked it out; ask again a few seconds later. `mergeable_state: dirty` means the merge has conflicts.

## Read a CI job's log

A green check says nothing about counts or retries, so read the log (see "What was run" in the skill). For a GitHub Actions check, the check run's `id` above is the job id:

```bash
gh api --allow-escape-sequences repos/OWNER/REPO/actions/jobs/<job-id>/logs \
  | sed -E 's/\x1b\[[0-9;]*[A-Za-z]//g' > job.log
grep -nE 'passed|failed|skipped|retr(y|ied)|flaky' job.log
```

The words a test runner uses for counts and retries vary. Read the summary lines around the matches rather than trusting the pattern.

## Diff since the last reviewed commit

```bash
git fetch -q origin
git log --oneline <reviewed-sha>..origin/<head-branch>
git diff <reviewed-sha> origin/<head-branch> -- . ':!*.test.ts'
```

For the first review, use the base branch with three dots: `origin/<base>...origin/<head>`.

To get exact line numbers at the head commit:

```bash
git show <head-sha>:path/to/file.ts | cat -n | sed -n '20,60p'
```

## Create a pending review

Write the review to a JSON file, then post it. With no `event` field, the review stays PENDING and only the author can see it.

```json
{
  "commit_id": "<head-sha>",
  "body": "Overall comment, as Markdown.",
  "comments": [
    {
      "path": "api/src/x.ts",
      "start_line": 24,
      "start_side": "RIGHT",
      "line": 31,
      "side": "RIGHT",
      "body": "**Required.** ..."
    }
  ]
}
```

For a single-line comment, leave out `start_line` and `start_side`.

```bash
gh api repos/OWNER/REPO/pulls/N/reviews --method POST --input review.json --jq '{id, state}'
```

## Verify anchors on a pending review

```bash
gh api repos/OWNER/REPO/pulls/N/reviews/<review-id>/comments \
  --jq '.[] | {path, position, end: (.diff_hunk | split("\n") | last)}'
```

`end` must be the last line of the intended range. `line` is null until the review is submitted.

## Confirm submission

```bash
gh api repos/OWNER/REPO/pulls/N/reviews --jq '.[] | {id, user: .user.login, state, submitted_at}'
```

## Review threads: replies and resolution

List the threads with their replies:

```bash
gh api graphql -f query='{repository(owner:"OWNER",name:"REPO"){pullRequest(number:N){reviewThreads(first:50){nodes{id isResolved path comments(first:5){nodes{author{login} body}}}}}}}' \
  --jq '.data.repository.pullRequest.reviewThreads.nodes[]'
```

If GraphQL is blocked, the replies can still be read through REST, grouped by the comment they answer. Only whether a thread is resolved is missing:

```bash
gh api repos/OWNER/REPO/pulls/N/comments --paginate \
  --jq '.[] | {id, in_reply_to_id, path, user: .user.login, body}'
```

Resolve one thread:

```bash
gh api graphql -f query='mutation{resolveReviewThread(input:{threadId:"PRRT_..."}){thread{isResolved}}}'
```

## Tick acceptance-criterion boxes

The body lists criteria as `- [ ] **<n>. ...**`. Change only the lines for the chosen criteria, and diff before posting:

```bash
gh api repos/OWNER/REPO/pulls/N --jq .body > body.md
sed -E 's/^- \[ \] \*\*(3|4|7)\. /- [x] **\1. /' body.md > body-new.md
diff body.md body-new.md
gh api repos/OWNER/REPO/pulls/N --method PATCH -F body=@body-new.md --jq .html_url
gh api repos/OWNER/REPO/pulls/N --jq .body | grep -E '^- \[.\] \*\*[0-9]+\.'
```

To untick, swap the pattern: `s/^- \[x\] \*\*(4)\. /- [ ] **\1. /`.

## Post a review record

Write the record to a file and post it as an ordinary PR comment. The first line is the marker, the second the heading.

```bash
gh api repos/OWNER/REPO/pulls/N --jq .head.sha      # the commit for the marker
gh api repos/OWNER/REPO/issues/N/comments -F body=@record.md --jq .html_url
```

To see which records a PR already has:

```bash
gh api repos/OWNER/REPO/issues/N/comments --paginate \
  --jq '.[] | select(.body | startswith("<!-- review-record:")) | {created_at, marker: (.body | split("\n")[0])}'
```

/**
 * Mechanical branch creation — "matching a tracker's gitBranchName field to a
 * git operation is mechanical, not the specialist's judgment to make... it's
 * the app's job." Reads the epic branch's current commit sha via the GitHub
 * REST API and creates the story branch ref from it. Never rebases or
 * re-parents an existing branch — if the story branch already exists, this
 * is idempotent (a retried activity attempt isn't an error), but it never
 * moves an existing ref, since a human or a previous attempt may already be
 * building on it.
 *
 * Only `github` is supported as a repo-base host for now — GitHub Enterprise
 * or another host would need a different API base URL, not built until an
 * actual engagement needs one.
 *
 * Retry classification matters here (Temporal retries a thrown activity by
 * default, generously): a 4xx from GitHub — an unsupported host, a missing
 * epic branch, a malformed create request — won't change on an identical
 * retry, so those throw `ApplicationFailure.nonRetryable`. A 5xx or a
 * network-level failure might be transient, so those throw a plain `Error`
 * and stay retryable.
 */

import { ApplicationFailure } from "@temporalio/activity";
import { githubRequest, isClientError } from "../github-request.js";
import type { RepoBase } from "./resolve-surfaces.js";

interface GitHubRefResponse {
  object: { sha: string };
}

export interface CreateStoryBranchInput {
  readonly repoBase: RepoBase;
  readonly epicBranch: string;
  readonly storyBranch: string;
}

/** The branches the dispatch works on, which may differ from the tracker's current names. */
export interface ResolvedBranches {
  readonly epicBranch: string;
  readonly storyBranch: string;
}

interface GitHubMatchingRef {
  ref: string;
}

// The tracker builds an issue's branch name from its identifier and its
// current title, so a rename changes the name while the branch cut under the
// old one stays where it was. Observed 2026-12-09: an epic renamed after its
// branch was cut failed every story dispatch under it with a 404, until the
// title was changed back. The identifier never changes, and leads the name's
// last segment ("proj-10-refunds", or "user/proj-10-refunds").
const IDENTIFIER_PREFIX = /^(.*?(?:^|\/)[a-z][a-z0-9]*-\d+-)/i;

/**
 * The one existing branch for the same issue as `name`, found by the name's
 * identifier prefix. Null when the name carries no identifier or no branch
 * has it. Several is an error that names them: which one is meant is a
 * person's call, never a guess.
 */
async function findBranchByIdentifier(githubToken: string, repoBase: RepoBase, name: string): Promise<string | null> {
  const prefix = IDENTIFIER_PREFIX.exec(name)?.[1];
  if (!prefix) return null;
  const result = await githubRequest<GitHubMatchingRef[]>(
    githubToken,
    "GET",
    `/repos/${repoBase.org}/${repoBase.repo}/git/matching-refs/heads/${prefix.split("/").map(encodeURIComponent).join("/")}`,
  );
  if (result.status !== 200) {
    const message = `Could not list branches starting "${prefix}" in ${repoBase.org}/${repoBase.repo}: GitHub returned ${result.status}`;
    if (isClientError(result.status)) throw ApplicationFailure.nonRetryable(message, "BranchLookupFailed");
    throw new Error(message);
  }
  const names = result.json.map((r) => r.ref.replace(/^refs\/heads\//, ""));
  if (names.length === 0) return null;
  if (names.length > 1) {
    throw ApplicationFailure.nonRetryable(
      `The tracker's branch name "${name}" is not in ${repoBase.org}/${repoBase.repo}, and ${names.length} branches carry its ` +
        `identifier: ${names.join(", ")}. Delete the ones not in use, or rename the issue so its branch name matches one.`,
      "AmbiguousBranch",
    );
  }
  return names[0] as string;
}

async function branchExists(githubToken: string, repoBase: RepoBase, name: string): Promise<boolean> {
  const result = await githubRequest<unknown>(
    githubToken,
    "GET",
    `/repos/${repoBase.org}/${repoBase.repo}/git/ref/heads/${encodeURIComponent(name)}`,
  );
  if (result.status === 200) return true;
  if (result.status === 404) return false;
  const message = `Could not read branch "${name}" in ${repoBase.org}/${repoBase.repo}: GitHub returned ${result.status}`;
  if (isClientError(result.status)) throw ApplicationFailure.nonRetryable(message, "BranchUnreadable");
  throw new Error(message);
}

/**
 * Creates the story branch off the epic branch and returns the names the rest
 * of the dispatch must use. Either branch may sit under an older name than the
 * tracker's, after a rename; each is found by its identifier when its current
 * name isn't there.
 */
export async function createStoryBranch(githubToken: string, input: CreateStoryBranchInput): Promise<ResolvedBranches> {
  if (input.repoBase.host !== "github") {
    throw ApplicationFailure.nonRetryable(
      `Unsupported repo-base host "${input.repoBase.host}" — only "github" is supported today`,
      "UnsupportedRepoHost",
    );
  }

  const owner = input.repoBase.org;
  const repo = input.repoBase.repo;

  let epicBranch = input.epicBranch;
  let epicRef = await readRef(githubToken, input.repoBase, epicBranch);
  if (epicRef.status === 404) {
    const renamedFrom = await findBranchByIdentifier(githubToken, input.repoBase, epicBranch);
    if (renamedFrom) {
      epicBranch = renamedFrom;
      epicRef = await readRef(githubToken, input.repoBase, epicBranch);
    }
  }
  if (epicRef.status !== 200) {
    const message =
      `Could not read epic branch "${input.epicBranch}" in ${owner}/${repo}: GitHub returned ${epicRef.status}` +
      (epicRef.status === 404 ? ", and no branch carries the epic's identifier" : "");
    if (isClientError(epicRef.status)) throw ApplicationFailure.nonRetryable(message, "EpicBranchUnreadable");
    throw new Error(message);
  }

  // A story branch already cut under an older name is the story's branch: the
  // abandoned-work check below runs on it, as on any branch that exists.
  let storyBranch = input.storyBranch;
  if (!(await branchExists(githubToken, input.repoBase, storyBranch))) {
    const renamedFrom = await findBranchByIdentifier(githubToken, input.repoBase, storyBranch);
    if (renamedFrom) storyBranch = renamedFrom;
  }
  const resolved: ResolvedBranches = { epicBranch: epicBranch, storyBranch: storyBranch };

  const createResult = await githubRequest<{ message?: string }>(githubToken, "POST", `/repos/${owner}/${repo}/git/refs`, {
    ref: `refs/heads/${storyBranch}`,
    sha: epicRef.json.object.sha,
  });

  const alreadyExists = createResult.status === 422 && /already exists/i.test(createResult.json.message ?? "");
  if (createResult.status !== 201 && !alreadyExists) {
    const message =
      `Could not create story branch "${storyBranch}" in ${owner}/${repo}: ` +
      `GitHub returned ${createResult.status} (${createResult.json.message ?? "no message"})`;
    if (isClientError(createResult.status)) throw ApplicationFailure.nonRetryable(message, "StoryBranchCreateFailed");
    throw new Error(message);
  }

  if (alreadyExists) {
    await refuseAbandonedWork(githubToken, { repoBase: input.repoBase, ...resolved });
  }
  return resolved;
}

function readRef(githubToken: string, repoBase: RepoBase, name: string) {
  return githubRequest<GitHubRefResponse>(
    githubToken,
    "GET",
    `/repos/${repoBase.org}/${repoBase.repo}/git/ref/heads/${encodeURIComponent(name)}`,
  );
}

interface GitHubCompareResponse {
  ahead_by: number;
}

/**
 * A re-dispatch is a fresh start, so it refuses to build on the leftovers of
 * an earlier attempt.
 *
 * The reachable path is the one the specialist recommends when feedback is
 * too large for a revision round: close the PR, reshape the story, run it
 * again. Closing a PR does not delete its branch, so without this the next
 * specialist silently starts on top of work everyone has already agreed to
 * abandon — and code generation is immutable by intent: a new run regenerates
 * rather than inherits.
 *
 * **"Already exists" is not the test — carrying its own commits is.** The
 * epic branch moves forward as sibling stories merge, so a story branch cut
 * an hour ago legitimately points at an older epic sha while containing no
 * work of its own. Comparing heads would refuse that perfectly good branch.
 * `ahead_by` from the compare endpoint answers the question actually being
 * asked: does this branch carry commits the epic branch does not have.
 *
 * Only reached on a first dispatch. Revision rounds reuse the branch and the
 * PR deliberately, and the workflow never calls this activity again inside
 * its revision loop — if that ever changes, this refusal fires on round two.
 *
 * Nothing is deleted here. An agent never destroys commits; the message names
 * the remedy so the human's fix is one command rather than a puzzle.
 */
async function refuseAbandonedWork(githubToken: string, input: CreateStoryBranchInput): Promise<void> {
  const owner = input.repoBase.org;
  const repo = input.repoBase.repo;
  const comparison = await githubRequest<GitHubCompareResponse>(
    githubToken,
    "GET",
    `/repos/${owner}/${repo}/compare/${encodeURIComponent(input.epicBranch)}...${encodeURIComponent(input.storyBranch)}`,
  );

  // An unreadable comparison is not evidence of abandoned work. Dispatch
  // proceeds rather than blocking a story on a transient GitHub read — the
  // specialist's own branch-chain verification is the backstop.
  if (comparison.status !== 200) return;
  if (comparison.json.ahead_by === 0) return;

  throw ApplicationFailure.nonRetryable(
    `Story branch "${input.storyBranch}" already carries ${comparison.json.ahead_by} commit(s) that are not on ` +
      `"${input.epicBranch}" — work from an earlier dispatch that was abandoned rather than merged. ` +
      `A re-dispatch is a fresh start and will not build on it. Delete the branch ` +
      `(git push origin --delete ${input.storyBranch}) and move the story into In Progress again.`,
    "StoryBranchCarriesAbandonedWork",
  );
}

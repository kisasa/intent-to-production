import { describe, it, expect, vi, afterEach } from "vitest";
import { createStoryBranch } from "./create-story-branch.js";

const REPO_BASE = { host: "github", org: "example-org", repo: "example-api", ref: "main" };
const INPUT = {
  repoBase: REPO_BASE,
  epicBranch: "proj-10-refunds",
  storyBranch: "proj-101-refund-endpoint",
};

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status: status, headers: { "content-type": "application/json" } });
}

/**
 * Routes by URL rather than by call order: the abandoned-work check only
 * fires on one of the two create outcomes, so a positional stub would bake
 * the very control flow under test into the fixture.
 */
interface GitHubRoutes {
  readonly epicRef?: Response;
  readonly create?: Response;
  readonly compare?: Response;
  /** Branches that exist, besides the epic branch under the tracker's name. */
  readonly branches?: string[];
}

function stubGitHub(routes: GitHubRoutes) {
  const calls: string[] = [];
  const branches = routes.branches ?? [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      calls.push(init?.method === "POST" ? `POST ${url}` : url);
      const refName = /\/git\/ref\/heads\/(.+)$/.exec(url)?.[1];
      if (refName !== undefined) {
        const name = decodeURIComponent(refName);
        if (name === INPUT.epicBranch) return routes.epicRef ?? jsonResponse(200, { object: { sha: "epicsha" } });
        return branches.includes(name) ? jsonResponse(200, { object: { sha: "othersha" } }) : jsonResponse(404, {});
      }
      const prefix = /\/git\/matching-refs\/heads\/(.+)$/.exec(url)?.[1];
      if (prefix !== undefined) {
        const p = decodeURIComponent(prefix);
        return jsonResponse(200, branches.filter((b) => b.startsWith(p)).map((b) => ({ ref: `refs/heads/${b}` })));
      }
      if (url.includes("/git/refs")) return routes.create ?? jsonResponse(201, {});
      if (url.includes("/compare/")) return routes.compare ?? jsonResponse(200, { ahead_by: 0 });
      throw new Error(`unexpected request to ${url}`);
    }),
  );
  return calls;
}

const TRACKER_NAMES = { epicBranch: INPUT.epicBranch, storyBranch: INPUT.storyBranch };

describe("createStoryBranch", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("rejects an unsupported repo-base host before making any request", async () => {
    await expect(
      createStoryBranch("gh-token", {
        repoBase: { host: "gitlab", org: "example-org", repo: "example-api", ref: "main" },
        epicBranch: "proj-10-refunds",
        storyBranch: "proj-101-refund-endpoint",
      }),
    ).rejects.toThrow(/Unsupported repo-base host "gitlab"/);
  });

  it("creates the branch and never compares when it did not already exist", async () => {
    const calls = stubGitHub({ create: jsonResponse(201, {}) });

    await createStoryBranch("gh-token", INPUT);

    expect(calls.some((url) => url.includes("/compare/"))).toBe(false);
  });

  it("stays idempotent when the branch exists but carries no work of its own", async () => {
    // The epic branch moves forward as sibling stories merge, so a story
    // branch cut an hour ago legitimately points at an older epic sha. That
    // is not abandoned work, and refusing it would block a healthy retry.
    stubGitHub({
      create: jsonResponse(422, { message: "Reference already exists" }),
      compare: jsonResponse(200, { ahead_by: 0 }),
    });

    await expect(createStoryBranch("gh-token", INPUT)).resolves.toEqual(TRACKER_NAMES);
  });

  it("refuses to build on a branch still carrying an earlier attempt's commits, and names the remedy", async () => {
    stubGitHub({
      create: jsonResponse(422, { message: "Reference already exists" }),
      compare: jsonResponse(200, { ahead_by: 3 }),
    });

    await expect(createStoryBranch("gh-token", INPUT)).rejects.toThrow(
      /already carries 3 commit\(s\).*git push origin --delete proj-101-refund-endpoint/s,
    );
  });

  it("proceeds rather than blocking the story when the comparison cannot be read", async () => {
    // An unreadable comparison is not evidence of abandoned work, and the
    // specialist's own branch-chain verification is still downstream.
    stubGitHub({
      create: jsonResponse(422, { message: "Reference already exists" }),
      compare: jsonResponse(500, {}),
    });

    await expect(createStoryBranch("gh-token", INPUT)).resolves.toEqual(TRACKER_NAMES);
  });

  describe("after a rename", () => {
    // The tracker rebuilds a branch name from the issue's current title, so a
    // rename moves the name while the branch cut under the old one stays put.
    // Observed 2026-12-09: an epic renamed after its branch was cut failed
    // every story dispatch under it until the title was changed back.

    it("finds the epic branch under its old name by the epic's identifier", async () => {
      const calls = stubGitHub({
        epicRef: jsonResponse(404, {}),
        branches: ["proj-10-refund-flow"],
      });

      await expect(createStoryBranch("gh-token", INPUT)).resolves.toEqual({
        epicBranch: "proj-10-refund-flow",
        storyBranch: INPUT.storyBranch,
      });
      expect(calls.some((url) => url.includes("/git/matching-refs/heads/proj-10-"))).toBe(true);
    });

    it("does not take another issue whose identifier shares the digits", async () => {
      // "proj-10-" must never match "proj-101-…": the prefix ends at the dash.
      stubGitHub({ epicRef: jsonResponse(404, {}), branches: ["proj-101-refund-endpoint"] });

      await expect(createStoryBranch("gh-token", INPUT)).rejects.toThrow(
        /Could not read epic branch "proj-10-refunds".*no branch carries the epic's identifier/,
      );
    });

    it("refuses to guess when several branches carry the epic's identifier, and names them", async () => {
      stubGitHub({ epicRef: jsonResponse(404, {}), branches: ["proj-10-refund-flow", "proj-10-refunds-v2"] });

      await expect(createStoryBranch("gh-token", INPUT)).rejects.toThrow(
        /2 branches carry its identifier: proj-10-refund-flow, proj-10-refunds-v2/,
      );
    });

    it("reuses a story branch cut under the story's old name, and runs the abandoned-work check on it", async () => {
      const calls = stubGitHub({
        branches: ["proj-101-refund-api"],
        create: jsonResponse(422, { message: "Reference already exists" }),
        compare: jsonResponse(200, { ahead_by: 2 }),
      });

      await expect(createStoryBranch("gh-token", INPUT)).rejects.toThrow(
        /already carries 2 commit\(s\).*git push origin --delete proj-101-refund-api/s,
      );
      expect(calls.some((url) => url.includes("/compare/proj-10-refunds...proj-101-refund-api"))).toBe(true);
    });

    it("returns the old story branch name when it carries no work of its own", async () => {
      stubGitHub({
        branches: ["proj-101-refund-api"],
        create: jsonResponse(422, { message: "Reference already exists" }),
      });

      await expect(createStoryBranch("gh-token", INPUT)).resolves.toEqual({
        epicBranch: INPUT.epicBranch,
        storyBranch: "proj-101-refund-api",
      });
    });

    it("keeps the identifier's user prefix when the tracker's name carries one", async () => {
      const calls = stubGitHub({});

      await createStoryBranch("gh-token", { ...INPUT, storyBranch: "someone/proj-101-refund-endpoint" });

      expect(calls.some((url) => url.includes("/git/matching-refs/heads/someone/proj-101-"))).toBe(true);
    });
  });
});

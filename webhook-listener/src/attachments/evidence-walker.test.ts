import { describe, it, expect } from "vitest";
import { findIntakeRequest, walkEvidence, type WalkLimits } from "./evidence-walker.js";
import { fakeLinear, issue, silentLogger } from "./test-fakes.js";

const LIMITS: WalkLimits = { maxHops: 3, maxNodes: 40 };
const url = (key: string) => `https://linear.app/example-org/issue/${key}`;
const upload = (id: string) => ({ id: id, title: `file ${id}`, url: `https://uploads.linear.app/${id}` });

describe("walkEvidence", () => {
  it("follows a project's documents to evidence three hops out, across projects", async () => {
    // The real shape that set the depth: brief → its evidence issue → a
    // shared evidence issue → nothing further needed.
    const linear = fakeLinear({
      projects: { proj: { content: "Summary only.", documentContents: [`Evidence: ${url("PROJ-2")}`] } },
      issues: {
        "PROJ-2": issue("PROJ-2", `Shared evidence is on ${url("PROJ-1")}; scope authority is ${url("PROJ-3")}.`),
        "PROJ-1": issue("PROJ-1", "", [upload("analysis")]),
        "PROJ-3": issue("PROJ-3", `Templates: ${url("PROJ-4")}`, [], "other-project"),
        "PROJ-4": issue("PROJ-4", `Too deep: ${url("PROJ-5")}`, [upload("template")], "other-project"),
        "PROJ-5": issue("PROJ-5", "", [upload("deep")]),
      },
    });
    const { attachments: found } = await walkEvidence(linear, { kind: "project", projectId: "proj" }, LIMITS, silentLogger);
    expect(found.map((f) => [f.id, f.issueIdentifier])).toEqual([
      ["analysis", "PROJ-1"],
      ["template", "PROJ-4"],
    ]);
    expect(linear.issueLookups).not.toContain("PROJ-5");
  });

  it("starts from the intake request, so another document's evidence stays out", async () => {
    const doc = (slug: string) => `https://linear.app/example-org/document/requirements-${slug}`;
    const linear = fakeLinear({
      projects: {
        proj: { content: "", documentContents: [`Evidence: ${url("PROJ-1")}`, `Evidence: ${url("PROJ-2")}`] },
      },
      projectComments: {
        proj: [
          {
            body: `**Intake request: new requirements document** Refunds\n\nDocument: ${doc("a1b2c3d4e5f6")}\n\nAlready here: Payments (sliced).`,
            createdAt: "2026-12-10T09:00:00Z",
          },
        ],
      },
      documents: { a1b2c3d4e5f6: `Evidence: ${url("PROJ-2")}` },
      issues: {
        "PROJ-1": issue("PROJ-1", "", [upload("payments-capture")]),
        "PROJ-2": issue("PROJ-2", "", [upload("refunds-capture")]),
        "uuid-PROJ-6": issue("PROJ-6", "", [upload("design-rules")]),
      },
      designIssueIds: { proj: ["uuid-PROJ-6"] },
    });
    const { attachments: found } = await walkEvidence(linear, { kind: "project", projectId: "proj" }, LIMITS, silentLogger);
    expect(found.map((f) => f.id).sort()).toEqual(["design-rules", "refunds-capture"]);
    expect(linear.issueLookups).not.toContain("PROJ-1");
  });

  it("finds the latest intake request, however its first line is formatted", () => {
    const request = findIntakeRequest([
      { body: "## Intake request: epic\nRefund approvals", createdAt: "2026-12-01T09:00:00Z" },
      { body: "Intake request: epic\nPartial refunds", createdAt: "2026-12-09T09:00:00Z" },
      { body: "Slice map approved. Intake request: none needed", createdAt: "2026-12-10T09:00:00Z" },
    ]);
    expect(request?.body).toMatch(/Partial refunds/);
    expect(findIntakeRequest([{ body: "Kicking this off again", createdAt: "2026-12-10T09:00:00Z" }])).toBeNull();
  });

  it("includes the design issue even when nothing links to it", async () => {
    const linear = fakeLinear({
      projects: { proj: { content: "", documentContents: [] } },
      issues: { "uuid-PROJ-6": issue("PROJ-6", "", [upload("screen")]) },
      designIssueIds: { proj: ["uuid-PROJ-6"] },
    });
    const { attachments: found } = await walkEvidence(linear, { kind: "project", projectId: "proj" }, LIMITS, silentLogger);
    expect(found.map((f) => f.id)).toEqual(["screen"]);
  });

  it("starts an epic walk with the epic's own attachments", async () => {
    const linear = fakeLinear({
      issues: {
        "PROJ-10": issue("PROJ-10", `Evidence pointers: ${url("PROJ-1")}`, [upload("area-design")]),
        "PROJ-1": issue("PROJ-1", "", [upload("screens")]),
      },
    });
    const { attachments: found } = await walkEvidence(linear, { kind: "epic", issueId: "PROJ-10" }, LIMITS, silentLogger);
    expect(found.map((f) => f.id)).toEqual(["area-design", "screens"]);
  });

  it("visits an issue once when it is reached by identifier and by UUID", async () => {
    const shared = issue("PROJ-1", "", [upload("once")]);
    const linear = fakeLinear({
      projects: {
        proj: { content: `${url("PROJ-1")} and <issue id="00000000-0000-4000-8000-000000000001">`, documentContents: [] },
      },
      issues: { "PROJ-1": shared, "00000000-0000-4000-8000-000000000001": shared },
    });
    const { attachments: found } = await walkEvidence(linear, { kind: "project", projectId: "proj" }, LIMITS, silentLogger);
    expect(found.map((f) => f.id)).toEqual(["once"]);
  });

  it("follows links inside a linked document", async () => {
    const linear = fakeLinear({
      projects: { proj: { content: "[brief](https://linear.app/example-org/document/brief-abcdef012345)", documentContents: [] } },
      documents: { abcdef012345: `Evidence: ${url("PROJ-1")}` },
      issues: { "PROJ-1": issue("PROJ-1", "", [upload("evidence")]) },
    });
    const { attachments: found } = await walkEvidence(linear, { kind: "project", projectId: "proj" }, LIMITS, silentLogger);
    expect(found.map((f) => f.id)).toEqual(["evidence"]);
  });

  it("skips a dead link rather than failing the walk", async () => {
    const linear = fakeLinear({
      projects: { proj: { content: `${url("PROJ-99")} ${url("PROJ-1")}`, documentContents: [] } },
      issues: { "PROJ-1": issue("PROJ-1", "", [upload("kept")]) },
    });
    const { attachments: found } = await walkEvidence(linear, { kind: "project", projectId: "proj" }, LIMITS, silentLogger);
    expect(found.map((f) => f.id)).toEqual(["kept"]);
  });

  it("fails when the starting project itself is missing", async () => {
    const linear = fakeLinear({});
    await expect(
      walkEvidence(linear, { kind: "project", projectId: "nope" }, LIMITS, silentLogger),
    ).rejects.toThrow(/not found/);
  });

  it("stops at the lookup ceiling", async () => {
    const issues = Object.fromEntries(
      Array.from({ length: 10 }, (_, i) => [`PROJ-${i + 20}`, issue(`PROJ-${i + 20}`, "", [upload(`f${i}`)])]),
    );
    const linear = fakeLinear({
      projects: { proj: { content: Object.keys(issues).map(url).join(" "), documentContents: [] } },
      issues: issues,
    });
    const { attachments: found } = await walkEvidence(linear, { kind: "project", projectId: "proj" }, { maxHops: 3, maxNodes: 4 }, silentLogger);
    expect(found).toHaveLength(4);
  });

  it("names the links it did not follow at the ceiling", async () => {
    const issues = Object.fromEntries(
      Array.from({ length: 6 }, (_, i) => [`PROJ-${i + 20}`, issue(`PROJ-${i + 20}`, "", [upload(`f${i}`)])]),
    );
    const linear = fakeLinear({
      projects: { proj: { content: Object.keys(issues).map(url).join(" "), documentContents: [] } },
      issues: issues,
    });
    const walk = await walkEvidence(linear, { kind: "project", projectId: "proj" }, { maxHops: 3, maxNodes: 4 }, silentLogger);
    expect(walk.unfollowed).toEqual(["PROJ-24", "PROJ-25"]);
  });

  it("skips closed work and everything it links to", async () => {
    const linear = fakeLinear({
      issues: {
        "PROJ-10": issue("PROJ-10", `Depends on ${url("PROJ-11")}. Evidence: ${url("PROJ-13")}`, [upload("own")]),
        "PROJ-11": { ...issue("PROJ-11", `Stories: ${url("PROJ-12")}`, [upload("pr-link")]), stateType: "completed" },
        "PROJ-12": issue("PROJ-12", "", [upload("story-pr")]),
        "PROJ-13": issue("PROJ-13", "", [upload("screen")]),
      },
    });
    const { attachments } = await walkEvidence(linear, { kind: "epic", issueId: "PROJ-10" }, LIMITS, silentLogger);
    expect(attachments.map((f) => f.id)).toEqual(["own", "screen"]);
    expect(linear.issueLookups).not.toContain("PROJ-12");
  });

  it("follows a closed issue labelled as evidence or a design asset", async () => {
    const linear = fakeLinear({
      issues: {
        "PROJ-10": issue("PROJ-10", `Shared: ${url("PROJ-14")}. Design: ${url("PROJ-15")}. Gone: ${url("PROJ-16")}`),
        "PROJ-14": { ...issue("PROJ-14", "", [upload("analysis")]), stateType: "completed", labels: ["evidence"] },
        "PROJ-15": { ...issue("PROJ-15", "", [upload("mock")]), stateType: "completed", labels: ["Design:Asset"] },
        "PROJ-16": { ...issue("PROJ-16", "", [upload("dropped")]), stateType: "canceled", labels: ["bug"] },
      },
    });
    const { attachments } = await walkEvidence(linear, { kind: "epic", issueId: "PROJ-10" }, LIMITS, silentLogger);
    expect(attachments.map((f) => f.id)).toEqual(["analysis", "mock"]);
  });

  it("never filters the issue the walk starts from", async () => {
    const linear = fakeLinear({
      issues: { "PROJ-10": { ...issue("PROJ-10", "", [upload("own")]), stateType: "completed" } },
    });
    const { attachments } = await walkEvidence(linear, { kind: "epic", issueId: "PROJ-10" }, LIMITS, silentLogger);
    expect(attachments.map((f) => f.id)).toEqual(["own"]);
  });
});

/**
 * Decompose lane. Second agent inside the Evaluation status — wakes when the
 * Specification Agent's API map is resolved (`spec:resolved` applied). Reads
 * the codebase; cuts the epic into dependency-sequenced, specialist-assigned
 * stories behind an explicit human checkpoint.
 */

import type { AgentLaneConfig } from "../agent-lane.js";
import { requireEnv } from "../env.js";

// A variable clause supplying what happened this activation, without naming
// the outcome — decompose-agent.md's own decision-flow logic determines
// ask/checkpoint/shaped from the thread regardless of what this says.
const ACTIVATION_DESCRIPTION = {
  first:
    "The Specification Agent's API map was just resolved (spec:resolved applied) — this is your first look at decomposition.",
  "follow-up": "A human replied in the comment thread you're participating in.",
};

export const config: AgentLaneConfig = {
  name: "decompose",
  entityType: "issue",
  agentFile: "decompose-agent.md",
  // conventions-writing is a person-run interview; it is attached only for its
  // dated `## Additions` list, which this agent checks each surface's
  // conventions footer against (docs/design-ledger.md, 2026-11-30).
  skills: ["epic-writing", "story-contract", "tracker-writing", "conventions-writing"],
  codebaseAccess: true,
  // Decompose cuts stories from the epic and its resolved API map; the
  // evidence was read upstream by Intake and Specification.
  attachmentScope: "none",
  // Required per deployment, no code-level default — see CLAUDE_MODEL_DECOMPOSE
  // in webhook-listener/.env.example.
  model: requireEnv("CLAUDE_MODEL_DECOMPOSE"),
  templates: {
    first: "decompose.md",
    followUp: "decompose.md",
  },
  buildPlaceholders(pass, entityId, entityTitle) {
    return {
      EPIC_TITLE: entityTitle ?? "(untitled)",
      EPIC_ID: entityId,
      PASS: pass,
      ACTIVATION_DESCRIPTION: ACTIVATION_DESCRIPTION[pass],
    };
  },
};

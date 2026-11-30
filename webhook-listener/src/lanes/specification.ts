/**
 * Specification lane. First agent inside the Evaluation status — wakes when an
 * epic enters Evaluation with no `spec:*` label yet, and on architect/designer
 * replies once a map is drafted. Reads the codebase; produces the API map.
 */

import type { AgentLaneConfig } from "../agent-lane.js";
import { requireEnv } from "../env.js";

export const config: AgentLaneConfig = {
  name: "specification",
  entityType: "issue",
  agentFile: "specification-agent.md",
  // conventions-writing is a person-run interview; it is attached only for its
  // dated `## Additions` list, which this agent checks each surface's
  // conventions footer against (docs/design-ledger.md, 2026-11-30).
  skills: ["api-map-writing", "epic-writing", "tracker-writing", "conventions-writing"],
  codebaseAccess: true,
  attachmentScope: "epic",
  // Required per deployment, no code-level default — see
  // CLAUDE_MODEL_SPECIFICATION in webhook-listener/.env.example.
  model: requireEnv("CLAUDE_MODEL_SPECIFICATION"),
  templates: {
    first: "specification-kickoff.md",
    followUp: "specification-reply.md",
  },
  buildPlaceholders(_pass, entityId, entityTitle) {
    return {
      EPIC_TITLE: entityTitle ?? "(untitled)",
      EPIC_ID: entityId,
    };
  },
};

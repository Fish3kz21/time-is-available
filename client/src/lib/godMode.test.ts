import { describe, expect, it } from "vitest";
import {
  OFFLINE_AI_KNOWLEDGE_BASE,
  buildMissionPlan,
  filterKnowledgeDomains,
  normalizeQuery,
} from "./godMode";

describe("godMode utilities", () => {
  it("normalizes query input", () => {
    expect(normalizeQuery("  Reliability  ")).toBe("reliability");
  });

  it("filters knowledge domains by searchable text", () => {
    const results = filterKnowledgeDomains(OFFLINE_AI_KNOWLEDGE_BASE, "regression");

    expect(results).toHaveLength(1);
    expect(results[0]?.id).toBe("evaluation");
  });

  it("returns all domains for an empty query", () => {
    const results = filterKnowledgeDomains(OFFLINE_AI_KNOWLEDGE_BASE, "   ");

    expect(results).toHaveLength(OFFLINE_AI_KNOWLEDGE_BASE.length);
  });

  it("builds a mission plan with fallback objective", () => {
    const plan = buildMissionPlan("", OFFLINE_AI_KNOWLEDGE_BASE.slice(0, 2));

    expect(plan.objective).toBe("Build a dependable offline AI development system");
    expect(plan.actionItems).toHaveLength(4);
    expect(plan.actionItems[0]).toContain("AI System Architecture");
  });

  it("prepends Phase 1B action items for phase objectives", () => {
    const plan = buildMissionPlan("Phase 1B next", OFFLINE_AI_KNOWLEDGE_BASE.slice(0, 1));

    expect(plan.actionItems[0]).toContain("Windows 11 model placement policy");
    expect(plan.actionItems[1]).toContain("Define performance profiles");
    expect(plan.actionItems[2]).toContain("Wire offline RAG end-to-end");
    expect(plan.actionItems[3]).toContain("safe command approval loop");
    expect(plan.actionItems).toHaveLength(6);
  });
});

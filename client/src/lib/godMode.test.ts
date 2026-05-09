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
});

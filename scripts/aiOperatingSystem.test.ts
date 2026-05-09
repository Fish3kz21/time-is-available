import { describe, expect, it } from "vitest";
import { buildRepairPlan, hasAnyFailure, parseMaxPasses } from "./aiOperatingSystem";

describe("parseMaxPasses", () => {
  it("returns at least one pass for invalid values", () => {
    expect(parseMaxPasses(0)).toBe(1);
    expect(parseMaxPasses(-3)).toBe(1);
    expect(parseMaxPasses(Number.NaN)).toBe(1);
  });

  it("floors and preserves positive numeric values", () => {
    expect(parseMaxPasses(2.9)).toBe(2);
    expect(parseMaxPasses(5)).toBe(5);
  });
});

describe("hasAnyFailure", () => {
  it("detects failed commands", () => {
    expect(
      hasAnyFailure([
        { command: "npm run check", code: 0, output: "" },
        { command: "npm test", code: 1, output: "" },
      ]),
    ).toBe(true);
  });

  it("returns false when all commands pass", () => {
    expect(
      hasAnyFailure([
        { command: "npm run check", code: 0, output: "" },
        { command: "npm test", code: 0, output: "" },
      ]),
    ).toBe(false);
  });
});

describe("buildRepairPlan", () => {
  it("adds test rerun for test-like failures", () => {
    const plan = buildRepairPlan([{ command: "npm test", code: 1, output: "Vitest failed" }]);

    expect(plan.reason).toBe("test");
    expect(plan.commands).toEqual([
      ["npm", ["run", "format"]],
      ["npm", ["test"]],
    ]);
  });

  it("adds typecheck rerun for TypeScript failures", () => {
    const plan = buildRepairPlan([{ command: "npm run check", code: 1, output: "error TS2322" }]);

    expect(plan.reason).toBe("type");
    expect(plan.commands).toEqual([
      ["npm", ["run", "format"]],
      ["npm", ["run", "check"]],
    ]);
  });
});

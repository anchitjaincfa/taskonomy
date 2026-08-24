import { describe, it, expect } from "vitest";
import { calculateRole } from "./calculate";
import { EngineError } from "./types";
import { CURRENT_TAXONOMY_VERSION, TAXONOMY_TASKS } from "./data/taxonomy";
import { CLEAN_ROLE_INPUT, CLEAN_ROLE_EXPECTED } from "./fixtures/clean-role";
import { MIXED_ROLE_INPUT, MIXED_ROLE_EXPECTED } from "./fixtures/mixed-role";
import { OVERRIDE_SCENARIO_INPUT, OVERRIDE_SCENARIO_EXPECTED } from "./fixtures/override-scenario";

function expectRollup(actual: ReturnType<typeof calculateRole>["rollup"], expected: Record<string, number>) {
  expect(actual.automateCostMonthlyLow).toBe(expected.automateCostMonthlyLow);
  expect(actual.automateCostMonthlyHigh).toBe(expected.automateCostMonthlyHigh);
  expect(actual.outsourceCostMonthlyLow).toBe(expected.outsourceCostMonthlyLow);
  expect(actual.outsourceCostMonthlyHigh).toBe(expected.outsourceCostMonthlyHigh);
  expect(actual.hireHoursPerWeek).toBe(expected.hireHoursPerWeek);
  expect(actual.hireCostMonthlyLow).toBe(expected.hireCostMonthlyLow);
  expect(actual.hireCostMonthlyHigh).toBe(expected.hireCostMonthlyHigh);
  expect(actual.oversightHoursPerWeek).toBe(expected.oversightHoursPerWeek);
}

describe("calculateRole: fixtures (exact expected rollups)", () => {
  it("clean-role: all-AUTOMATE role with Calendly + Harvest aggregation dedup", () => {
    const result = calculateRole(CLEAN_ROLE_INPUT);
    expectRollup(result.rollup, CLEAN_ROLE_EXPECTED);
    expect(result.verdicts).toHaveLength(10);
    expect(result.verdicts.every((v) => v.selectedMode === "AUTOMATE")).toBe(true);

    // spot-check aggregation dedup at the verdict level
    const inbox = result.verdicts.find((v) => v.taskId === "inbox_calendar_mgmt")!;
    const internalSched = result.verdicts.find((v) => v.taskId === "internal_meeting_scheduling")!;
    expect(inbox.aggregationKey).toBe("agg_calendly");
    expect(internalSched.aggregationKey).toBe("agg_calendly");
    expect(inbox.costRangeLow).toBe(10);
    expect(inbox.costRangeHigh).toBe(12);
  });

  it("mixed-role: AUTOMATE + OUTSOURCE + HIRE, two different hire rate cards", () => {
    const result = calculateRole(MIXED_ROLE_INPUT);
    expectRollup(result.rollup, MIXED_ROLE_EXPECTED);
    expect(result.verdicts.filter((v) => v.selectedMode === "HIRE")).toHaveLength(2);
    expect(result.verdicts.filter((v) => v.selectedMode === "OUTSOURCE")).toHaveLength(1);
    expect(result.verdicts.filter((v) => v.selectedMode === "AUTOMATE")).toHaveLength(2);
  });

  it("override-scenario: HIRE->AUTOMATE and AUTOMATE->HIRE both resolve via fallback/rate-card", () => {
    const result = calculateRole(OVERRIDE_SCENARIO_INPUT);
    expectRollup(result.rollup, OVERRIDE_SCENARIO_EXPECTED);

    const capacityPlanning = result.verdicts.find((v) => v.taskId === "resource_capacity_planning")!;
    expect(capacityPlanning.recommendedMode).toBe("HIRE");
    expect(capacityPlanning.selectedMode).toBe("AUTOMATE");
    expect(capacityPlanning.rationale).toMatch(/^Manually set to AUTOMATE — original recommendation: HIRE/);
    expect(capacityPlanning.humanOversightHoursPerWeek).toBe(0.75);

    const invoicing = result.verdicts.find((v) => v.taskId === "client_invoicing")!;
    expect(invoicing.recommendedMode).toBe("AUTOMATE");
    expect(invoicing.selectedMode).toBe("HIRE");
    expect(invoicing.rationale).toMatch(/^Manually set to HIRE — original recommendation: AUTOMATE/);
    expect(invoicing.humanOversightHoursPerWeek).toBe(0);
  });
});

describe("calculateRole: structural invariants across all fixtures", () => {
  const allInputs = [CLEAN_ROLE_INPUT, MIXED_ROLE_INPUT, OVERRIDE_SCENARIO_INPUT];

  it("every verdict: 0 <= oversight <= hoursPerWeek, low <= high, currency USD", () => {
    for (const input of allInputs) {
      const result = calculateRole(input);
      for (const v of result.verdicts) {
        expect(v.humanOversightHoursPerWeek).toBeGreaterThanOrEqual(0);
        expect(v.humanOversightHoursPerWeek).toBeLessThanOrEqual(v.hoursPerWeek);
        expect(v.costRangeLow).toBeLessThanOrEqual(v.costRangeHigh);
        expect(v.currency).toBe("USD");
        expect(v.sourceUrl).toMatch(/^https:\/\//);
      }
    }
  });

  it("rollup automate total equals sum of DISTINCT aggregation groups, not raw verdict sum", () => {
    const result = calculateRole(CLEAN_ROLE_INPUT);
    const automateVerdicts = result.verdicts.filter((v) => v.selectedMode === "AUTOMATE");
    const rawSumLow = automateVerdicts.reduce((a, v) => a + v.costRangeLow, 0);
    // raw sum double-counts the shared Calendly + Harvest subscriptions, so it
    // must be strictly greater than the deduped rollup total.
    expect(rawSumLow).toBeGreaterThan(result.rollup.automateCostMonthlyLow);
  });

  it("rollup hire/outsource totals equal the plain sum of their verdict line items (no dedup)", () => {
    const result = calculateRole(MIXED_ROLE_INPUT);
    const hireVerdicts = result.verdicts.filter((v) => v.selectedMode === "HIRE");
    const outsourceVerdicts = result.verdicts.filter((v) => v.selectedMode === "OUTSOURCE");
    expect(hireVerdicts.reduce((a, v) => a + v.costRangeLow, 0)).toBe(result.rollup.hireCostMonthlyLow);
    expect(outsourceVerdicts.reduce((a, v) => a + v.costRangeLow, 0)).toBe(result.rollup.outsourceCostMonthlyLow);
  });
});

describe("calculateRole: taxonomyVersion handling", () => {
  it("throws EngineError on a stale/mismatched taxonomyVersion", () => {
    expect(() => calculateRole({ ...CLEAN_ROLE_INPUT, taxonomyVersion: "1999.01.01-stale" })).toThrow(EngineError);
  });

  it("current constant matches what fixtures use", () => {
    expect(CLEAN_ROLE_INPUT.taxonomyVersion).toBe(CURRENT_TAXONOMY_VERSION);
  });
});

describe("calculateRole: edge cases / bad input rejected at the right layer", () => {
  const base = { taxonomyVersion: CURRENT_TAXONOMY_VERSION };

  it("rejects duplicate task ids", () => {
    expect(() =>
      calculateRole({
        ...base,
        tasks: [
          { taskId: "client_invoicing", hoursPerWeek: 2 },
          { taskId: "client_invoicing", hoursPerWeek: 3 },
        ],
      }),
    ).toThrow();
  });

  it("rejects zero hours", () => {
    expect(() => calculateRole({ ...base, tasks: [{ taskId: "client_invoicing", hoursPerWeek: 0 }] })).toThrow();
  });

  it("rejects negative hours", () => {
    expect(() => calculateRole({ ...base, tasks: [{ taskId: "client_invoicing", hoursPerWeek: -5 }] })).toThrow();
  });

  it("rejects hours over the 80/week cap", () => {
    expect(() => calculateRole({ ...base, tasks: [{ taskId: "client_invoicing", hoursPerWeek: 81 }] })).toThrow();
  });

  it("rejects NaN hours", () => {
    expect(() => calculateRole({ ...base, tasks: [{ taskId: "client_invoicing", hoursPerWeek: NaN }] })).toThrow();
  });

  it("rejects Infinity hours", () => {
    expect(() => calculateRole({ ...base, tasks: [{ taskId: "client_invoicing", hoursPerWeek: Infinity }] })).toThrow();
  });

  it("rejects an unknown taskId", () => {
    expect(() => calculateRole({ ...base, tasks: [{ taskId: "not_a_real_task", hoursPerWeek: 2 }] })).toThrow(EngineError);
  });

  it("rejects an override with an empty/whitespace-only reason", () => {
    expect(() =>
      calculateRole({
        ...base,
        tasks: [{ taskId: "client_invoicing", hoursPerWeek: 2 }],
        overrides: [{ taskId: "client_invoicing", selectedMode: "HIRE", overrideReason: "   " }],
      }),
    ).toThrow();
  });

  it("rejects an override referencing a taskId not present in tasks", () => {
    expect(() =>
      calculateRole({
        ...base,
        tasks: [{ taskId: "client_invoicing", hoursPerWeek: 2 }],
        overrides: [{ taskId: "pto_tracking", selectedMode: "HIRE", overrideReason: "not in tasks list" }],
      }),
    ).toThrow(EngineError);
  });
});

describe("calculateRole: builder state sequence (add/edit/delete/re-add)", () => {
  it("deleting a task removes its full contribution; re-adding restores it identically", () => {
    const withTwo = calculateRole({
      taxonomyVersion: CURRENT_TAXONOMY_VERSION,
      tasks: [
        { taskId: "client_invoicing", hoursPerWeek: 2 },
        { taskId: "pto_tracking", hoursPerWeek: 1 },
      ],
    });
    const withOneDeleted = calculateRole({
      taxonomyVersion: CURRENT_TAXONOMY_VERSION,
      tasks: [{ taskId: "client_invoicing", hoursPerWeek: 2 }],
    });
    expect(withOneDeleted.rollup.automateCostMonthlyLow).toBe(
      withTwo.rollup.automateCostMonthlyLow - 250, // BambooHR low removed
    );

    const readded = calculateRole({
      taxonomyVersion: CURRENT_TAXONOMY_VERSION,
      tasks: [
        { taskId: "client_invoicing", hoursPerWeek: 2 },
        { taskId: "pto_tracking", hoursPerWeek: 1 },
      ],
    });
    expect(readded.rollup).toEqual(withTwo.rollup);
  });

  it("editing hours updates totals exactly once (idempotent recompute)", () => {
    const first = calculateRole({
      taxonomyVersion: CURRENT_TAXONOMY_VERSION,
      tasks: [{ taskId: "bookkeeping_expense_categorization", hoursPerWeek: 3 }],
    });
    const edited = calculateRole({
      taxonomyVersion: CURRENT_TAXONOMY_VERSION,
      tasks: [{ taskId: "bookkeeping_expense_categorization", hoursPerWeek: 6 }],
    });
    // outsource_bookkeeping is monthly_flat (hours-independent) so cost is
    // unchanged, but oversight scales with hours — verifies hours actually
    // flow through, not just accepted and ignored.
    expect(edited.rollup.outsourceCostMonthlyLow).toBe(first.rollup.outsourceCostMonthlyLow);
    expect(edited.rollup.oversightHoursPerWeek).toBe(first.rollup.oversightHoursPerWeek * 2);
  });
});

describe("calculateRole: /report recovery with no session state", () => {
  it("empty task list is rejected up front rather than producing a fabricated empty report", () => {
    expect(() => calculateRole({ taxonomyVersion: CURRENT_TAXONOMY_VERSION, tasks: [] })).toThrow();
  });
});

describe("calculateRole: every taxonomy task individually resolves without throwing", () => {
  it("runs every one of the 27 tasks alone through calculateRole at its suggested-range midpoint", () => {
    for (const task of TAXONOMY_TASKS) {
      const [low, high] = task.suggestedHoursPerWeekRange;
      const hoursPerWeek = Math.round((low + high) / 2);
      const result = calculateRole({
        taxonomyVersion: CURRENT_TAXONOMY_VERSION,
        tasks: [{ taskId: task.id, hoursPerWeek }],
      });
      expect(result.verdicts).toHaveLength(1);
      expect(result.verdicts[0].recommendedMode).toBe(task.defaultRecommendedMode);
    }
  });
});

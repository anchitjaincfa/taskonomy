import { describe, it, expect } from "vitest";
import { TAXONOMY_TASKS } from "./data/taxonomy";
import {
  TOOL_OPTIONS,
  OUTSOURCE_OPTIONS,
  HIRE_RATE_CARDS,
  FUNCTION_AREA_FALLBACKS,
} from "./data/catalog";
import { FUNCTION_AREAS } from "./types";

const toolById = new Map(TOOL_OPTIONS.map((t) => [t.id, t]));
const outsourceById = new Map(OUTSOURCE_OPTIONS.map((t) => [t.id, t]));

describe("data integrity: taxonomy", () => {
  it("has exactly 27 tasks, 3 per function area", () => {
    expect(TAXONOMY_TASKS).toHaveLength(27);
    for (const area of FUNCTION_AREAS) {
      expect(TAXONOMY_TASKS.filter((t) => t.functionArea === area)).toHaveLength(3);
    }
  });

  it("has unique task ids", () => {
    const ids = TAXONOMY_TASKS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("requires defaultToolOptionId iff defaultRecommendedMode === AUTOMATE", () => {
    for (const t of TAXONOMY_TASKS) {
      if (t.defaultRecommendedMode === "AUTOMATE") {
        expect(t.defaultToolOptionId, `${t.id} should have a defaultToolOptionId`).toBeTruthy();
        expect(toolById.has(t.defaultToolOptionId!), `${t.id}'s defaultToolOptionId must exist in TOOL_OPTIONS`).toBe(true);
      } else {
        expect(t.defaultToolOptionId, `${t.id} should NOT have a defaultToolOptionId`).toBeUndefined();
      }
    }
  });

  it("requires defaultOutsourceOptionId iff defaultRecommendedMode === OUTSOURCE", () => {
    for (const t of TAXONOMY_TASKS) {
      if (t.defaultRecommendedMode === "OUTSOURCE") {
        expect(t.defaultOutsourceOptionId, `${t.id} should have a defaultOutsourceOptionId`).toBeTruthy();
        expect(outsourceById.has(t.defaultOutsourceOptionId!), `${t.id}'s defaultOutsourceOptionId must exist in OUTSOURCE_OPTIONS`).toBe(true);
      } else {
        expect(t.defaultOutsourceOptionId, `${t.id} should NOT have a defaultOutsourceOptionId`).toBeUndefined();
      }
    }
  });

  it("HIRE tasks have defaultOversightFraction === 0 (the hired person IS the labor)", () => {
    for (const t of TAXONOMY_TASKS) {
      if (t.defaultRecommendedMode === "HIRE") {
        expect(t.defaultOversightFraction).toBe(0);
      }
    }
  });

  it("suggestedHoursPerWeekRange is [low, high] with low <= high, both positive", () => {
    for (const t of TAXONOMY_TASKS) {
      const [low, high] = t.suggestedHoursPerWeekRange;
      expect(low).toBeGreaterThan(0);
      expect(high).toBeGreaterThanOrEqual(low);
    }
  });
});

describe("data integrity: catalog", () => {
  it("every ToolOption has low <= high on its costSpec", () => {
    for (const opt of TOOL_OPTIONS) {
      const spec = opt.costSpec;
      if (spec.basis === "monthly_flat") expect(spec.monthlyCostLow).toBeLessThanOrEqual(spec.monthlyCostHigh);
      if (spec.basis === "per_seat_monthly") expect(spec.perSeatCostLow).toBeLessThanOrEqual(spec.perSeatCostHigh);
      if (spec.basis === "hourly") expect(spec.hourlyCostLow).toBeLessThanOrEqual(spec.hourlyCostHigh);
      if (spec.basis === "per_task") expect(spec.perOccurrenceCostLow).toBeLessThanOrEqual(spec.perOccurrenceCostHigh);
    }
  });

  it("every OutsourceOption has low <= high on its costSpec", () => {
    for (const opt of OUTSOURCE_OPTIONS) {
      const spec = opt.costSpec;
      if (spec.basis === "monthly_flat") expect(spec.monthlyCostLow).toBeLessThanOrEqual(spec.monthlyCostHigh);
      if (spec.basis === "per_seat_monthly") expect(spec.perSeatCostLow).toBeLessThanOrEqual(spec.perSeatCostHigh);
      if (spec.basis === "hourly") expect(spec.hourlyCostLow).toBeLessThanOrEqual(spec.hourlyCostHigh);
      if (spec.basis === "per_task") expect(spec.perOccurrenceCostLow).toBeLessThanOrEqual(spec.perOccurrenceCostHigh);
    }
  });

  it("every HireRateCard has hourlyRateLow <= hourlyRateHigh", () => {
    for (const card of HIRE_RATE_CARDS) {
      expect(card.hourlyRateLow).toBeLessThanOrEqual(card.hourlyRateHigh);
    }
  });

  it("every ToolOption/OutsourceOption/HireRateCard has a non-empty sourceUrl and verifiedOn", () => {
    for (const opt of [...TOOL_OPTIONS, ...OUTSOURCE_OPTIONS, ...HIRE_RATE_CARDS]) {
      expect(opt.sourceUrl).toMatch(/^https:\/\//);
      expect(opt.verifiedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("has exactly one HireRateCard per function area", () => {
    for (const area of FUNCTION_AREAS) {
      expect(HIRE_RATE_CARDS.filter((c) => c.functionArea === area)).toHaveLength(1);
    }
  });

  it("has exactly one FunctionAreaFallback per function area, referencing real options", () => {
    for (const area of FUNCTION_AREAS) {
      const matches = FUNCTION_AREA_FALLBACKS.filter((f) => f.functionArea === area);
      expect(matches).toHaveLength(1);
      expect(toolById.has(matches[0].fallbackToolOptionId)).toBe(true);
      expect(outsourceById.has(matches[0].fallbackOutsourceOptionId)).toBe(true);
    }
  });

  it("any ToolOptions sharing an aggregationKey have byte-identical costSpec, restricted to monthly_flat/per_seat_monthly", () => {
    const byAggKey = new Map<string, typeof TOOL_OPTIONS>();
    for (const opt of TOOL_OPTIONS) {
      byAggKey.set(opt.aggregationKey, [...(byAggKey.get(opt.aggregationKey) ?? []), opt]);
    }
    for (const [key, opts] of byAggKey) {
      const first = JSON.stringify(opts[0].costSpec);
      for (const opt of opts) {
        expect(JSON.stringify(opt.costSpec), `aggregationKey "${key}" has mismatched costSpec`).toBe(first);
        expect(["monthly_flat", "per_seat_monthly"]).toContain(opt.costSpec.basis);
      }
    }
  });
});

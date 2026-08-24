import {
  type EngineInput,
  EngineInputSchema,
  type EngineResult,
  type Verdict,
  type Mode,
  EngineError,
  CURRENCY,
  OVERRIDE_OVERSIGHT_FRACTION,
  WEEKS_PER_MONTH,
  normalizeMonthlyCost,
} from "./types";
import { CURRENT_TAXONOMY_VERSION, TAXONOMY_TASKS } from "./data/taxonomy";
import {
  TOOL_OPTIONS,
  OUTSOURCE_OPTIONS,
  HIRE_RATE_CARDS,
  FUNCTION_AREA_FALLBACKS,
} from "./data/catalog";

/**
 * The deterministic engine. calculateRole() is the ONLY way to get
 * recommendations/costs — no UI code should recompute totals independently.
 * See lib/engine/types.ts for the full contract rationale.
 */

export const CALC_VERSION = "1.0.0";

const taskById = new Map(TAXONOMY_TASKS.map((t) => [t.id, t]));
const toolById = new Map(TOOL_OPTIONS.map((t) => [t.id, t]));
const outsourceById = new Map(OUTSOURCE_OPTIONS.map((t) => [t.id, t]));
const hireRateByArea = new Map(HIRE_RATE_CARDS.map((h) => [h.functionArea, h]));
const fallbackByArea = new Map(FUNCTION_AREA_FALLBACKS.map((f) => [f.functionArea, f]));

function round1(n: number): number {
  return Math.round(n);
}

function resolveToolOption(task: (typeof TAXONOMY_TASKS)[number], selectedMode: Mode) {
  if (selectedMode === task.defaultRecommendedMode && task.defaultToolOptionId) {
    const opt = toolById.get(task.defaultToolOptionId);
    if (!opt) throw new EngineError(`Data integrity: missing ToolOption "${task.defaultToolOptionId}" for task "${task.id}".`);
    return opt;
  }
  const fallback = fallbackByArea.get(task.functionArea);
  if (!fallback) throw new EngineError(`Data integrity: no FunctionAreaFallback for "${task.functionArea}".`);
  const opt = toolById.get(fallback.fallbackToolOptionId);
  if (!opt) throw new EngineError(`Data integrity: missing fallback ToolOption "${fallback.fallbackToolOptionId}".`);
  return opt;
}

function resolveOutsourceOption(task: (typeof TAXONOMY_TASKS)[number], selectedMode: Mode) {
  if (selectedMode === task.defaultRecommendedMode && task.defaultOutsourceOptionId) {
    const opt = outsourceById.get(task.defaultOutsourceOptionId);
    if (!opt) throw new EngineError(`Data integrity: missing OutsourceOption "${task.defaultOutsourceOptionId}" for task "${task.id}".`);
    return opt;
  }
  const fallback = fallbackByArea.get(task.functionArea);
  if (!fallback) throw new EngineError(`Data integrity: no FunctionAreaFallback for "${task.functionArea}".`);
  const opt = outsourceById.get(fallback.fallbackOutsourceOptionId);
  if (!opt) throw new EngineError(`Data integrity: missing fallback OutsourceOption "${fallback.fallbackOutsourceOptionId}".`);
  return opt;
}

export function calculateRole(rawInput: EngineInput): EngineResult {
  const input = EngineInputSchema.parse(rawInput);

  if (input.taxonomyVersion !== CURRENT_TAXONOMY_VERSION) {
    throw new EngineError(
      `Stale taxonomy version "${input.taxonomyVersion}" — current is "${CURRENT_TAXONOMY_VERSION}". Please refresh.`,
    );
  }

  const overridesByTaskId = new Map((input.overrides ?? []).map((o) => [o.taskId, o]));
  for (const override of input.overrides ?? []) {
    if (!input.tasks.some((t) => t.taskId === override.taskId)) {
      throw new EngineError(`Override references taskId "${override.taskId}" which is not in input.tasks.`);
    }
  }

  const assumptions = new Set<string>();
  const exclusions = [
    "Employer payroll taxes, benefits, and onboarding costs for HIRE recommendations are not included — hourly rates shown are base pay only.",
    "Outsourcing costs are indicative market ranges and will vary by scope, geography, and vendor.",
    "All figures are US/USD, based on publicly listed rates or market-rate research as of the date shown next to each line — confirm current pricing before budgeting.",
  ];
  const warnings: string[] = [];

  const verdicts: Verdict[] = input.tasks.map((taskInput) => {
    const task = taskById.get(taskInput.taskId);
    if (!task) {
      throw new EngineError(`Unknown taskId "${taskInput.taskId}" — not in taxonomy version ${CURRENT_TAXONOMY_VERSION}.`);
    }

    const [suggestedLow, suggestedHigh] = task.suggestedHoursPerWeekRange;
    if (taskInput.hoursPerWeek < suggestedLow || taskInput.hoursPerWeek > suggestedHigh) {
      warnings.push(
        `"${task.label}" hours (${taskInput.hoursPerWeek}/wk) fall outside the typical ${suggestedLow}-${suggestedHigh} hrs/wk range for this task.`,
      );
    }

    const override = overridesByTaskId.get(taskInput.taskId);
    const recommendedMode = task.defaultRecommendedMode;
    const selectedMode: Mode = override?.selectedMode ?? recommendedMode;
    const isOverridden = selectedMode !== recommendedMode;

    if (isOverridden && !override?.overrideReason?.trim()) {
      throw new EngineError(`Override for task "${task.id}" requires a non-empty reason.`);
    }

    let costRangeLow: number;
    let costRangeHigh: number;
    let costBasis: Verdict["costBasis"];
    let sourceUrl: string;
    let verifiedOn: string;
    let aggregationKey: string | null = null;

    if (selectedMode === "HIRE") {
      const rateCard = hireRateByArea.get(task.functionArea);
      if (!rateCard) throw new EngineError(`Data integrity: no HireRateCard for "${task.functionArea}".`);
      costRangeLow = round1(rateCard.hourlyRateLow * taskInput.hoursPerWeek * WEEKS_PER_MONTH);
      costRangeHigh = round1(rateCard.hourlyRateHigh * taskInput.hoursPerWeek * WEEKS_PER_MONTH);
      costBasis = "hourly";
      sourceUrl = rateCard.sourceUrl;
      verifiedOn = rateCard.verifiedOn;
      assumptions.add(
        `Hire cost for "${task.label}" uses the ${rateCard.roleLabel} hourly rate x hours/week x ${WEEKS_PER_MONTH} weeks/month.`,
      );
    } else if (selectedMode === "AUTOMATE") {
      const opt = resolveToolOption(task, selectedMode);
      const normalized = normalizeMonthlyCost(opt.costSpec, taskInput.hoursPerWeek);
      costRangeLow = round1(normalized.low);
      costRangeHigh = round1(normalized.high);
      costBasis = opt.costSpec.basis;
      sourceUrl = opt.sourceUrl;
      verifiedOn = opt.verifiedOn;
      aggregationKey = opt.aggregationKey;
      assumptions.add(`${opt.name}: ${normalized.assumption}`);
    } else {
      const opt = resolveOutsourceOption(task, selectedMode);
      const normalized = normalizeMonthlyCost(opt.costSpec, taskInput.hoursPerWeek);
      costRangeLow = round1(normalized.low);
      costRangeHigh = round1(normalized.high);
      costBasis = opt.costSpec.basis;
      sourceUrl = opt.sourceUrl;
      verifiedOn = opt.verifiedOn;
      assumptions.add(`${opt.providerType}: ${normalized.assumption}`);
    }

    let humanOversightHoursPerWeek: number;
    let rationale: string;
    if (selectedMode === "HIRE") {
      humanOversightHoursPerWeek = 0;
      rationale = isOverridden
        ? `Manually set to HIRE — original recommendation: ${recommendedMode} (${task.defaultRationale})`
        : task.defaultRationale;
    } else if (!isOverridden) {
      humanOversightHoursPerWeek = round1(taskInput.hoursPerWeek * task.defaultOversightFraction * 100) / 100;
      rationale = task.defaultRationale;
    } else {
      humanOversightHoursPerWeek = round1(taskInput.hoursPerWeek * OVERRIDE_OVERSIGHT_FRACTION * 100) / 100;
      rationale = `Manually set to ${selectedMode} — original recommendation: ${recommendedMode} (${task.defaultRationale})`;
      assumptions.add(
        `Overridden tasks assume ${OVERRIDE_OVERSIGHT_FRACTION * 100}% of hours remain as human oversight.`,
      );
    }

    return {
      taskId: task.id,
      taskLabel: task.label,
      functionArea: task.functionArea,
      hoursPerWeek: taskInput.hoursPerWeek,
      recommendedMode,
      selectedMode,
      overrideReason: isOverridden ? override?.overrideReason : undefined,
      humanOversightHoursPerWeek,
      rationale,
      costRangeLow,
      costRangeHigh,
      costBasis,
      currency: CURRENCY,
      sourceUrl,
      verifiedOn,
      aggregationKey,
    };
  });

  // Rollup: AUTOMATE dedups by aggregationKey (first occurrence — safe because
  // shared keys are guaranteed byte-identical CostSpecs by data-integrity test).
  // OUTSOURCE and HIRE have no aggregation mechanism in v1 and are always
  // summed per task.
  const automateGroups = new Map<string, { low: number; high: number }>();
  let sharedSubscriptionUsed = false;
  for (const v of verdicts) {
    if (v.selectedMode === "AUTOMATE" && v.aggregationKey) {
      if (automateGroups.has(v.aggregationKey)) {
        sharedSubscriptionUsed = true;
      } else {
        automateGroups.set(v.aggregationKey, { low: v.costRangeLow, high: v.costRangeHigh });
      }
    }
  }
  if (sharedSubscriptionUsed) {
    assumptions.add(
      "Shared subscriptions are counted once in your total, even if they cover multiple tasks below.",
    );
  }

  const sum = (arr: number[]) => arr.reduce((a, b) => a + b, 0);

  const automateCostMonthlyLow = round1(sum([...automateGroups.values()].map((g) => g.low)));
  const automateCostMonthlyHigh = round1(sum([...automateGroups.values()].map((g) => g.high)));

  const outsourceVerdicts = verdicts.filter((v) => v.selectedMode === "OUTSOURCE");
  const outsourceCostMonthlyLow = round1(sum(outsourceVerdicts.map((v) => v.costRangeLow)));
  const outsourceCostMonthlyHigh = round1(sum(outsourceVerdicts.map((v) => v.costRangeHigh)));

  const hireVerdicts = verdicts.filter((v) => v.selectedMode === "HIRE");
  const hireHoursPerWeek = round1(sum(hireVerdicts.map((v) => v.hoursPerWeek)) * 100) / 100;
  const hireCostMonthlyLow = round1(sum(hireVerdicts.map((v) => v.costRangeLow)));
  const hireCostMonthlyHigh = round1(sum(hireVerdicts.map((v) => v.costRangeHigh)));

  const oversightHoursPerWeek =
    round1(sum(verdicts.map((v) => v.humanOversightHoursPerWeek)) * 100) / 100;

  return {
    taxonomyVersion: input.taxonomyVersion,
    calcVersion: CALC_VERSION,
    verdicts,
    rollup: {
      automateCostMonthlyLow,
      automateCostMonthlyHigh,
      outsourceCostMonthlyLow,
      outsourceCostMonthlyHigh,
      hireHoursPerWeek,
      oversightHoursPerWeek,
      hireCostMonthlyLow,
      hireCostMonthlyHigh,
    },
    assumptions: [...assumptions],
    exclusions,
    warnings,
  };
}

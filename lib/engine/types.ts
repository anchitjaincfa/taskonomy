import { z } from "zod";

/**
 * Taskonomy engine — canonical domain contract.
 *
 * FROZEN. This file (and the seed data under ./data) is owned exclusively
 * by the integration pass. No other workstream edits this file. If a
 * workstream hits a gap here, that's a stop-and-report-back event, not a
 * local fix — see AGENTS.md / BUILD_PLAN.md.
 *
 * Design decisions baked into this contract (see BUILD_PLAN.md for the full
 * rationale, which came out of a 6-round plan review):
 * - Recommendations are AUTHORED content per taxonomy task, not computed by
 *   inference. calculateRole() is a deterministic lookup + arithmetic
 *   function, not a scoring/ranking system.
 * - Costs are normalized from a discriminated CostSpec into a monthly
 *   range via normalizeMonthlyCost(), so hourly/per-seat/per-task pricing
 *   is never silently misrepresented as flat monthly.
 * - Shared subscriptions (aggregationKey) are deduped in the rollup but
 *   shown at full attributable cost per line item — and aggregationKey
 *   sharing is restricted to byte-identical, hours-independent CostSpecs
 *   so dedup is never order-dependent.
 * - Every (task, mode) pair is resolvable for overrides via a per-function-
 *   area fallback option, so any override direction has a defined price.
 */

// ---------------------------------------------------------------------------
// Enums / literals

export const FUNCTION_AREAS = [
  "exec_admin_support",
  "project_delivery_ops",
  "client_comms_reporting",
  "scheduling_coordination",
  "finance_billing_bookkeeping",
  "people_contractor_admin",
  "sales_revenue_ops",
  "research_knowledge_mgmt",
  "systems_data_workflow_admin",
] as const;
export const FunctionAreaSchema = z.enum(FUNCTION_AREAS);
export type FunctionArea = z.infer<typeof FunctionAreaSchema>;

export const FUNCTION_AREA_LABELS: Record<FunctionArea, string> = {
  exec_admin_support: "Executive & Administrative Support",
  project_delivery_ops: "Project & Delivery Operations",
  client_comms_reporting: "Client Communications & Reporting",
  scheduling_coordination: "Scheduling & Resource Coordination",
  finance_billing_bookkeeping: "Finance, Billing & Bookkeeping",
  people_contractor_admin: "People & Contractor Administration",
  sales_revenue_ops: "Sales & Revenue Operations",
  research_knowledge_mgmt: "Research & Knowledge Management",
  systems_data_workflow_admin: "Systems, Data & Workflow Admin",
};

export const MODES = ["AUTOMATE", "OUTSOURCE", "HIRE"] as const;
export const ModeSchema = z.enum(MODES);
export type Mode = z.infer<typeof ModeSchema>;

export const AGENCY_ARCHETYPES = [
  "creative",
  "dev",
  "pr",
  "performance_marketing",
  "general",
] as const;
export const AgencyArchetypeSchema = z.enum(AGENCY_ARCHETYPES);
export type AgencyArchetype = z.infer<typeof AgencyArchetypeSchema>;

export const COST_BASES = [
  "monthly_flat",
  "per_seat_monthly",
  "hourly",
  "per_task",
] as const;
export const CostBasisSchema = z.enum(COST_BASES);
export type CostBasis = z.infer<typeof CostBasisSchema>;

// ---------------------------------------------------------------------------
// Cost normalization

export const CostSpecSchema = z.discriminatedUnion("basis", [
  z.object({
    basis: z.literal("monthly_flat"),
    monthlyCostLow: z.number().nonnegative(),
    monthlyCostHigh: z.number().nonnegative(),
  }),
  z.object({
    basis: z.literal("per_seat_monthly"),
    perSeatCostLow: z.number().nonnegative(),
    perSeatCostHigh: z.number().nonnegative(),
    seats: z.literal(1), // v1 always assumes 1 seat per role being modeled
  }),
  z.object({
    basis: z.literal("hourly"),
    hourlyCostLow: z.number().nonnegative(),
    hourlyCostHigh: z.number().nonnegative(),
  }),
  z.object({
    basis: z.literal("per_task"),
    perOccurrenceCostLow: z.number().nonnegative(),
    perOccurrenceCostHigh: z.number().nonnegative(),
    assumedMonthlyVolume: z.number().positive(),
  }),
]);
export type CostSpec = z.infer<typeof CostSpecSchema>;

export const WEEKS_PER_MONTH = 4.33;

/**
 * Pure, deterministic normalization of a CostSpec into a monthly USD range.
 * Every assumption used (seat count, hourly->monthly conversion, assumed
 * task volume) must be surfaced by the caller into EngineResult.assumptions.
 */
export function normalizeMonthlyCost(
  spec: CostSpec,
  hoursPerWeek: number,
): { low: number; high: number; assumption: string } {
  switch (spec.basis) {
    case "monthly_flat":
      return {
        low: spec.monthlyCostLow,
        high: spec.monthlyCostHigh,
        assumption: "Flat monthly subscription price.",
      };
    case "per_seat_monthly":
      return {
        low: spec.perSeatCostLow * spec.seats,
        high: spec.perSeatCostHigh * spec.seats,
        assumption: "Priced assuming 1 seat.",
      };
    case "hourly":
      return {
        low: spec.hourlyCostLow * hoursPerWeek * WEEKS_PER_MONTH,
        high: spec.hourlyCostHigh * hoursPerWeek * WEEKS_PER_MONTH,
        assumption: `Hourly rate x ${hoursPerWeek} hrs/wk x ${WEEKS_PER_MONTH} weeks/month.`,
      };
    case "per_task":
      return {
        low: spec.perOccurrenceCostLow * spec.assumedMonthlyVolume,
        high: spec.perOccurrenceCostHigh * spec.assumedMonthlyVolume,
        assumption: `Per-occurrence cost x assumed ${spec.assumedMonthlyVolume}/month volume.`,
      };
  }
}

// ---------------------------------------------------------------------------
// Catalog: capabilities, tool options, outsource options, hire rate cards

export const CapabilitySchema = z.object({
  id: z.string(),
  label: z.string(),
});
export type Capability = z.infer<typeof CapabilitySchema>;

export const ToolOptionSchema = z.object({
  id: z.string(),
  capabilityId: z.string(),
  name: z.string(),
  costSpec: CostSpecSchema,
  // Same aggregationKey = same underlying subscription, deduped in rollup.
  // INVARIANT (enforced by data-integrity test): any two ToolOptions
  // sharing an aggregationKey must have byte-identical costSpec, and that
  // costSpec's basis must be "monthly_flat" or "per_seat_monthly" (fixed,
  // hours-independent pricing only) — this is what makes rollup dedup
  // order-independent.
  aggregationKey: z.string(),
  sourceUrl: z.string(),
  verifiedOn: z.string(), // ISO date, YYYY-MM-DD
});
export type ToolOption = z.infer<typeof ToolOptionSchema>;

export const OutsourceOptionSchema = z.object({
  id: z.string(),
  capabilityId: z.string(),
  providerType: z.string(),
  costSpec: CostSpecSchema,
  sourceUrl: z.string(),
  verifiedOn: z.string(),
  note: z.string(),
});
export type OutsourceOption = z.infer<typeof OutsourceOptionSchema>;

export const HireRateCardSchema = z.object({
  functionArea: FunctionAreaSchema,
  roleLabel: z.string(),
  hourlyRateLow: z.number().positive(),
  hourlyRateHigh: z.number().positive(),
  sourceUrl: z.string(),
  verifiedOn: z.string(),
});
export type HireRateCard = z.infer<typeof HireRateCardSchema>;

export const FunctionAreaFallbackSchema = z.object({
  functionArea: FunctionAreaSchema,
  fallbackToolOptionId: z.string(),
  fallbackOutsourceOptionId: z.string(),
});
export type FunctionAreaFallback = z.infer<typeof FunctionAreaFallbackSchema>;

// ---------------------------------------------------------------------------
// Taxonomy

export const TaxonomyTaskSchema = z.object({
  id: z.string(),
  label: z.string(),
  functionArea: FunctionAreaSchema,
  keywords: z.array(z.string()).min(1),
  suggestedHoursPerWeekRange: z.tuple([z.number().positive(), z.number().positive()]),
  agencyArchetypes: z.array(AgencyArchetypeSchema).min(1),
  defaultRecommendedMode: ModeSchema,
  // 0..1, oversightHoursPerWeek = hoursPerWeek * this, for NON-overridden verdicts
  defaultOversightFraction: z.number().min(0).max(1),
  defaultRationale: z.string(),
  // required (by data-integrity test, not zod) iff defaultRecommendedMode === AUTOMATE
  defaultToolOptionId: z.string().optional(),
  // required (by data-integrity test) iff defaultRecommendedMode === OUTSOURCE
  defaultOutsourceOptionId: z.string().optional(),
});
export type TaxonomyTask = z.infer<typeof TaxonomyTaskSchema>;

// ---------------------------------------------------------------------------
// Engine input/output

export const EngineTaskInputSchema = z.object({
  taskId: z.string(),
  hoursPerWeek: z.number().finite().positive().max(80),
});
export type EngineTaskInput = z.infer<typeof EngineTaskInputSchema>;

export const ModeOverrideSchema = z.object({
  taskId: z.string(),
  selectedMode: ModeSchema,
  overrideReason: z.string().trim().min(1),
});
export type ModeOverride = z.infer<typeof ModeOverrideSchema>;

export const EngineInputSchema = z
  .object({
    tasks: z.array(EngineTaskInputSchema).min(1),
    overrides: z.array(ModeOverrideSchema).optional(),
    taxonomyVersion: z.string(),
  })
  .refine(
    (input) => {
      const ids = input.tasks.map((t) => t.taskId);
      return new Set(ids).size === ids.length;
    },
    { message: "Duplicate taskId in EngineInput.tasks" },
  );
export type EngineInput = z.infer<typeof EngineInputSchema>;

export interface Verdict {
  taskId: string;
  taskLabel: string;
  functionArea: FunctionArea;
  hoursPerWeek: number;
  recommendedMode: Mode;
  selectedMode: Mode;
  overrideReason?: string;
  humanOversightHoursPerWeek: number; // invariant: 0 <= x <= hoursPerWeek
  rationale: string;
  costRangeLow: number;
  costRangeHigh: number;
  costBasis: CostBasis;
  currency: "USD";
  sourceUrl: string;
  verifiedOn: string;
  aggregationKey: string | null; // null for OUTSOURCE/HIRE (no aggregation mechanism in v1)
}

export interface EngineResult {
  taxonomyVersion: string;
  calcVersion: string;
  verdicts: Verdict[];
  rollup: {
    automateCostMonthlyLow: number;
    automateCostMonthlyHigh: number;
    outsourceCostMonthlyLow: number;
    outsourceCostMonthlyHigh: number;
    hireHoursPerWeek: number;
    oversightHoursPerWeek: number;
    hireCostMonthlyLow: number;
    hireCostMonthlyHigh: number;
  };
  assumptions: string[];
  exclusions: string[];
  warnings: string[];
}

export class EngineError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EngineError";
  }
}

export const CURRENCY = "USD" as const;
export const OVERRIDE_OVERSIGHT_FRACTION = 0.25;

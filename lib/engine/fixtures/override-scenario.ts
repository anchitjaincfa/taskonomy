import type { EngineInput } from "@/lib/engine/types";
import { CURRENT_TAXONOMY_VERSION } from "@/lib/engine/data/taxonomy";

/**
 * Exercises ModeOverride in both directions:
 * - resource_capacity_planning: default HIRE -> overridden to AUTOMATE
 *   (resolves via the scheduling_coordination fallback tool, tool_calendly)
 * - client_invoicing: default AUTOMATE -> overridden to HIRE
 *   (resolves via the finance_billing_bookkeeping hire rate card)
 */
export const OVERRIDE_SCENARIO_INPUT: EngineInput = {
  taxonomyVersion: CURRENT_TAXONOMY_VERSION,
  tasks: [
    { taskId: "resource_capacity_planning", hoursPerWeek: 3 },
    { taskId: "client_invoicing", hoursPerWeek: 2 },
  ],
  overrides: [
    {
      taskId: "resource_capacity_planning",
      selectedMode: "AUTOMATE",
      overrideReason: "We already pay for scheduling software; templated capacity planning is good enough for now.",
    },
    {
      taskId: "client_invoicing",
      selectedMode: "HIRE",
      overrideReason: "Client billing is sensitive enough that we want a person to own it directly.",
    },
  ],
};

export const OVERRIDE_SCENARIO_EXPECTED = {
  automateCostMonthlyLow: 10, // resource_capacity_planning via fallback tool_calendly
  automateCostMonthlyHigh: 12,
  outsourceCostMonthlyLow: 0,
  outsourceCostMonthlyHigh: 0,
  hireHoursPerWeek: 2, // client_invoicing only
  hireCostMonthlyLow: 173, // round(20 * 2 * 4.33)
  hireCostMonthlyHigh: 242, // round(28 * 2 * 4.33)
  oversightHoursPerWeek: 0.75, // resource_capacity_planning override: 3 * 0.25; client_invoicing HIRE: 0
};

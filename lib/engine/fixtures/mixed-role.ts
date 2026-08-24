import type { EngineInput } from "@/lib/engine/types";
import { CURRENT_TAXONOMY_VERSION } from "@/lib/engine/data/taxonomy";

/**
 * Mixed role — exercises all three modes (AUTOMATE, OUTSOURCE, HIRE) with no
 * overrides. Two HIRE tasks from different function areas (different hire
 * rate cards), one OUTSOURCE, two AUTOMATE with distinct tool subscriptions
 * (no aggregation overlap here — that's covered by clean-role).
 */
export const MIXED_ROLE_INPUT: EngineInput = {
  taxonomyVersion: CURRENT_TAXONOMY_VERSION,
  tasks: [
    { taskId: "project_setup_kickoff", hoursPerWeek: 5 }, // HIRE, project_delivery_ops
    { taskId: "resource_capacity_planning", hoursPerWeek: 3 }, // HIRE, scheduling_coordination
    { taskId: "bookkeeping_expense_categorization", hoursPerWeek: 5 }, // OUTSOURCE
    { taskId: "client_invoicing", hoursPerWeek: 2 }, // AUTOMATE (QuickBooks)
    { taskId: "pto_tracking", hoursPerWeek: 1 }, // AUTOMATE (BambooHR)
  ],
};

export const MIXED_ROLE_EXPECTED = {
  automateCostMonthlyLow: 288, // 38 (QuickBooks) + 250 (BambooHR)
  automateCostMonthlyHigh: 375, // 75 + 300
  outsourceCostMonthlyLow: 300,
  outsourceCostMonthlyHigh: 900,
  hireHoursPerWeek: 8, // 5 + 3
  hireCostMonthlyLow: 888, // round(29*5*4.33)=628 + round(20*3*4.33)=260
  hireCostMonthlyHigh: 1351, // round(45*5*4.33)=974 + round(29*3*4.33)=377
  oversightHoursPerWeek: 1.3, // 0 (hire) + 0 (hire) + 5*0.15=0.75 + 2*0.2=0.4 + 1*0.15=0.15
};

import type { EngineInput } from "@/lib/engine/types";
import { CURRENT_TAXONOMY_VERSION } from "@/lib/engine/data/taxonomy";

/**
 * Clean, unambiguous "ops coordinator" role — 10 tasks, all AUTOMATE by
 * default. Deliberately includes two Calendly tasks (inbox_calendar_mgmt +
 * internal_meeting_scheduling) and two Harvest tasks (utilization_tracking +
 * timesheet_chasing) to exercise aggregation dedup in the rollup.
 *
 * Expected values hand-computed from lib/engine/data/catalog.ts — see
 * calculate.test.ts for the exact assertions.
 */
export const CLEAN_ROLE_INPUT: EngineInput = {
  taxonomyVersion: CURRENT_TAXONOMY_VERSION,
  tasks: [
    { taskId: "inbox_calendar_mgmt", hoursPerWeek: 6 },
    { taskId: "travel_expense_prep", hoursPerWeek: 3 },
    { taskId: "meeting_notes_followup", hoursPerWeek: 5 },
    { taskId: "utilization_tracking", hoursPerWeek: 3 },
    { taskId: "timesheet_chasing", hoursPerWeek: 2 },
    { taskId: "client_status_reports", hoursPerWeek: 4 },
    { taskId: "internal_meeting_scheduling", hoursPerWeek: 2 },
    { taskId: "client_invoicing", hoursPerWeek: 2 },
    { taskId: "pto_tracking", hoursPerWeek: 1 },
    { taskId: "crm_pipeline_hygiene", hoursPerWeek: 3 },
  ],
};

export const CLEAN_ROLE_EXPECTED = {
  automateCostMonthlyLow: 360,
  automateCostMonthlyHigh: 469,
  outsourceCostMonthlyLow: 0,
  outsourceCostMonthlyHigh: 0,
  hireHoursPerWeek: 0,
  hireCostMonthlyLow: 0,
  hireCostMonthlyHigh: 0,
  oversightHoursPerWeek: 7.4,
};

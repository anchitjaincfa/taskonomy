import type {
  Capability,
  ToolOption,
  OutsourceOption,
  HireRateCard,
  FunctionAreaFallback,
} from "@/lib/engine/types";

/**
 * Catalog seed data — capabilities, tool options, outsource options, hire
 * rate cards, per-function-area fallbacks.
 *
 * OWNED BY THE INTEGRATION PASS. See AGENTS.md.
 *
 * Pricing was researched live (web search) on 2026-08-23. Every entry links
 * a real vendor pricing page or a real third-party market-rate source as
 * `sourceUrl`. These are public list prices / market rate estimates, not a
 * live-quoted feed — the product surfaces a "confirm current pricing"
 * disclaimer next to every cost figure (see lib/engine/constants.ts and the
 * report UI).
 */

const VERIFIED_ON = "2026-08-23";

export const CAPABILITIES: Capability[] = [
  { id: "cap_scheduling", label: "Scheduling automation" },
  { id: "cap_expense_mgmt", label: "Expense management" },
  { id: "cap_transcription_notes", label: "Meeting transcription & notes" },
  { id: "cap_project_pm", label: "Project management" },
  { id: "cap_time_tracking", label: "Time tracking & timesheets" },
  { id: "cap_docs_reporting", label: "Docs, wiki & client reporting" },
  { id: "cap_invoicing_bookkeeping", label: "Invoicing & bookkeeping" },
  { id: "cap_esignature_contracts", label: "E-signature & contract admin" },
  { id: "cap_hr_admin", label: "HR / PTO administration" },
  { id: "cap_crm", label: "CRM & pipeline" },
  { id: "cap_automation", label: "Workflow automation" },
  { id: "cap_va_admin", label: "General virtual-assistant admin support" },
  { id: "cap_bookkeeping_outsource", label: "Outsourced bookkeeping service" },
  { id: "cap_sdr_outsource", label: "Outsourced SDR / lead qualification" },
  { id: "cap_research_outsource", label: "Outsourced research analyst" },
  { id: "cap_data_entry_outsource", label: "Outsourced data entry / CRM cleanup" },
  { id: "cap_peo_outsource", label: "Outsourced HR/PEO onboarding admin" },
];

// ---------------------------------------------------------------------------
// Tool options (AUTOMATE). One option per real tool; multiple taxonomy tasks
// may reference the SAME id, which is what makes rollup aggregation dedup
// trivially correct (same id -> byte-identical costSpec, by construction).

export const TOOL_OPTIONS: ToolOption[] = [
  {
    id: "tool_calendly",
    capabilityId: "cap_scheduling",
    name: "Calendly (Standard plan)",
    costSpec: { basis: "per_seat_monthly", perSeatCostLow: 10, perSeatCostHigh: 12, seats: 1 },
    aggregationKey: "agg_calendly",
    sourceUrl: "https://calendly.com/pricing",
    verifiedOn: VERIFIED_ON,
  },
  {
    id: "tool_expensify",
    capabilityId: "cap_expense_mgmt",
    name: "Expensify (Collect–Control plan)",
    costSpec: { basis: "per_seat_monthly", perSeatCostLow: 5, perSeatCostHigh: 9, seats: 1 },
    aggregationKey: "agg_expensify",
    sourceUrl: "https://www.expensify.com/pricing",
    verifiedOn: VERIFIED_ON,
  },
  {
    id: "tool_otter",
    capabilityId: "cap_transcription_notes",
    name: "Otter.ai (Business plan)",
    costSpec: { basis: "per_seat_monthly", perSeatCostLow: 20, perSeatCostHigh: 30, seats: 1 },
    aggregationKey: "agg_otter",
    sourceUrl: "https://otter.ai/pricing",
    verifiedOn: VERIFIED_ON,
  },
  {
    id: "tool_asana",
    capabilityId: "cap_project_pm",
    name: "Asana (Starter plan)",
    costSpec: { basis: "per_seat_monthly", perSeatCostLow: 10.99, perSeatCostHigh: 13.49, seats: 1 },
    aggregationKey: "agg_asana",
    sourceUrl: "https://asana.com/pricing",
    verifiedOn: VERIFIED_ON,
  },
  {
    id: "tool_harvest",
    capabilityId: "cap_time_tracking",
    name: "Harvest (Teams plan)",
    costSpec: { basis: "per_seat_monthly", perSeatCostLow: 9, perSeatCostHigh: 11, seats: 1 },
    aggregationKey: "agg_harvest",
    sourceUrl: "https://www.getharvest.com/pricing",
    verifiedOn: VERIFIED_ON,
  },
  {
    id: "tool_notion",
    capabilityId: "cap_docs_reporting",
    name: "Notion (Plus plan)",
    costSpec: { basis: "per_seat_monthly", perSeatCostLow: 10, perSeatCostHigh: 12, seats: 1 },
    aggregationKey: "agg_notion",
    sourceUrl: "https://www.notion.com/pricing",
    verifiedOn: VERIFIED_ON,
  },
  {
    id: "tool_quickbooks",
    capabilityId: "cap_invoicing_bookkeeping",
    name: "QuickBooks Online (Simple Start–Essentials)",
    costSpec: { basis: "monthly_flat", monthlyCostLow: 38, monthlyCostHigh: 75 },
    aggregationKey: "agg_quickbooks",
    sourceUrl: "https://quickbooks.intuit.com/pricing/",
    verifiedOn: VERIFIED_ON,
  },
  {
    id: "tool_docusign",
    capabilityId: "cap_esignature_contracts",
    name: "DocuSign (Standard plan)",
    costSpec: { basis: "per_seat_monthly", perSeatCostLow: 30, perSeatCostHigh: 45, seats: 1 },
    aggregationKey: "agg_docusign",
    sourceUrl: "https://www.docusign.com/pricing",
    verifiedOn: VERIFIED_ON,
  },
  {
    id: "tool_bamboohr",
    capabilityId: "cap_hr_admin",
    name: "BambooHR (Core–Pro, ≤25 employees)",
    costSpec: { basis: "monthly_flat", monthlyCostLow: 250, monthlyCostHigh: 300 },
    aggregationKey: "agg_bamboohr",
    sourceUrl: "https://www.bamboohr.com/pricing/",
    verifiedOn: VERIFIED_ON,
  },
  {
    id: "tool_hubspot",
    capabilityId: "cap_crm",
    name: "HubSpot (Starter, per seat)",
    costSpec: { basis: "per_seat_monthly", perSeatCostLow: 18, perSeatCostHigh: 20, seats: 1 },
    aggregationKey: "agg_hubspot",
    sourceUrl: "https://www.hubspot.com/pricing/all-products",
    verifiedOn: VERIFIED_ON,
  },
  {
    id: "tool_zapier",
    capabilityId: "cap_automation",
    name: "Zapier (Starter plan)",
    costSpec: { basis: "monthly_flat", monthlyCostLow: 19.99, monthlyCostHigh: 29.99 },
    aggregationKey: "agg_zapier",
    sourceUrl: "https://zapier.com/pricing",
    verifiedOn: VERIFIED_ON,
  },
];

// ---------------------------------------------------------------------------
// Outsource options

export const OUTSOURCE_OPTIONS: OutsourceOption[] = [
  {
    id: "outsource_general_va",
    capabilityId: "cap_va_admin",
    providerType: "General virtual assistant (part-time admin/ops retainer)",
    costSpec: { basis: "monthly_flat", monthlyCostLow: 1200, monthlyCostHigh: 3500 },
    sourceUrl: "https://www.wishup.co/blog/how-much-does-a-virtual-assistant-cost/",
    verifiedOn: VERIFIED_ON,
    note: "Part-time-to-full-time admin/ops VA retainer, US small-business market rate.",
  },
  {
    id: "outsource_bookkeeping",
    capabilityId: "cap_bookkeeping_outsource",
    providerType: "Outsourced bookkeeping service",
    costSpec: { basis: "monthly_flat", monthlyCostLow: 300, monthlyCostHigh: 900 },
    sourceUrl:
      "https://cocountant.com/blog/bookkeeping/outsourced-bookkeeping-costs-2026-pricing-guide/",
    verifiedOn: VERIFIED_ON,
    note: "Mid-range monthly retainer for typical small-agency transaction volume.",
  },
  {
    id: "outsource_sdr",
    capabilityId: "cap_sdr_outsource",
    providerType: "Outsourced SDR / lead-qualification service",
    costSpec: { basis: "monthly_flat", monthlyCostLow: 3000, monthlyCostHigh: 8000 },
    sourceUrl: "https://revnew.com/blog/sdr-outsourcing-cost",
    verifiedOn: VERIFIED_ON,
    note: "Base monthly retainer band; hybrid retainer+per-appointment pricing is also common.",
  },
  {
    id: "outsource_research_analyst",
    capabilityId: "cap_research_outsource",
    providerType: "Freelance market/competitive research analyst",
    costSpec: { basis: "hourly", hourlyCostLow: 60, hourlyCostHigh: 110 },
    sourceUrl: "https://golance.com/hiring/best-freelance-market-researchers-hourly-rate",
    verifiedOn: VERIFIED_ON,
    note: "Experienced freelance-market average hourly rate (not junior/offshore floor).",
  },
  {
    id: "outsource_data_entry",
    capabilityId: "cap_data_entry_outsource",
    providerType: "Outsourced data entry / CRM cleanup service",
    costSpec: { basis: "hourly", hourlyCostLow: 12, hourlyCostHigh: 18 },
    sourceUrl: "https://callforce.global/services/data-entry-outsourcing/",
    verifiedOn: VERIFIED_ON,
    note: "Nearshore, US-timezone rate band (not lowest-cost offshore floor).",
  },
  {
    id: "outsource_peo_onboarding",
    capabilityId: "cap_peo_outsource",
    providerType: "Outsourced HR/PEO onboarding administration",
    costSpec: {
      basis: "per_task",
      perOccurrenceCostLow: 80,
      perOccurrenceCostHigh: 120,
      assumedMonthlyVolume: 2,
    },
    sourceUrl: "https://eorhq.com/guides/peo-cost-guide/",
    verifiedOn: VERIFIED_ON,
    note:
      "Per-employee-per-month PEO admin fee applied as a per-onboarding-event proxy cost, assuming 2 onboarding events/month for a small agency.",
  },
];

// ---------------------------------------------------------------------------
// Hire rate cards — one per function area, base hourly pay (not fully-loaded).

export const HIRE_RATE_CARDS: HireRateCard[] = [
  {
    functionArea: "exec_admin_support",
    roleLabel: "Executive Assistant",
    hourlyRateLow: 33,
    hourlyRateHigh: 50,
    sourceUrl: "https://www.glassdoor.com/Salaries/executive-assistant-salary-SRCH_KO0,19.htm",
    verifiedOn: VERIFIED_ON,
  },
  {
    functionArea: "project_delivery_ops",
    roleLabel: "Project Coordinator",
    hourlyRateLow: 29,
    hourlyRateHigh: 45,
    sourceUrl: "https://www.glassdoor.com/Salaries/project-coordinator-salary-SRCH_KO0,19.htm",
    verifiedOn: VERIFIED_ON,
  },
  {
    functionArea: "client_comms_reporting",
    roleLabel: "Client / Customer Success Account Manager",
    hourlyRateLow: 47,
    hourlyRateHigh: 55,
    sourceUrl:
      "https://www.salary.com/research/salary/listing/account-manager-customer-success-salary",
    verifiedOn: VERIFIED_ON,
  },
  {
    functionArea: "scheduling_coordination",
    roleLabel: "Scheduling Coordinator",
    hourlyRateLow: 20,
    hourlyRateHigh: 29,
    sourceUrl: "https://www.glassdoor.com/Salaries/scheduling-coordinator-salary-SRCH_KO0,22.htm",
    verifiedOn: VERIFIED_ON,
  },
  {
    functionArea: "finance_billing_bookkeeping",
    roleLabel: "Bookkeeper",
    hourlyRateLow: 20,
    hourlyRateHigh: 28,
    sourceUrl: "https://www.ziprecruiter.com/Salaries/Bookkeeper-Salary",
    verifiedOn: VERIFIED_ON,
  },
  {
    functionArea: "people_contractor_admin",
    roleLabel: "HR Coordinator",
    hourlyRateLow: 27,
    hourlyRateHigh: 40,
    sourceUrl: "https://www.glassdoor.com/Salaries/hr-coordinator-salary-SRCH_KO0,14.htm",
    verifiedOn: VERIFIED_ON,
  },
  {
    functionArea: "sales_revenue_ops",
    roleLabel: "Business Development Associate / Proposal Writer",
    hourlyRateLow: 21,
    hourlyRateHigh: 44,
    sourceUrl: "https://www.ziprecruiter.com/Salaries/Business-Development-Associate-Salary",
    verifiedOn: VERIFIED_ON,
  },
  {
    functionArea: "research_knowledge_mgmt",
    roleLabel: "Research Analyst",
    hourlyRateLow: 37,
    hourlyRateHigh: 48,
    sourceUrl: "https://www.glassdoor.com/Salaries/research-analyst-salary-SRCH_KO0,16.htm",
    verifiedOn: VERIFIED_ON,
  },
  {
    functionArea: "systems_data_workflow_admin",
    roleLabel: "IT Systems Administrator",
    hourlyRateLow: 34,
    hourlyRateHigh: 47,
    sourceUrl: "https://www.ziprecruiter.com/Salaries/It-Systems-Administrator-Salary",
    verifiedOn: VERIFIED_ON,
  },
];

// ---------------------------------------------------------------------------
// Per-function-area fallbacks (used ONLY when a task is overridden into a
// mode different from its own authored default — see types.ts doc comment).

export const FUNCTION_AREA_FALLBACKS: FunctionAreaFallback[] = [
  { functionArea: "exec_admin_support", fallbackToolOptionId: "tool_calendly", fallbackOutsourceOptionId: "outsource_general_va" },
  { functionArea: "project_delivery_ops", fallbackToolOptionId: "tool_harvest", fallbackOutsourceOptionId: "outsource_general_va" },
  { functionArea: "client_comms_reporting", fallbackToolOptionId: "tool_notion", fallbackOutsourceOptionId: "outsource_general_va" },
  { functionArea: "scheduling_coordination", fallbackToolOptionId: "tool_calendly", fallbackOutsourceOptionId: "outsource_general_va" },
  { functionArea: "finance_billing_bookkeeping", fallbackToolOptionId: "tool_quickbooks", fallbackOutsourceOptionId: "outsource_bookkeeping" },
  { functionArea: "people_contractor_admin", fallbackToolOptionId: "tool_docusign", fallbackOutsourceOptionId: "outsource_peo_onboarding" },
  { functionArea: "sales_revenue_ops", fallbackToolOptionId: "tool_hubspot", fallbackOutsourceOptionId: "outsource_sdr" },
  { functionArea: "research_knowledge_mgmt", fallbackToolOptionId: "tool_notion", fallbackOutsourceOptionId: "outsource_research_analyst" },
  { functionArea: "systems_data_workflow_admin", fallbackToolOptionId: "tool_zapier", fallbackOutsourceOptionId: "outsource_data_entry" },
];

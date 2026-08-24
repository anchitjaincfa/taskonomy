# Taskonomy — v4→v5 corrections (fixing all round-4 blockers, final gate)

Base: plan-v4-final.md flow/scope/sequencing all stand. This file is ONLY
the contract + process corrections Codex's round-4 review demanded.

## 1. Overrides now part of engine input (fixes: calculateRole couldn't
## recalc overrides)
```ts
type ModeOverride = { taskId: string; selectedMode: Mode; overrideReason: string }; // reason: trim().length > 0, enforced by zod
type EngineInput = { tasks: EngineTaskInput[]; overrides?: ModeOverride[]; taxonomyVersion: string };
// calculateRole(input) is the ONLY entry point — UI never computes a second
// "recalculated" total client-side; every edit re-calls calculateRole with
// updated overrides and replaces state wholesale (no partial patching).
```

## 2. Cost normalization made explicit (fixes: underspecified per_seat/
## hourly/per_task math)
```ts
type CostSpec =
  | { basis: "monthly_flat"; monthlyCostLow: number; monthlyCostHigh: number }
  | { basis: "per_seat_monthly"; perSeatCostLow: number; perSeatCostHigh: number; seats: 1 } // v1 always assumes 1 seat; documented in `assumptions`
  | { basis: "hourly"; hourlyCostLow: number; hourlyCostHigh: number } // normalized = hourly * hoursPerWeek * 4.33
  | { basis: "per_task"; perOccurrenceCostLow: number; perOccurrenceCostHigh: number; assumedMonthlyVolume: number }; // normalized = perOccurrence * assumedMonthlyVolume, documented assumption

// pure, unit-tested per basis:
declare function normalizeMonthlyCost(spec: CostSpec, hoursPerWeek: number): { low: number; high: number };
```
`ToolOption`/`OutsourceOption` now embed `CostSpec` instead of raw
`monthlyCostLow/High`. Every normalization assumption used gets pushed into
`EngineResult.assumptions` (e.g. "Zapier priced assuming 1 seat").

## 3. Aggregation vs. sum-of-line-items contradiction resolved
Rule, frozen: **verdict.costRangeLow/High = full attributable cost per task
(for row display). rollup totals = sum over DISTINCT `aggregationKey` groups
(first occurrence wins), not sum over verdicts.** Test asserts rollup against
deduplicated groups explicitly, not against raw verdict sum. UI shows a note
under the rollup: "Shared subscriptions are counted once in your total, even
if they cover multiple tasks below." Line items are never silently changed
to look artificially low — the dedup only happens at the rollup layer, and
it's explained.

## 4. Deterministic recommendations (fixes: nothing specified how mode/
## tool/rationale get chosen)
Recommendation is **authored content, not computed logic** — each of the 27
taxonomy tasks is hand-curated (by me, during step 2) with its own default
verdict baked in:
```ts
type TaxonomyTask = {
  id: string; label: string; functionArea: FunctionArea;
  keywords: string[]; suggestedHoursPerWeekRange: [number, number];
  agencyArchetypes: Array<"creative"|"dev"|"pr"|"performance_marketing"|"general">;
  defaultRecommendedMode: Mode;
  defaultOversightFraction: number; // 0..1, oversightHoursPerWeek = hoursPerWeek * this
  defaultRationale: string;
  defaultToolOptionId?: string;      // required if defaultRecommendedMode === AUTOMATE
  defaultOutsourceOptionId?: string; // required if defaultRecommendedMode === OUTSOURCE
};
```
`calculateRole` looks up the task's authored defaults, applies the user's
actual hours, applies any override, and computes cost via
`normalizeMonthlyCost`. No inference, no scoring — fully deterministic and
trivially testable. This is consistent with the taxonomy already being
hand-curated, not discovered.

## 5. HIRE cost via HireRateCard (unchanged from v4, now consistently wired
## through `defaultRecommendedMode === "HIRE"` tasks — no `toolOptionId`/
## `outsourceOptionId`, cost derived from the function area's rate card).

## 6. Fixture corrections
- `edge-cases.json` holds only JSON-representable bad input (duplicate
  task ids, zero/negative/excessive hours, reversed catalog ranges, missing
  catalog reference). **NaN/Infinity tested as inline TS literals in the
  engine test file, not in the JSON fixture** (JSON can't encode NaN).
- Add a 4th fixture: `override-scenario.json` exercising `ModeOverride` in
  both directions (AUTOMATE->HIRE and HIRE->AUTOMATE) with exact expected
  recalculated rollup.

## 7. `taxonomyVersion` mismatch handling (was unspecified)
`calculateRole` validates `input.taxonomyVersion === CURRENT_TAXONOMY_VERSION`
(exported constant next to the seed data) and throws a typed `EngineError`
on mismatch — never silently computes against a stale catalog. The app
always sends the current constant; a mismatch only fires on stale client
state (e.g. old cached bundle), surfaced as a friendly "please refresh"
error boundary, not a crash.

## 8. Data honesty (fixes: "sourced-looking" was not an acceptable bar)
No fabricated numbers presented as verified. Concretely: every `ToolOption`/
`OutsourceOption`/`HireRateCard` names a **real, real-world tool or role**
(Zapier, QuickBooks Online, Calendly, HubSpot, Notion, a virtual-assistant
agency rate, a US bookkeeper hourly rate, etc.), links to that vendor's
**real public pricing page** as `sourceUrl`, and prices are checked via live
web search during the data-authoring step (not recalled from memory) before
being committed. `verifiedOn` is the actual date this session did that
check. UI carries a disclaimer near every cost: "Public list pricing as of
[date] — confirm current rates before budgeting." This is the honest v1 bar:
real vendors, real linked pricing pages, freshly checked numbers, explicit
disclaimer — not a claim of contractually verified/live pricing feeds.

## 9. Agent ownership / race fixes (fixes: D/E overlap, B teaser risk, repo
## write races, dependency preinstall)
- Agent D (report pages) and Agent E (lead capture) get **fully disjoint
  directories**: E owns `/components/lead-form/**` only (a self-contained
  component + hook, no report-page edits). Only I (integration pass, step 6)
  import E's component into D's report page.
- Agent B (landing page) shows **zero computed numbers** anywhere — it may
  link to `/sample-report` (built by D from the frozen sample fixture) but
  authors no totals of its own.
- No subagent runs `git add`/`git commit`/`git push`. All subagents only
  edit files inside their allowlisted directories in the shared working
  tree; I alone stage/commit after each fan-out phase completes, which
  eliminates the parallel-write race without needing separate worktrees
  (paths are non-overlapping by construction).
- All dependencies (zod, vitest, shadcn components needed by any planned
  screen) are installed in step 1 (foundation) before any fan-out, so no
  subagent ever needs to touch `package.json`/lockfiles.
- Lead capture frozen as **mailto-only, no `/app/api/lead` route in v1**.
  Recipient: a clearly-labeled demo inbox placeholder
  (`hello@taskonomy.app`, documented in code as "swap for a real inbox
  before real use"). Mailto body is capped: name/email/company/role title +
  a short rollup summary (task counts + top-line totals only, not the full
  per-task table) to stay well under practical mailto URL length limits in
  common mail clients. The on-screen preview shows exactly this capped body,
  not the full report.

## Round 5 (final) question for Codex
Given corrections 1-9 above applied on top of plan-v4-final.md, and nothing
else changing: **is this now a clean, internally-consistent contract ready
to freeze and build, yes or no — and if no, what specifically still
blocks it?**

# Taskonomy — Plan v4 (FINAL, post round-3 Codex critique, pre-build gate-check)

## Scope decision (adopting Codex's "floor" recommendation from round 3)
Cutting further than v3: **LLM extraction removed entirely** (code and
promise — no "connect a model" surface anywhere in v1). **Neon/lead-DB
deferred** — mailto-only audit CTA for v1 (with a real preview of the
payload). **Taxonomy: 27 tasks**, 3 strong agency-specific tasks per each of
the 9 function areas, not 45-100. Rationale: taxonomy + pricing research has
to be created fresh this session, not pulled from an existing corpus —
Codex flagged this as the real feasibility constraint, not screen count.
Everything cut is because it can't be done *well* in-session, not because
it's unimportant — methodology, cost provenance, live editing, calculation
correctness, and the sample report are explicitly NOT cut.

## Flow (unchanged from v3 minus LLM step)
1. Landing page -> "Build a role" or view 1 read-only sample report
   (zero-gate, no lead capture required to see it).
2. **Task builder**: search/browse the 27-task taxonomy, add to role, set
   hours/week (suggested range shown, must confirm).
3. **Review screen**: proposed mode per task, editable with required
   override reason when changed from recommended.
4. **Report**: methodology, per-task table w/ sourced cost ranges + basis +
   verified-on dates, rollup, assumptions/exclusions, "Copy summary," audit
   CTA.
5. Audit CTA -> consent copy -> `mailto:` with a rendered preview of exactly
   what will be sent (name/email/company fields + report summary text).

## Canonical domain contract v2 (fixes all 4 structural blockers from
## round-3 critique — THIS is what gets frozen before any fan-out)
```ts
// /lib/engine/types.ts  (all validated with zod at every boundary)

type FunctionArea =
  | "exec_admin_support" | "project_delivery_ops" | "client_comms_reporting"
  | "scheduling_coordination" | "finance_billing_bookkeeping"
  | "people_contractor_admin" | "sales_revenue_ops"
  | "research_knowledge_mgmt" | "systems_data_workflow_admin";

type CostBasis = "monthly_flat" | "per_seat_monthly" | "hourly" | "per_task";
type Mode = "AUTOMATE" | "OUTSOURCE" | "HIRE";

type TaxonomyTask = {
  id: string; label: string; functionArea: FunctionArea;
  keywords: string[]; suggestedHoursPerWeekRange: [number, number];
  agencyArchetypes: Array<"creative" | "dev" | "pr" | "performance_marketing" | "general">;
  capabilityIds: string[];
};
type Capability = { id: string; label: string };

type ToolOption = {
  id: string; capabilityId: string; name: string;
  costBasis: CostBasis; currency: "USD";
  monthlyCostLow: number; monthlyCostHigh: number;
  aggregationKey: string; // same key = same subscription, deduped across tasks
  sourceUrl: string; verifiedOn: string;
};
type OutsourceOption = {
  id: string; capabilityId: string; providerType: string;
  costBasis: CostBasis; currency: "USD";
  monthlyCostLow: number; monthlyCostHigh: number;
  sourceUrl: string; verifiedOn: string; note: string;
};
// HIRE has an explicit sourced hourly rate range, not "no cost":
type HireRateCard = { functionArea: FunctionArea; hourlyRateLow: number;
  hourlyRateHigh: number; currency: "USD"; sourceUrl: string; verifiedOn: string };

// Only taxonomy-resolved tasks reach the engine. Unresolved input never does.
type EngineTaskInput = { taskId: string; hoursPerWeek: number }; // hoursPerWeek: finite, > 0, <= 80

type EngineInput = { tasks: EngineTaskInput[]; taxonomyVersion: string };

type Verdict = {
  taskId: string; taskLabel: string; hoursPerWeek: number; // snapshot for rendering
  recommendedMode: Mode;
  selectedMode: Mode; // defaults to recommendedMode; user can override
  overrideReason?: string; // required non-empty iff selectedMode !== recommendedMode
  humanOversightHoursPerWeek: number; // invariant: 0 <= x <= hoursPerWeek
  rationale: string;
  costRangeLow: number; costRangeHigh: number; costBasis: CostBasis; currency: "USD";
  toolOptionId?: string; outsourceOptionId?: string; // for source/verifiedOn lookup
};

type EngineResult = {
  taxonomyVersion: string; calcVersion: string;
  verdicts: Verdict[];
  rollup: {
    automateCostMonthlyLow: number; automateCostMonthlyHigh: number; // after aggregationKey dedup
    outsourceCostMonthlyLow: number; outsourceCostMonthlyHigh: number;
    hireHoursPerWeek: number; oversightHoursPerWeek: number;
    hireCostMonthlyLow: number; hireCostMonthlyHigh: number; // from HireRateCard * hireHours
  };
  assumptions: string[]; exclusions: string[]; warnings: string[];
};

// public engine signature (pure function, fully unit tested against fixtures):
declare function calculateRole(input: EngineInput): EngineResult;

// structured "suggest from description" is REMOVED from v1 scope entirely.
// Extraction surface does not exist in v1 — task builder is search/browse only.
```
Rounding policy: round all displayed costs to nearest $1; rollups computed
from unrounded verdict values then rounded once at display — assert this in
tests so UI totals are never independently recalculated.

## Fixtures (exact expected outputs, not vague descriptions)
1. `clean-role.json` -> `clean-role.expected.json` (~10 tasks, all matched,
   exact verdicts/rollup asserted byte-for-byte in tests).
2. `mixed-role.json` -> exact expected verdicts including at least one
   override scenario.
3. `edge-cases.json` -> duplicate task ids (reject), zero/negative/NaN/
   excessive (>80) hours (reject at input validation, never reach engine),
   reversed cost ranges in catalog (fail a data-integrity test, not runtime),
   missing catalog reference (fail data-integrity test).

## Eval / test gate (precise, per round-3 critique)
- Exact-match fixture tests (not fuzzy "recall targets") for clean + mixed.
- Edge-cases fixture: every listed bad input rejected at the correct layer
  (zod input validation vs. data-integrity test vs. engine invariant).
- Override in both directions tested; empty/whitespace-only reason rejected.
- Aggregation: two tasks sharing a `ToolOption.aggregationKey` charged once
  in rollup — explicit test.
- Rollup === sum of verdict line items post-rounding-policy — explicit test,
  not assumed.
- Add/edit/delete/re-add sequence test on the builder state reducer.
- Every rendered cost claim has currency + basis + source URL + verifiedOn
  in the DOM (report component test).
- `/report` direct nav / refresh with empty session state recovers to a
  clear empty-state, never crashes or fabricates data.
- Lead flow: no network/DB call before consent checkbox is checked; mailto
  href payload matches exactly what's rendered in the preview.
- Vercel deploy smoke test: build succeeds; `/`, `/build`, `/sample-report`
  hydrate client-side (not just 200 status); full flow completes against
  the production URL.

## Build sequencing (final — matches round-3 "non-negotiating agents" rules)
1. **Solo (me): foundation.** Next.js 16 + TS + Tailwind + shadcn scaffold,
   test runner (vitest), path aliases, lint/build scripts, directory layout,
   private GitHub repo created + pushed, Vercel project linked. Green
   `npm run build` baseline committed.
2. **Solo (me): contract freeze.** `/lib/engine/types.ts` + zod schemas,
   27-task taxonomy + capabilities + tool/outsource options + hire-rate
   cards (with real sourced-looking data, clearly dated), 3 fixtures +
   expected outputs, data-integrity tests. Commit green baseline #2. This
   is the hard stop-and-rebase boundary — nothing after this changes these
   files without going back through me.
3. **Parallel fan-out (subagents), non-overlapping file ownership:**
   - Agent A: engine implementation (`/lib/engine/calculate.ts` +
     `/lib/engine/*.test.ts`) against frozen fixtures.
   - Agent B: landing page + copy (`/app/page.tsx` + marketing components),
     consumes nothing from the engine.
   - (Infra: Vercel deploy config stays with me/foundation, not fanned out —
     avoids the "infra in parallel with engine" antipattern Codex flagged.)
4. **Solo (me): boundary freeze.** Once engine lands: publish
   `calculateRole()` signature usage examples, builder-state shape,
   review->report session handoff shape, sample-report fixture (a complete
   real `EngineResult`), lead-form request/response shape.
5. **Parallel fan-out (subagents), non-overlapping file ownership:**
   - Agent C: task builder + review screen (`/app/build/*`) — owns builder
     state together since it's shared mutable state.
   - Agent D: report page (`/app/report/*`, `/app/sample-report/*`) —
     consumes the frozen `EngineResult` fixture directly, no invented shape.
   - Agent E: lead-capture route + consent UI + mailto preview
     (`/app/api/lead` if kept, or pure client mailto — decided in step 4).
6. **Solo (me): integration pass.** Wire real engine output end-to-end
   (delete any mocks), run full eval/test gate, fix seams, `npm run build`.
7. **Deploy** to Vercel (private repo `taskonomy`, org `anchitjaincfa`),
   run the production smoke test, capture the live URL.

Ownership rules for every subagent: explicit file allowlist per agent; only
I touch `package.json`, layouts, global styles, aliases, and
`/lib/engine/types.ts`; agents must not invent equivalent types if they hit
a contract gap — that's a stop-and-report-back event, not a local fix.

## Round 4 questions for Codex (final gate-check before I start building)
1. Final adversarial pass on the v2 contract above — did it actually fix
   all 4 structural blockers you flagged, or is anything still broken?
2. Anything in the build sequencing that will still race/conflict once
   subagents are actually running (e.g., can B truly have zero engine
   dependency, or does landing-page copy end up needing rollup numbers for
   a "see example" teaser)?
3. Sign-off check: assuming this executes exactly as specified, is there
   any remaining reason this wouldn't be a legitimately shippable, honest
   v1 — or is it clear to build now?

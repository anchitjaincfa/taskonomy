# Taskonomy — v6 (FINAL FREEZE), fixes round-5's 2 remaining blockers

Base: plan-v4-final.md + plan-v5-corrections.md stand. This is the last
delta.

## Fix A: override targets are always resolvable
Add one fallback option per function area, always defined, used whenever a
task is overridden into a mode it has no task-specific option for:
```ts
type FunctionAreaFallback = {
  functionArea: FunctionArea;
  fallbackToolOptionId: string;       // generic "general automation stack" tool option for this area
  fallbackOutsourceOptionId: string;  // generic "general contractor/agency" outsource option for this area
  // HIRE always resolves via the existing per-area HireRateCard — no fallback needed there.
};
```
Resolution rule (frozen): to price a verdict in mode M for task T —
if M === "HIRE": use `HireRateCard[T.functionArea]`.
else if T has a mode-specific option for M (`defaultToolOptionId` for
AUTOMATE / `defaultOutsourceOptionId` for OUTSOURCE) **and** M equals T's
`defaultRecommendedMode`: use that task-specific option.
else: use `FunctionAreaFallback[T.functionArea]`'s option for M.
This makes every `(task, mode)` pair resolvable — required for the
HIRE→AUTOMATE and AUTOMATE→HIRE (etc.) override fixtures — without needing
a full per-task option matrix.

## Fix B: aggregation made order-independent
Rule, frozen: **an `aggregationKey` may only be shared across `ToolOption`s
whose `CostSpec` is identical AND whose basis is `monthly_flat` or
`per_seat_monthly`** (i.e. fixed, hours-independent pricing only —
`hourly`/`per_task` bases scale per-task and must never share a key).
Data-integrity test enforces this at build time: any two options sharing an
`aggregationKey` must have byte-identical `CostSpec`. Because grouped items
are provably identical, "first occurrence wins" during dedup is no longer
order-dependent — any occurrence gives the same value. OUTSOURCE and HIRE
costs have no aggregation mechanism in v1 and are always summed per task
(stated explicitly, since Codex asked).

## Fix C: override effect on oversight + rationale (was unspecified)
Frozen rule inside `calculateRole`:
- `selectedMode` differs from `recommendedMode` -> price via Fix A's
  resolution rule for the selected mode.
- `rationale` becomes: `"Manually set to {selectedMode} — original
  recommendation: {recommendedMode} ({defaultRationale})"` (a template,
  not authored per override).
- `humanOversightHoursPerWeek`:
  - override target `HIRE` -> `0` (the hired person performs the work
    directly; no separate oversight layer in v1).
  - override target `AUTOMATE` or `OUTSOURCE` -> `hoursPerWeek *
    OVERRIDE_OVERSIGHT_FRACTION` where `OVERRIDE_OVERSIGHT_FRACTION = 0.25`
    is one exported constant (not per-task, since we have no authored
    figure for a non-default mode) — documented in `assumptions` whenever
    it's used.
- Non-overridden verdicts keep using the task's authored
  `defaultOversightFraction` as before (unchanged from v5).

These three fixes are now fully deterministic, table-driven, and directly
testable in the `override-scenario.json` fixture (which now specifies exact
expected `costRangeLow/High`, `rationale` string, and
`humanOversightHoursPerWeek` for both override directions).

## Final question for Codex
With fixes A, B, C applied on top of v4+v5, is the contract now fully
frozen and ready to build — yes or no, and if no, what exactly remains?

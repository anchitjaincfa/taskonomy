# Working agreement for agents on this repo

This project was planned across 6 rounds of debate with Codex (see
`docs/plan-v4-final.md`, `docs/plan-v5-corrections.md`,
`docs/plan-v6-final-freeze.md` for the full trail) and is built by multiple
Claude subagents working in parallel on disjoint parts of the tree. To keep
that safe:

## File ownership (do not cross these lines)
- `lib/engine/types.ts`, `lib/engine/data/**`, `lib/engine/fixtures/**`:
  owned by the integration pass only. If your task seems to require
  changing these, STOP and report back instead of editing them — that's a
  contract gap, not a local fix.
- `package.json`, `package-lock.json`, `app/layout.tsx`, `app/globals.css`,
  path aliases, `components.json`: owned by the foundation/integration
  pass only. All dependencies and shadcn components needed for the whole
  app were pre-installed before fan-out — you should not need new ones. If
  you do, stop and report back.
- Every other subagent gets an explicit file/directory allowlist in its task
  prompt. Only touch files inside that allowlist.

## Git
- Subagents do not run `git add`/`git commit`/`git push`. The integration
  pass stages and commits after each fan-out phase completes.

## The engine contract
- `calculateRole(input: EngineInput): EngineResult` in `lib/engine/calculate.ts`
  is the ONLY way to get recommendations/costs. Never recompute totals
  independently in a UI component — call the engine and render its output.
- The report page must render `EngineResult` fields as-is (including
  `sourceUrl`/`verifiedOn` per cost, `assumptions`/`exclusions`/`warnings`)
  — don't invent a different shape.

## Honesty bar
- Every dollar figure in the product must trace to a real `sourceUrl` and
  `verifiedOn` date in the catalog data. No invented numbers presented as
  sourced.

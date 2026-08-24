import { z } from "zod";
import { EngineTaskInputSchema, ModeOverrideSchema, type EngineInput } from "@/lib/engine/types";
import { CURRENT_TAXONOMY_VERSION } from "@/lib/engine/data/taxonomy";

/**
 * The builder (/app/build) -> report (/app/report) handoff contract.
 *
 * Deliberately NOT persisted server-side or in localStorage — sessionStorage
 * only, so it's gone when the tab closes, consistent with the product's "not
 * stored unless you submit the audit request" privacy promise. /report reads
 * this and calls calculateRole() itself; it never receives a precomputed
 * EngineResult, so the engine is always the single source of truth.
 *
 * OWNED BY THE INTEGRATION PASS (small + shared — see AGENTS.md). The
 * builder writes it via `setSessionRole`; the report page reads it via
 * `getSessionRole`. Direct navigation / refresh on /report with nothing
 * stored (or invalid/corrupt JSON) must render a graceful empty state, not
 * crash or fabricate data — `getSessionRole` returns `null` in that case.
 */

const STORAGE_KEY = "taskonomy.sessionRole.v1";

const SessionRoleSchema = z.object({
  roleTitle: z.string().trim().min(1).max(120),
  tasks: z.array(EngineTaskInputSchema).min(1),
  overrides: z.array(ModeOverrideSchema).optional(),
});
export type SessionRole = z.infer<typeof SessionRoleSchema>;

export function setSessionRole(role: SessionRole): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(SessionRoleSchema.parse(role)));
  } catch {
    // sessionStorage can throw in private-browsing/blocked-storage contexts;
    // the builder should treat a thrown setSessionRole as "handoff failed"
    // and keep the user on /build rather than navigating to a dead /report.
    throw new Error("Could not save your role to this browser session.");
  }
}

/** Returns null on missing/corrupt/invalid state — never throws. */
export function getSessionRole(): SessionRole | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = SessionRoleSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function clearSessionRole(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

/** Convenience: build a full EngineInput from a stored SessionRole. */
export function toEngineInput(role: SessionRole): EngineInput {
  return {
    tasks: role.tasks,
    overrides: role.overrides,
    taxonomyVersion: CURRENT_TAXONOMY_VERSION,
  };
}

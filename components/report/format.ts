import type { CostBasis } from "@/lib/engine/types";

/** Shared formatting helpers for the report UI. Pure functions, no JSX. */

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function formatUsd(n: number): string {
  return usdFormatter.format(n);
}

export function formatUsdRange(low: number, high: number): string {
  if (low === high) return formatUsd(low);
  return `${formatUsd(low)}–${formatUsd(high)}`;
}

export function formatHours(n: number): string {
  // Trim trailing zeros (e.g. 7.4 stays 7.4, 3 stays 3, 3.00 -> 3)
  return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}

export const COST_BASIS_LABELS: Record<CostBasis, string> = {
  monthly_flat: "flat monthly",
  per_seat_monthly: "per-seat monthly",
  hourly: "hourly billing",
  per_task: "per-task billing",
};

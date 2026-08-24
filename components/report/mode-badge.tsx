import { cn } from "@/lib/utils";
import type { Mode } from "@/lib/engine/types";

const MODE_STYLES: Record<Mode, string> = {
  AUTOMATE:
    "bg-blue-500/10 text-blue-700 dark:bg-blue-400/10 dark:text-blue-300",
  OUTSOURCE:
    "bg-amber-500/10 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300",
  HIRE:
    "bg-purple-500/10 text-purple-700 dark:bg-purple-400/10 dark:text-purple-300",
};

const MODE_LABELS: Record<Mode, string> = {
  AUTOMATE: "Automate",
  OUTSOURCE: "Outsource",
  HIRE: "Hire",
};

export function ModeBadge({ mode, className }: { mode: Mode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 rounded-4xl px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        MODE_STYLES[mode],
        className,
      )}
    >
      {MODE_LABELS[mode]}
    </span>
  );
}

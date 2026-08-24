import { cn } from "@/lib/utils";
import type { Mode } from "@/lib/engine/types";

// Accent colors drawn from Stanford's public secondary palette (Bright Red,
// Gold, Teal) — see identity.stanford.edu/design-elements/color/ — kept
// distinct from --primary (Cardinal Red) so the three modes stay legible
// against each other.
const MODE_STYLES: Record<Mode, string> = {
  AUTOMATE:
    "bg-[#B1040E]/10 text-[#8C1515] dark:bg-[#E0483F]/10 dark:text-[#E88A84]",
  OUTSOURCE:
    "bg-[#B26F16]/10 text-[#8A5511] dark:bg-[#EAAB00]/10 dark:text-[#EAAB00]",
  HIRE:
    "bg-[#009B76]/10 text-[#00755A] dark:bg-[#00C08F]/10 dark:text-[#3FD3AC]",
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

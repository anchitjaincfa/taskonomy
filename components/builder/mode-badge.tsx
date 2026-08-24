import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { Mode } from "@/lib/engine/types"

export const MODE_LABELS: Record<Mode, string> = {
  AUTOMATE: "Automate",
  OUTSOURCE: "Outsource",
  HIRE: "Hire",
}

const MODE_STYLES: Record<Mode, string> = {
  AUTOMATE:
    "border-blue-500/25 bg-blue-500/10 text-blue-700 dark:border-blue-400/30 dark:bg-blue-400/10 dark:text-blue-400",
  OUTSOURCE:
    "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-400",
  HIRE:
    "border-violet-500/25 bg-violet-500/10 text-violet-700 dark:border-violet-400/30 dark:bg-violet-400/10 dark:text-violet-400",
}

interface ModeBadgeProps {
  mode: Mode
  className?: string
}

export function ModeBadge({ mode, className }: ModeBadgeProps) {
  return (
    <Badge variant="outline" className={cn(MODE_STYLES[mode], className)}>
      {MODE_LABELS[mode]}
    </Badge>
  )
}

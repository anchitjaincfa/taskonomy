import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { Mode } from "@/lib/engine/types"

export const MODE_LABELS: Record<Mode, string> = {
  AUTOMATE: "Automate",
  OUTSOURCE: "Outsource",
  HIRE: "Hire",
}

// Accent colors drawn from Stanford's public secondary palette (Bright Red,
// Gold, Teal) — see identity.stanford.edu/design-elements/color/ — kept
// distinct from --primary (Cardinal Red) so the three modes stay legible
// against each other.
const MODE_STYLES: Record<Mode, string> = {
  AUTOMATE:
    "border-[#B1040E]/25 bg-[#B1040E]/10 text-[#8C1515] dark:border-[#E0483F]/30 dark:bg-[#E0483F]/10 dark:text-[#E88A84]",
  OUTSOURCE:
    "border-[#B26F16]/25 bg-[#B26F16]/10 text-[#8A5511] dark:border-[#EAAB00]/30 dark:bg-[#EAAB00]/10 dark:text-[#EAAB00]",
  HIRE:
    "border-[#009B76]/25 bg-[#009B76]/10 text-[#00755A] dark:border-[#00C08F]/30 dark:bg-[#00C08F]/10 dark:text-[#3FD3AC]",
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

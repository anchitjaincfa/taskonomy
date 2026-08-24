"use client"

import { ExternalLinkIcon, PencilIcon } from "lucide-react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { ModeBadge } from "@/components/builder/mode-badge"
import { HoursInput } from "@/components/builder/hours-input"
import { FUNCTION_AREA_LABELS, type Verdict } from "@/lib/engine/types"

interface ReviewTableProps {
  verdicts: Verdict[]
  onHoursChange: (taskId: string, hours: number) => void
  onOverrideClick: (taskId: string) => void
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

function formatCostRange(low: number, high: number): string {
  if (low === high) return `${currencyFormatter.format(low)}/mo`
  return `${currencyFormatter.format(low)}–${currencyFormatter.format(high)}/mo`
}

/**
 * Renders calculateRole() output as-is per task: hours (editable), mode
 * badge, rationale, sourced cost range. No values are computed locally.
 */
export function ReviewTable({ verdicts, onHoursChange, onOverrideClick }: ReviewTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Task</TableHead>
          <TableHead>Hours/wk</TableHead>
          <TableHead>Mode</TableHead>
          <TableHead>Rationale</TableHead>
          <TableHead>Est. cost</TableHead>
          <TableHead className="text-right">Change</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {verdicts.map((verdict) => (
          <TableRow key={verdict.taskId}>
            <TableCell className="max-w-56 align-top whitespace-normal">
              <div className="flex flex-col gap-0.5 py-1">
                <span className="font-medium text-foreground">{verdict.taskLabel}</span>
                <span className="text-xs text-muted-foreground">
                  {FUNCTION_AREA_LABELS[verdict.functionArea]}
                </span>
              </div>
            </TableCell>
            <TableCell className="align-top">
              <HoursInput
                value={verdict.hoursPerWeek}
                onChange={(hours) => onHoursChange(verdict.taskId, hours)}
                className="w-20"
                aria-label={`Hours per week for ${verdict.taskLabel}`}
              />
            </TableCell>
            <TableCell className="align-top">
              <div className="flex flex-col items-start gap-1">
                <ModeBadge mode={verdict.selectedMode} />
                {verdict.selectedMode !== verdict.recommendedMode ? (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    was
                    <ModeBadge mode={verdict.recommendedMode} className="h-4 px-1.5 text-[0.65rem]" />
                  </span>
                ) : null}
              </div>
            </TableCell>
            <TableCell className="max-w-72 align-top text-sm whitespace-normal text-muted-foreground">
              <p>{verdict.rationale}</p>
              {verdict.overrideReason ? (
                <p className="mt-1 text-xs text-foreground/70 italic">
                  Override reason: {verdict.overrideReason}
                </p>
              ) : null}
            </TableCell>
            <TableCell className="align-top">
              <div className="flex flex-col gap-0.5">
                <span className="font-medium text-foreground">
                  {formatCostRange(verdict.costRangeLow, verdict.costRangeHigh)}
                </span>
                <a
                  href={verdict.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-fit items-center gap-0.5 text-xs text-muted-foreground hover:text-foreground hover:underline"
                >
                  source
                  <ExternalLinkIcon className="size-3" />
                </a>
                <span className="text-[0.65rem] text-muted-foreground">
                  verified {verdict.verifiedOn}
                </span>
              </div>
            </TableCell>
            <TableCell className="text-right align-top">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOverrideClick(verdict.taskId)}
              >
                <PencilIcon />
                Override
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

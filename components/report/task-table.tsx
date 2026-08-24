"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PencilLineIcon } from "lucide-react";
import type { Verdict } from "@/lib/engine/types";
import { FUNCTION_AREA_LABELS } from "@/lib/engine/types";
import { ModeBadge } from "./mode-badge";
import { SourceLink } from "./source-link";
import { COST_BASIS_LABELS, formatHours, formatUsdRange } from "./format";

export function TaskTable({ verdicts }: { verdicts: Verdict[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Task-by-task breakdown</CardTitle>
        <p className="text-sm text-muted-foreground">
          {verdicts.length} task{verdicts.length === 1 ? "" : "s"} evaluated against the taxonomy.
        </p>
      </CardHeader>
      <CardContent className="px-0 sm:px-(--card-spacing)">
        <div className="overflow-x-auto px-(--card-spacing) sm:px-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-48">Task</TableHead>
                <TableHead className="min-w-40">Function area</TableHead>
                <TableHead className="text-right">Hrs/wk</TableHead>
                <TableHead>Mode</TableHead>
                <TableHead className="min-w-56">Rationale</TableHead>
                <TableHead className="min-w-36 text-right">Cost / mo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {verdicts.map((v) => (
                <TaskRow key={v.taskId} verdict={v} />
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

function TaskRow({ verdict }: { verdict: Verdict }) {
  const isOverridden = verdict.selectedMode !== verdict.recommendedMode;

  return (
    <TableRow>
      <TableCell className="whitespace-normal align-top font-medium">
        {verdict.taskLabel}
      </TableCell>
      <TableCell className="whitespace-normal align-top text-muted-foreground">
        {FUNCTION_AREA_LABELS[verdict.functionArea]}
      </TableCell>
      <TableCell className="text-right align-top tabular-nums">
        {formatHours(verdict.hoursPerWeek)}
      </TableCell>
      <TableCell className="align-top">
        <div className="flex flex-col gap-1">
          <ModeBadge mode={verdict.selectedMode} />
          {isOverridden && (
            <span className="inline-flex items-center gap-1 text-[0.65rem] text-muted-foreground">
              <PencilLineIcon className="size-3" />
              was {verdict.recommendedMode.toLowerCase()}
            </span>
          )}
        </div>
      </TableCell>
      <TableCell className="max-w-xs min-w-56 whitespace-normal align-top text-sm text-muted-foreground">
        <p>{verdict.rationale}</p>
        {isOverridden && verdict.overrideReason && (
          <p className="mt-1 rounded-md bg-muted px-2 py-1 text-xs text-foreground">
            You changed this — {verdict.overrideReason}
          </p>
        )}
        <p className="mt-1 text-xs">
          Oversight: {formatHours(verdict.humanOversightHoursPerWeek)} hrs/wk
        </p>
      </TableCell>
      <TableCell className="align-top text-right">
        <div className="flex flex-col items-end gap-1">
          <span className="font-medium tabular-nums">
            {formatUsdRange(verdict.costRangeLow, verdict.costRangeHigh)}
          </span>
          <span className="text-[0.65rem] text-muted-foreground">
            {COST_BASIS_LABELS[verdict.costBasis]}
          </span>
          <SourceLink sourceUrl={verdict.sourceUrl} verifiedOn={verdict.verifiedOn} />
        </div>
      </TableCell>
    </TableRow>
  );
}

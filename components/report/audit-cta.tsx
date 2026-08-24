import type { EngineResult } from "@/lib/engine/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LeadCaptureForm } from "@/components/lead-form/lead-capture-form";
import { SparklesIcon } from "lucide-react";

/**
 * Audit-request CTA. Wires the standalone LeadCaptureForm (components/lead-form/**)
 * to this report's EngineResult — derives the capped summary shape it expects
 * (task count + rollup totals) directly from `result`, nothing invented here.
 */
export function AuditCta({ roleTitle, result }: { roleTitle: string; result: EngineResult }) {
  return (
    <Card className="border-dashed">
      <CardHeader>
        <div className="flex items-center gap-2">
          <SparklesIcon className="size-4 text-primary" />
          <CardTitle className="text-base">Want a deeper 5-day automation audit?</CardTitle>
        </div>
        <CardDescription>
          A human reviews your setup and hands back a prioritized rollout plan
          — which tools to buy first, what to outsource now, and what to wait
          on hiring for.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <LeadCaptureForm
          roleTitle={roleTitle}
          taskCount={result.verdicts.length}
          automateCostMonthlyLow={result.rollup.automateCostMonthlyLow}
          automateCostMonthlyHigh={result.rollup.automateCostMonthlyHigh}
          outsourceCostMonthlyLow={result.rollup.outsourceCostMonthlyLow}
          outsourceCostMonthlyHigh={result.rollup.outsourceCostMonthlyHigh}
          hireHoursPerWeek={result.rollup.hireHoursPerWeek}
        />
      </CardContent>
    </Card>
  );
}

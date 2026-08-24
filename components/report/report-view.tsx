import type { EngineResult } from "@/lib/engine/types";
import { Toaster } from "@/components/ui/sonner";
import { ReportHeader } from "./report-header";
import { RollupSummary } from "./rollup-summary";
import { TaskTable } from "./task-table";
import { MethodologyBlock } from "./methodology-block";
import { CopySummaryButton } from "./copy-summary-button";
import { AuditCta } from "./audit-cta";
import { SampleBanner } from "./sample-banner";

/**
 * Shared report layout, rendered identically by /app/report and
 * /app/sample-report. All numbers come straight from `result` — nothing is
 * recomputed here.
 */
export function ReportView({
  roleTitle,
  result,
  isSample = false,
}: {
  roleTitle: string;
  result: EngineResult;
  isSample?: boolean;
}) {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-12">
      {isSample && <SampleBanner />}

      <ReportHeader roleTitle={roleTitle} taxonomyVersion={result.taxonomyVersion} />

      <RollupSummary result={result} />

      <div className="flex items-center justify-end">
        <CopySummaryButton roleTitle={roleTitle} result={result} />
      </div>

      <TaskTable verdicts={result.verdicts} />

      <MethodologyBlock
        assumptions={result.assumptions}
        exclusions={result.exclusions}
        warnings={result.warnings}
      />

      <AuditCta roleTitle={roleTitle} result={result} />

      <Toaster />
    </div>
  );
}

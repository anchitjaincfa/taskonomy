import type { Metadata } from "next";
import { calculateRole } from "@/lib/engine/calculate";
import { CLEAN_ROLE_INPUT } from "@/lib/engine/fixtures/clean-role";
import { ReportView } from "@/components/report/report-view";

export const metadata: Metadata = {
  title: "Sample report — Taskonomy",
  description:
    "See a sample Taskonomy report: which tasks to automate, outsource, or hire for, with sourced costs.",
};

const SAMPLE_ROLE_TITLE = "Operations Coordinator";

/**
 * Static, publicly viewable sample report — no lead gate. Runs the real
 * engine against a real fixture (CLEAN_ROLE_INPUT) so the numbers are
 * genuine, just not tied to a live session. The role title is invented for
 * display only and never passed into the engine input.
 */
export default function SampleReportPage() {
  const result = calculateRole(CLEAN_ROLE_INPUT);

  return <ReportView roleTitle={SAMPLE_ROLE_TITLE} result={result} isSample />;
}

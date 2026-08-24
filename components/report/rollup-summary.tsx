import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { EngineResult } from "@/lib/engine/types";
import { formatHours, formatUsdRange } from "./format";
import { BotIcon, UsersIcon, BriefcaseIcon, EyeIcon } from "lucide-react";

/**
 * The "staffing plan" headline card — a prominent summary derived entirely
 * from result.rollup and result.verdicts counts. Renders before the task
 * table, per spec.
 */
export function RollupSummary({ result }: { result: EngineResult }) {
  const { rollup, verdicts } = result;

  const automateCount = verdicts.filter((v) => v.selectedMode === "AUTOMATE").length;
  const outsourceCount = verdicts.filter((v) => v.selectedMode === "OUTSOURCE").length;
  const hireCount = verdicts.filter((v) => v.selectedMode === "HIRE").length;

  const headlineParts: string[] = [];
  if (automateCount > 0) {
    headlineParts.push(
      `${automateCount} task${automateCount === 1 ? "" : "s"} automate (${formatUsdRange(rollup.automateCostMonthlyLow, rollup.automateCostMonthlyHigh)}/mo in tools)`,
    );
  }
  if (outsourceCount > 0) {
    headlineParts.push(
      `${outsourceCount} task${outsourceCount === 1 ? "" : "s"} outsource (${formatUsdRange(rollup.outsourceCostMonthlyLow, rollup.outsourceCostMonthlyHigh)}/mo)`,
    );
  }
  if (hireCount > 0) {
    headlineParts.push(
      `${formatHours(rollup.hireHoursPerWeek)} hrs/wk need a real hire`,
    );
  }

  return (
    <Card className="ring-primary/15 bg-primary/[0.03]">
      <CardHeader>
        <CardTitle className="text-base">Your staffing plan, at a glance</CardTitle>
        <p className="text-sm text-muted-foreground">
          {headlineParts.length > 0
            ? headlineParts.join(" · ") + "."
            : "No tasks to summarize yet."}
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatBlock
            icon={<BotIcon className="size-4" />}
            label="Automate"
            sub={`${automateCount} task${automateCount === 1 ? "" : "s"}`}
            value={`${formatUsdRange(rollup.automateCostMonthlyLow, rollup.automateCostMonthlyHigh)}`}
            valueSub="/mo in tools"
            accent="text-blue-600 dark:text-blue-300"
          />
          <StatBlock
            icon={<BriefcaseIcon className="size-4" />}
            label="Outsource"
            sub={`${outsourceCount} task${outsourceCount === 1 ? "" : "s"}`}
            value={`${formatUsdRange(rollup.outsourceCostMonthlyLow, rollup.outsourceCostMonthlyHigh)}`}
            valueSub="/mo"
            accent="text-amber-600 dark:text-amber-300"
          />
          <StatBlock
            icon={<UsersIcon className="size-4" />}
            label="Hire"
            sub={`${formatHours(rollup.hireHoursPerWeek)} hrs/wk`}
            value={`${formatUsdRange(rollup.hireCostMonthlyLow, rollup.hireCostMonthlyHigh)}`}
            valueSub="/mo"
            accent="text-purple-600 dark:text-purple-300"
          />
          <StatBlock
            icon={<EyeIcon className="size-4" />}
            label="Oversight"
            sub="your time"
            value={formatHours(rollup.oversightHoursPerWeek)}
            valueSub="hrs/wk"
            accent="text-foreground"
          />
        </div>
      </CardContent>
      <Separator />
      <CardContent className="pt-4 text-xs text-muted-foreground">
        Oversight hours are the time you (or your team) spend reviewing and
        steering automated/outsourced work — not additional headcount.
      </CardContent>
    </Card>
  );
}

function StatBlock({
  icon,
  label,
  sub,
  value,
  valueSub,
  accent,
}: {
  icon: ReactNode;
  label: string;
  sub: string;
  value: string;
  valueSub: string;
  accent: string;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-lg bg-background/60 p-3 ring-1 ring-foreground/5">
      <div className={`flex items-center gap-1.5 text-xs font-medium ${accent}`}>
        {icon}
        {label}
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-lg font-semibold tracking-tight">{value}</span>
        <span className="text-xs text-muted-foreground">{valueSub}</span>
      </div>
      <span className="text-xs text-muted-foreground">{sub}</span>
    </div>
  );
}

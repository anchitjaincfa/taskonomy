import { Badge } from "@/components/ui/badge";

export function ReportHeader({
  roleTitle,
  taxonomyVersion,
}: {
  roleTitle: string;
  taxonomyVersion: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary" className="uppercase tracking-wide">
          Task automation report
        </Badge>
        <Badge variant="outline" className="font-mono text-[0.65rem]">
          taxonomy {taxonomyVersion}
        </Badge>
      </div>
      <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
        {roleTitle}
      </h1>
      <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
        Based on a 27-task, 9-area taxonomy of agency operations work — every
        recommendation is editable and every cost is sourced.
      </p>
    </div>
  );
}

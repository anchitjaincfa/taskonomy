import Link from "next/link";
import { ArrowRightIcon, FileWarningIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Friendly fallback for /app/report when there's no session role to show
 * (direct navigation, refresh, expired tab) or when calculateRole() threw
 * (e.g. a stale taxonomyVersion). Never fabricates numbers — that's what
 * /sample-report is for.
 */
export function ReportEmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <Card className="w-full">
        <CardHeader className="items-center text-center">
          <div className="mb-2 flex size-10 items-center justify-center rounded-full bg-muted">
            <FileWarningIcon className="size-5 text-muted-foreground" />
          </div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-3">
          <Button render={<Link href="/build" />}>
            Build your role
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
          <Button variant="ghost" size="sm" render={<Link href="/sample-report" />}>
            Or view a sample report
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

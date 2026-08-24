import Link from "next/link";
import { ArrowRightIcon, FlaskConicalIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SampleBanner() {
  return (
    <div className="flex flex-col items-start gap-2 rounded-lg bg-muted px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
        <FlaskConicalIcon className="size-4" />
        This is a sample report with example data — build your own role to
        get your real numbers.
      </span>
      <Button size="sm" render={<Link href="/build" />}>
        Build your own role
        <ArrowRightIcon data-icon="inline-end" />
      </Button>
    </div>
  );
}

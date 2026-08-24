"use client";

import { ExternalLinkIcon } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/**
 * Small "as of {date} · view pricing ↗" affordance shown near every cost
 * figure, per the honesty-bar requirement that every dollar figure trace to
 * a real sourceUrl + verifiedOn date.
 */
export function SourceLink({
  sourceUrl,
  verifiedOn,
}: {
  sourceUrl: string;
  verifiedOn: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 text-xs text-muted-foreground underline decoration-dotted underline-offset-2 hover:text-foreground"
          />
        }
      >
        as of {verifiedOn}
        <ExternalLinkIcon className="size-3" />
      </TooltipTrigger>
      <TooltipContent>view sourced pricing ↗</TooltipContent>
    </Tooltip>
  );
}

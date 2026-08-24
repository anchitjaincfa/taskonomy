"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { EngineResult } from "@/lib/engine/types";

export function MethodologyBlock({
  assumptions,
  exclusions,
  warnings,
}: {
  assumptions: EngineResult["assumptions"];
  exclusions: EngineResult["exclusions"];
  warnings: EngineResult["warnings"];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Methodology &amp; assumptions</CardTitle>
        <p className="text-sm text-muted-foreground">
          Pricing shown reflects publicly listed rates as of the dates above
          — confirm current pricing before budgeting.
        </p>
      </CardHeader>
      <CardContent>
        <Accordion multiple defaultValue={warnings.length > 0 ? ["warnings"] : []}>
          {warnings.length > 0 && (
            <AccordionItem value="warnings">
              <AccordionTrigger>Warnings ({warnings.length})</AccordionTrigger>
              <AccordionContent>
                <List items={warnings} />
              </AccordionContent>
            </AccordionItem>
          )}
          <AccordionItem value="assumptions">
            <AccordionTrigger>Assumptions ({assumptions.length})</AccordionTrigger>
            <AccordionContent>
              <List items={assumptions} />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="exclusions">
            <AccordionTrigger>What&apos;s excluded ({exclusions.length})</AccordionTrigger>
            <AccordionContent>
              <List items={exclusions} />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}

function List({ items }: { items: string[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">None.</p>;
  }
  return (
    <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

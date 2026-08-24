import Link from "next/link"
import { ArrowRight, FileText } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_-10%,var(--muted),transparent_60%)]"
      />
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 px-6 py-24 text-center sm:py-32">
        <Badge variant="outline" className="h-6 px-3 text-xs font-medium">
          Built for 5–30 person agencies
        </Badge>

        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Before you hire, know what the role actually needs.
        </h1>

        <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground text-balance">
          Taskonomy breaks an ops, admin, or research role into its real tasks and tells
          you which ones belong in software, which belong with a contractor, and which
          genuinely need a person — with a staffing plan you can hand to whoever signs
          off on the hire.
        </p>

        <div className="mt-2 flex flex-col items-center gap-3 sm:flex-row">
          <Button size="lg" className="h-11 px-6 text-base" render={<Link href="/build" />}>
            Build a role
            <ArrowRight className="ml-1" />
          </Button>
          <Button
            size="lg"
            variant="ghost"
            className="h-11 px-6 text-base text-muted-foreground"
            render={<Link href="/sample-report" />}
          >
            <FileText />
            See a sample report
          </Button>
        </div>

        <p className="mt-2 text-sm text-muted-foreground">
          No AI guessing. No free-text prompts. Just a 27-task taxonomy and sourced,
          dated pricing.
        </p>
      </div>
    </section>
  )
}

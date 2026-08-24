import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Button } from "@/components/ui/button"

export function FooterCta() {
  return (
    <section>
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-6 py-20 text-center sm:py-24">
        <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-balance">
          Know the role before you write the job post.
        </h2>
        <p className="max-w-md text-muted-foreground">
          Build a role in a few minutes and get a staffing plan with sourced,
          editable recommendations.
        </p>
        <Button size="lg" className="h-11 px-6 text-base" render={<Link href="/build" />}>
          Build a role
          <ArrowRight className="ml-1" />
        </Button>
      </div>
    </section>
  )
}

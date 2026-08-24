import Link from "next/link"

import { Button } from "@/components/ui/button"

export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-heading text-sm font-semibold tracking-tight">
          Taskonomy
        </Link>
        <nav className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            render={<Link href="/sample-report" />}
          >
            Sample report
          </Button>
          <Button size="sm" render={<Link href="/build" />}>
            Build a role
          </Button>
        </nav>
      </div>
    </header>
  )
}

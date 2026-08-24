import {
  Briefcase,
  Kanban,
  MessageSquare,
  CalendarClock,
  Receipt,
  Users,
  TrendingUp,
  BookOpen,
  Database,
} from "lucide-react"

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"

const functionAreas = [
  {
    icon: Briefcase,
    name: "Executive & Administrative Support",
    description: "Inbox triage, calendar management, travel booking, correspondence.",
  },
  {
    icon: Kanban,
    name: "Project & Delivery Operations",
    description: "Timelines, status tracking, resourcing across active client work.",
  },
  {
    icon: MessageSquare,
    name: "Client Communications & Reporting",
    description: "Status updates, recurring decks, performance reports.",
  },
  {
    icon: CalendarClock,
    name: "Scheduling & Resource Coordination",
    description: "Meeting logistics, capacity planning, calendar coordination.",
  },
  {
    icon: Receipt,
    name: "Finance, Billing & Bookkeeping",
    description: "Invoicing, AP/AR, expense tracking, monthly reconciliation.",
  },
  {
    icon: Users,
    name: "People & Contractor Administration",
    description: "Onboarding, contractor payments, benefits admin, PTO tracking.",
  },
  {
    icon: TrendingUp,
    name: "Sales & Revenue Operations",
    description: "Pipeline hygiene, proposal prep, CRM upkeep, follow-ups.",
  },
  {
    icon: BookOpen,
    name: "Research & Knowledge Management",
    description: "Market research, competitive scans, internal documentation.",
  },
  {
    icon: Database,
    name: "Systems, Data & Workflow Admin",
    description: "Tool administration, data hygiene, workflow and access setup.",
  },
]

export function FunctionAreas() {
  return (
    <section className="border-b border-border bg-muted/30">
      <div className="mx-auto max-w-5xl px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            9 function areas, 27 real tasks
          </h2>
          <p className="mt-3 text-muted-foreground">
            The taxonomy covers the operational core of a creative, dev, PR, or
            performance-marketing agency — not a generic small-business checklist.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {functionAreas.map((area) => (
            <Card key={area.name} className="ring-foreground/10">
              <CardHeader className="gap-2">
                <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                  <area.icon className="size-4.5" />
                </span>
                <CardTitle className="text-sm font-medium">{area.name}</CardTitle>
                <CardDescription>{area.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

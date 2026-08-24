import { ListChecks, Clock, ClipboardList, SlidersHorizontal } from "lucide-react"

const steps = [
  {
    icon: ListChecks,
    title: "Search the task taxonomy",
    description:
      "Browse or search 27 real agency tasks across 9 function areas and pick the ones that make up the role you're hiring for.",
  },
  {
    icon: Clock,
    title: "Confirm the hours",
    description:
      "Set how many hours per week each task actually takes at your agency. Defaults are provided, but every hour is yours to adjust.",
  },
  {
    icon: ClipboardList,
    title: "Get a staffing plan",
    description:
      "See which tasks to automate, which to outsource, and which need a hire — each with a real cost sourced from a dated pricing page.",
  },
  {
    icon: SlidersHorizontal,
    title: "Review and override",
    description:
      "Disagree with a recommendation? Move a task between automate, outsource, and hire yourself. Nothing is locked in.",
  },
]

export function HowItWorks() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto max-w-5xl px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight">How it works</h2>
          <p className="mt-3 text-muted-foreground">
            Four steps from job description to a defensible staffing plan.
          </p>
        </div>

        <ol className="mt-14 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.title} className="relative flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <step.icon className="size-4.5" />
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  Step {index + 1}
                </span>
              </div>
              <h3 className="font-heading text-base font-medium">{step.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

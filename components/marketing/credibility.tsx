import { Link2, ShieldCheck, PenLine } from "lucide-react"

const points = [
  {
    icon: Link2,
    title: "Every dollar figure is sourced and dated",
    description:
      "Each automation and outsourcing cost links back to a real tool-pricing page or market-rate source, with the date it was last verified.",
  },
  {
    icon: ShieldCheck,
    title: "Nothing is a black-box AI guess",
    description:
      "V1 has no free-text AI extraction. You build the role from a fixed, browsable task taxonomy, so every recommendation is traceable to a rule, not a model's opinion.",
  },
  {
    icon: PenLine,
    title: "Fully editable, never final",
    description:
      "Move any task between automate, outsource, and hire. Taskonomy proposes a starting plan — you own the decision.",
  },
]

export function Credibility() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto max-w-5xl px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            Why this is different
          </h2>
          <p className="mt-3 text-muted-foreground">
            Taskonomy is built to be checked, not just trusted.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-10 sm:grid-cols-3">
          {points.map((point) => (
            <div key={point.title} className="flex flex-col items-start gap-3">
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <point.icon className="size-5" />
              </span>
              <h3 className="font-heading text-base font-medium">{point.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {point.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

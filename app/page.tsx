import { SiteHeader } from "@/components/marketing/site-header"
import { Hero } from "@/components/marketing/hero"
import { HowItWorks } from "@/components/marketing/how-it-works"
import { FunctionAreas } from "@/components/marketing/function-areas"
import { Credibility } from "@/components/marketing/credibility"
import { FooterCta } from "@/components/marketing/footer-cta"

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main className="flex flex-1 flex-col">
        <Hero />
        <HowItWorks />
        <FunctionAreas />
        <Credibility />
        <FooterCta />
      </main>
    </div>
  )
}

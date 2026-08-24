"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export type LeadCaptureFormProps = {
  roleTitle: string
  taskCount: number
  automateCostMonthlyLow: number
  automateCostMonthlyHigh: number
  outsourceCostMonthlyLow: number
  outsourceCostMonthlyHigh: number
  hireHoursPerWeek: number
}

// Demo placeholder inbox — swap for a real address before real use.
const LEAD_INBOX = "hello@taskonomy.app"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function buildEmailBody(fields: {
  name: string
  email: string
  company: string
  roleTitle: string
  taskCount: number
  automateCostMonthlyLow: number
  automateCostMonthlyHigh: number
  outsourceCostMonthlyLow: number
  outsourceCostMonthlyHigh: number
  hireHoursPerWeek: number
}) {
  const {
    name,
    email,
    company,
    roleTitle,
    taskCount,
    automateCostMonthlyLow,
    automateCostMonthlyHigh,
    outsourceCostMonthlyLow,
    outsourceCostMonthlyHigh,
    hireHoursPerWeek,
  } = fields

  return `Name: ${name}
Email: ${email}
Company: ${company || "(not provided)"}

Role: ${roleTitle} (${taskCount} tasks)
Automate: $${automateCostMonthlyLow}-${automateCostMonthlyHigh}/mo
Outsource: $${outsourceCostMonthlyLow}-${outsourceCostMonthlyHigh}/mo
Hire: ${hireHoursPerWeek} hrs/wk

Requesting the 5-day automation audit ($999).`
}

export function LeadCaptureForm({
  roleTitle,
  taskCount,
  automateCostMonthlyLow,
  automateCostMonthlyHigh,
  outsourceCostMonthlyLow,
  outsourceCostMonthlyHigh,
  hireHoursPerWeek,
}: LeadCaptureFormProps) {
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [company, setCompany] = React.useState("")
  const [consent, setConsent] = React.useState(false)
  const [touched, setTouched] = React.useState(false)

  const trimmedName = name.trim()
  const trimmedEmail = email.trim()
  const trimmedCompany = company.trim()

  const isNameValid = trimmedName.length > 0
  const isEmailValid = EMAIL_PATTERN.test(trimmedEmail)
  const canSubmit = isNameValid && isEmailValid && consent

  const emailBody = buildEmailBody({
    name: trimmedName,
    email: trimmedEmail,
    company: trimmedCompany,
    roleTitle,
    taskCount,
    automateCostMonthlyLow,
    automateCostMonthlyHigh,
    outsourceCostMonthlyLow,
    outsourceCostMonthlyHigh,
    hireHoursPerWeek,
  })

  const mailtoUrl = `mailto:${LEAD_INBOX}?subject=${encodeURIComponent(
    `Audit request: ${roleTitle}`
  )}&body=${encodeURIComponent(emailBody)}`

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setTouched(true)
    if (!canSubmit) return
    window.location.href = mailtoUrl
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="lead-name">Name</Label>
          <Input
            id="lead-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Jane Doe"
            aria-invalid={touched && !isNameValid}
            required
          />
          {touched && !isNameValid ? (
            <p className="text-xs text-destructive">Name is required.</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="lead-email">Email</Label>
          <Input
            id="lead-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="jane@company.com"
            aria-invalid={touched && !isEmailValid}
            required
          />
          {touched && !isEmailValid ? (
            <p className="text-xs text-destructive">Enter a valid email address.</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="lead-company">Company (optional)</Label>
          <Input
            id="lead-company"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            placeholder="Acme Agency"
          />
        </div>

        <div className="group/field-label flex items-start gap-2 pt-1">
          <Checkbox
            id="lead-consent"
            checked={consent}
            onCheckedChange={(checked) => setConsent(checked === true)}
            required
            aria-invalid={touched && !consent}
          />
          <Label htmlFor="lead-consent" className="font-normal">
            I consent to Taskonomy storing my contact details and this report
            summary to follow up about the audit.
          </Label>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <p className="text-xs font-medium text-muted-foreground">
          Preview — this is exactly what will be emailed
        </p>
        <div className="rounded-lg border border-input bg-muted/30 p-3">
          <pre className="whitespace-pre-wrap break-words font-sans text-xs text-foreground">
            {emailBody}
          </pre>
        </div>
      </div>

      <Button type="submit" disabled={!canSubmit}>
        Request the 5-day audit ($999)
      </Button>
    </form>
  )
}

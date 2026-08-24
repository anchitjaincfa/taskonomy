"use client"

import { Input } from "@/components/ui/input"

export const MIN_HOURS_PER_WEEK = 0.5
export const MAX_HOURS_PER_WEEK = 80
export const HOURS_STEP = 0.5

interface HoursInputProps {
  id?: string
  value: number
  onChange: (value: number) => void
  className?: string
  disabled?: boolean
  "aria-label"?: string
}

/**
 * Controlled numeric hours/week input, shared by the task-builder list and
 * the review table. Clamps on blur so a partially-typed/out-of-range value
 * never gets silently sent to calculateRole() mid-edit.
 */
export function HoursInput({
  id,
  value,
  onChange,
  className,
  disabled,
  "aria-label": ariaLabel,
}: HoursInputProps) {
  return (
    <Input
      id={id}
      type="number"
      inputMode="decimal"
      min={MIN_HOURS_PER_WEEK}
      max={MAX_HOURS_PER_WEEK}
      step={HOURS_STEP}
      value={Number.isFinite(value) ? value : ""}
      disabled={disabled}
      className={className}
      aria-label={ariaLabel}
      onChange={(event) => {
        const raw = event.target.value
        if (raw === "") return
        const parsed = Number(raw)
        if (!Number.isFinite(parsed)) return
        onChange(parsed)
      }}
      onBlur={(event) => {
        const parsed = Number(event.target.value)
        const safe = Number.isFinite(parsed) ? parsed : MIN_HOURS_PER_WEEK
        const clamped = Math.min(MAX_HOURS_PER_WEEK, Math.max(MIN_HOURS_PER_WEEK, clampToStep(safe)))
        if (clamped !== parsed) onChange(clamped)
      }}
    />
  )
}

function clampToStep(value: number): number {
  return Math.round(value / HOURS_STEP) * HOURS_STEP
}

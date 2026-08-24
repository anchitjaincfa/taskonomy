"use client"

import { useState } from "react"

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ModeBadge, MODE_LABELS } from "@/components/builder/mode-badge"
import { MODES, type Mode, type Verdict } from "@/lib/engine/types"

export interface OverrideDecision {
  selectedMode: Mode
  overrideReason: string
}

interface ModeOverrideDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  verdict: Verdict | null
  /** `decision` is null when the user picked the recommended mode (i.e. clearing any existing override). */
  onSave: (taskId: string, decision: OverrideDecision | null) => void
}

/**
 * Lets the user pick a different mode than the recommendation for one task.
 * Picking a mode other than the recommendation requires a non-empty reason
 * before Save is enabled — this maps directly to ModeOverride.overrideReason.
 */
export function ModeOverrideDialog({ open, onOpenChange, verdict, onSave }: ModeOverrideDialogProps) {
  const [mode, setMode] = useState<Mode>("AUTOMATE")
  const [reason, setReason] = useState("")
  // Tracks which task's verdict the form fields currently reflect, so we can
  // re-sync from the freshest verdict every time the dialog opens for a task
  // (including reopening the same task) without a setState-in-effect.
  const [syncedForTaskId, setSyncedForTaskId] = useState<string | null>(null)

  if (open && verdict && syncedForTaskId !== verdict.taskId) {
    setSyncedForTaskId(verdict.taskId)
    setMode(verdict.selectedMode)
    setReason(verdict.overrideReason ?? "")
  } else if (!open && syncedForTaskId !== null) {
    setSyncedForTaskId(null)
  }

  if (!verdict) return null

  const isOverriding = mode !== verdict.recommendedMode
  const canSave = !isOverriding || reason.trim().length > 0

  function handleSave() {
    if (!verdict || !canSave) return
    onSave(verdict.taskId, isOverriding ? { selectedMode: mode, overrideReason: reason.trim() } : null)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton>
        <DialogHeader>
          <DialogTitle>Change mode for &ldquo;{verdict.taskLabel}&rdquo;</DialogTitle>
          <DialogDescription className="flex items-center gap-1.5">
            Recommended:
            <ModeBadge mode={verdict.recommendedMode} />
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="override-mode">Mode</Label>
            <Select value={mode} onValueChange={(value) => setMode(value as Mode)}>
              <SelectTrigger id="override-mode" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MODES.map((m) => (
                  <SelectItem key={m} value={m}>
                    {MODE_LABELS[m]}
                    {m === verdict.recommendedMode ? " (recommended)" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="override-reason">
              Reason for override {isOverriding ? "(required)" : "(optional)"}
            </Label>
            <Textarea
              id="override-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="e.g. We already have an in-house contractor who owns this."
            />
            {isOverriding && reason.trim().length === 0 ? (
              <p className="text-xs text-destructive">
                A reason is required to override the recommendation.
              </p>
            ) : null}
          </div>
        </div>

        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
          <Button type="button" disabled={!canSave} onClick={handleSave}>
            {isOverriding ? "Save override" : "Reset to recommended"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

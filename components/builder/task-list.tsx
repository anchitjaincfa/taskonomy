"use client"

import { XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { HoursInput } from "@/components/builder/hours-input"
import { FUNCTION_AREA_LABELS, type TaxonomyTask } from "@/lib/engine/types"

export interface TaskListItem {
  task: TaxonomyTask
  hoursPerWeek: number
}

interface TaskListProps {
  items: TaskListItem[]
  onHoursChange: (taskId: string, hours: number) => void
  onRemove: (taskId: string) => void
}

/** Running list of tasks added to the role, with editable hours/week. */
export function TaskList({ items, onHoursChange, onRemove }: TaskListProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border px-4 py-10 text-center">
        <p className="text-sm font-medium text-foreground">No tasks added yet</p>
        <p className="text-xs text-muted-foreground">
          Search or browse the taxonomy and add tasks to build this role.
        </p>
      </div>
    )
  }

  return (
    <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
      {items.map(({ task, hoursPerWeek }) => (
        <li key={task.id} className="flex items-start justify-between gap-3 px-3 py-2.5">
          <div className="flex flex-1 flex-col gap-0.5">
            <span className="text-sm font-medium text-foreground">{task.label}</span>
            <span className="text-xs text-muted-foreground">
              {FUNCTION_AREA_LABELS[task.functionArea]}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor={`hours-${task.id}`} className="sr-only">
              Hours per week for {task.label}
            </Label>
            <HoursInput
              id={`hours-${task.id}`}
              value={hoursPerWeek}
              onChange={(value) => onHoursChange(task.id, value)}
              className="w-20"
            />
            <span className="text-xs whitespace-nowrap text-muted-foreground">hrs/wk</span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Remove ${task.label}`}
              onClick={() => onRemove(task.id)}
            >
              <XIcon />
            </Button>
          </div>
        </li>
      ))}
    </ul>
  )
}

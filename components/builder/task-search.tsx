"use client"

import { useMemo, useState } from "react"
import { SearchIcon } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { TAXONOMY_TASKS } from "@/lib/engine/data/taxonomy"
import { FUNCTION_AREAS, FUNCTION_AREA_LABELS, type TaxonomyTask } from "@/lib/engine/types"

interface TaskSearchProps {
  addedTaskIds: Set<string>
  onToggleTask: (task: TaxonomyTask) => void
}

/**
 * Searchable, function-area-grouped browser over the full 27-task taxonomy.
 * Search matches task.label and task.keywords (case-insensitive substring).
 */
export function TaskSearch({ addedTaskIds, onToggleTask }: TaskSearchProps) {
  const [query, setQuery] = useState("")

  const tasksByArea = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matches = (task: TaxonomyTask) =>
      q.length === 0 ||
      task.label.toLowerCase().includes(q) ||
      task.keywords.some((keyword) => keyword.toLowerCase().includes(q))

    const grouped = new Map<string, TaxonomyTask[]>()
    for (const area of FUNCTION_AREAS) grouped.set(area, [])
    for (const task of TAXONOMY_TASKS) {
      if (matches(task)) grouped.get(task.functionArea)?.push(task)
    }
    return grouped
  }, [query])

  const totalMatches = useMemo(
    () => [...tasksByArea.values()].reduce((sum, arr) => sum + arr.length, 0),
    [tasksByArea],
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search tasks, e.g. invoicing, onboarding, reporting…"
          className="pl-8"
          aria-label="Search taxonomy tasks"
        />
      </div>

      {totalMatches === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
          No tasks match &ldquo;{query}&rdquo;. Try a different term.
        </p>
      ) : (
        <div className="flex flex-col gap-6">
          {FUNCTION_AREAS.map((area) => {
            const tasks = tasksByArea.get(area) ?? []
            if (tasks.length === 0) return null
            return (
              <div key={area} className="flex flex-col gap-2">
                <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {FUNCTION_AREA_LABELS[area]}
                </h3>
                <div className="flex flex-col divide-y divide-border rounded-lg border border-border">
                  {tasks.map((task) => {
                    const checked = addedTaskIds.has(task.id)
                    const [low, high] = task.suggestedHoursPerWeekRange
                    return (
                      <label
                        key={task.id}
                        htmlFor={`task-${task.id}`}
                        className="flex cursor-pointer items-start gap-3 px-3 py-2.5 transition-colors hover:bg-muted/50"
                      >
                        <Checkbox
                          id={`task-${task.id}`}
                          checked={checked}
                          onCheckedChange={() => onToggleTask(task)}
                          className="mt-0.5"
                        />
                        <span className="flex flex-1 flex-col gap-0.5">
                          <span className="text-sm font-medium text-foreground">{task.label}</span>
                          <span className="text-xs text-muted-foreground">
                            typically {low}–{high} hrs/wk
                          </span>
                        </span>
                      </label>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

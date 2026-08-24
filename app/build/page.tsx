"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeftIcon, ArrowRightIcon, TriangleAlertIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { TaskSearch } from "@/components/builder/task-search"
import { TaskList, type TaskListItem } from "@/components/builder/task-list"
import { ReviewTable } from "@/components/builder/review-table"
import { ModeOverrideDialog, type OverrideDecision } from "@/components/builder/mode-override-dialog"

import { calculateRole } from "@/lib/engine/calculate"
import { TAXONOMY_TASKS, CURRENT_TAXONOMY_VERSION } from "@/lib/engine/data/taxonomy"
import type { EngineTaskInput, ModeOverride, TaxonomyTask } from "@/lib/engine/types"
import { setSessionRole } from "@/lib/session-handoff"

const MIN_HOURS_PER_WEEK = 0.5
const MAX_HOURS_PER_WEEK = 80
const HOURS_STEP = 0.5

type Step = "search" | "review"

const taskById = new Map<string, TaxonomyTask>(TAXONOMY_TASKS.map((t) => [t.id, t]))

function clampHours(value: number): number {
  if (!Number.isFinite(value)) return MIN_HOURS_PER_WEEK
  const stepped = Math.round(value / HOURS_STEP) * HOURS_STEP
  return Math.min(MAX_HOURS_PER_WEEK, Math.max(MIN_HOURS_PER_WEEK, stepped))
}

function midpointHours(range: readonly [number, number]): number {
  const [low, high] = range
  return clampHours((low + high) / 2)
}

export default function BuildPage() {
  const router = useRouter()

  const [step, setStep] = useState<Step>("search")
  const [roleTitle, setRoleTitle] = useState("")
  const [tasks, setTasks] = useState<EngineTaskInput[]>([])
  const [overrides, setOverrides] = useState<ModeOverride[]>([])
  const [overrideTaskId, setOverrideTaskId] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const addedTaskIds = useMemo(() => new Set(tasks.map((t) => t.taskId)), [tasks])

  const taskListItems: TaskListItem[] = useMemo(
    () =>
      tasks
        .map((t) => {
          const task = taskById.get(t.taskId)
          return task ? { task, hoursPerWeek: t.hoursPerWeek } : null
        })
        .filter((item): item is TaskListItem => item !== null),
    [tasks],
  )

  const canContinue = roleTitle.trim().length > 0 && tasks.length > 0

  const engineOutcome = useMemo(() => {
    if (tasks.length === 0) return { status: "empty" as const }
    try {
      const result = calculateRole({
        tasks,
        overrides: overrides.length > 0 ? overrides : undefined,
        taxonomyVersion: CURRENT_TAXONOMY_VERSION,
      })
      return { status: "ok" as const, result }
    } catch (error) {
      return {
        status: "error" as const,
        message:
          error instanceof Error ? error.message : "Something went wrong calculating this role.",
      }
    }
  }, [tasks, overrides])

  function handleToggleTask(task: TaxonomyTask) {
    const isAdded = addedTaskIds.has(task.id)
    if (isAdded) {
      handleRemoveTask(task.id)
      return
    }
    setTasks((prev) => [...prev, { taskId: task.id, hoursPerWeek: midpointHours(task.suggestedHoursPerWeekRange) }])
  }

  function handleRemoveTask(taskId: string) {
    setTasks((prev) => prev.filter((t) => t.taskId !== taskId))
    setOverrides((prev) => prev.filter((o) => o.taskId !== taskId))
  }

  function handleHoursChange(taskId: string, hours: number) {
    const clamped = clampHours(hours)
    setTasks((prev) => prev.map((t) => (t.taskId === taskId ? { ...t, hoursPerWeek: clamped } : t)))
  }

  function handleOverrideSave(taskId: string, decision: OverrideDecision | null) {
    setOverrides((prev) => {
      const withoutTask = prev.filter((o) => o.taskId !== taskId)
      return decision ? [...withoutTask, { taskId, ...decision }] : withoutTask
    })
  }

  async function handleGetStaffingPlan() {
    if (engineOutcome.status !== "ok") return
    setSubmitError(null)
    setIsSubmitting(true)
    try {
      setSessionRole({
        roleTitle: roleTitle.trim(),
        tasks,
        overrides: overrides.length > 0 ? overrides : undefined,
      })
      router.push("/report")
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Could not save your role. Please try again.",
      )
      setIsSubmitting(false)
    }
  }

  const overrideVerdict =
    engineOutcome.status === "ok" && overrideTaskId
      ? (engineOutcome.result.verdicts.find((v) => v.taskId === overrideTaskId) ?? null)
      : null

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="font-heading text-sm font-semibold tracking-tight">
            Taskonomy
          </Link>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className={step === "search" ? "font-medium text-foreground" : ""}>
              1. Build role
            </span>
            <span aria-hidden>&rarr;</span>
            <span className={step === "review" ? "font-medium text-foreground" : ""}>
              2. Review &amp; staff
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-10">
        {step === "search" ? (
          <>
            <div className="flex flex-col gap-1.5">
              <h1 className="text-2xl font-semibold tracking-tight">Build a role</h1>
              <p className="text-sm text-muted-foreground">
                Give the role a title, then add the tasks it actually involves from the taxonomy
                below.
              </p>
            </div>

            <div className="flex max-w-sm flex-col gap-1.5">
              <Label htmlFor="role-title">Role title</Label>
              <Input
                id="role-title"
                value={roleTitle}
                onChange={(event) => setRoleTitle(event.target.value)}
                placeholder="e.g. Operations Coordinator"
                required
              />
            </div>

            <Separator />

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
              <TaskSearch addedTaskIds={addedTaskIds} onToggleTask={handleToggleTask} />

              <div className="flex flex-col gap-3 lg:sticky lg:top-6 lg:self-start">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-foreground">
                    Added tasks
                  </h2>
                  <span className="text-xs text-muted-foreground">{tasks.length} added</span>
                </div>
                <TaskList
                  items={taskListItems}
                  onHoursChange={handleHoursChange}
                  onRemove={handleRemoveTask}
                />
                <Button
                  size="lg"
                  className="w-full"
                  disabled={!canContinue}
                  onClick={() => setStep("review")}
                >
                  Continue to review
                  <ArrowRightIcon />
                </Button>
                {!canContinue ? (
                  <p className="text-xs text-muted-foreground">
                    {roleTitle.trim().length === 0
                      ? "Add a role title and at least one task to continue."
                      : "Add at least one task to continue."}
                  </p>
                ) : null}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col gap-1.5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-fit text-muted-foreground"
                onClick={() => setStep("search")}
              >
                <ArrowLeftIcon />
                Back to task builder
              </Button>
              <h1 className="text-2xl font-semibold tracking-tight">
                {roleTitle.trim() || "Untitled role"}
              </h1>
              <p className="text-sm text-muted-foreground">
                Review the recommended mode for each task. Adjust hours or override a
                recommendation before generating the staffing plan.
              </p>
            </div>

            {engineOutcome.status === "error" ? (
              <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                <TriangleAlertIcon className="mt-0.5 size-4 shrink-0" />
                <p>{engineOutcome.message}</p>
              </div>
            ) : engineOutcome.status === "empty" ? (
              <p className="rounded-lg border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
                No tasks added yet. Go back and add at least one task.
              </p>
            ) : (
              <>
                {engineOutcome.result.warnings.length > 0 ? (
                  <div className="flex flex-col gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-amber-700 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-400">
                    {engineOutcome.result.warnings.map((warning) => (
                      <div key={warning} className="flex items-start gap-2">
                        <TriangleAlertIcon className="mt-0.5 size-4 shrink-0" />
                        <p>{warning}</p>
                      </div>
                    ))}
                  </div>
                ) : null}

                <div className="overflow-x-auto rounded-lg border border-border">
                  <ReviewTable
                    verdicts={engineOutcome.result.verdicts}
                    onHoursChange={handleHoursChange}
                    onOverrideClick={setOverrideTaskId}
                  />
                </div>

                {submitError ? (
                  <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                    <TriangleAlertIcon className="mt-0.5 size-4 shrink-0" />
                    <p>{submitError}</p>
                  </div>
                ) : null}

                <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-muted-foreground">
                    Nothing is saved until you generate the staffing plan &mdash; this session is
                    only kept in your browser tab.
                  </p>
                  <Button
                    size="lg"
                    disabled={isSubmitting}
                    onClick={handleGetStaffingPlan}
                  >
                    {isSubmitting ? "Saving…" : "Get my staffing plan"}
                    <ArrowRightIcon />
                  </Button>
                </div>
              </>
            )}
          </>
        )}
      </main>

      <ModeOverrideDialog
        open={overrideTaskId !== null}
        onOpenChange={(open) => {
          if (!open) setOverrideTaskId(null)
        }}
        verdict={overrideVerdict}
        onSave={handleOverrideSave}
      />
    </div>
  )
}

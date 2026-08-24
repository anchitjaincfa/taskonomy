"use client";

import { useEffect, useState } from "react";
import { calculateRole } from "@/lib/engine/calculate";
import { EngineError, type EngineResult } from "@/lib/engine/types";
import { getSessionRole, toEngineInput, type SessionRole } from "@/lib/session-handoff";
import { ReportView } from "@/components/report/report-view";
import { ReportEmptyState } from "@/components/report/empty-state";
import { Skeleton } from "@/components/ui/skeleton";

type LoadState =
  | { status: "loading" }
  | { status: "empty" }
  | { status: "error"; message: string }
  | { status: "ready"; roleTitle: string; result: EngineResult };

export default function ReportPage() {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    // Deliberately reading browser-only sessionStorage after mount (not via
    // a lazy useState initializer) so the server-rendered "loading" skeleton
    // matches the client's first render and hydration never mismatches.
    function loadFromSession() {
      const role: SessionRole | null = getSessionRole();
      if (!role) {
        setState({ status: "empty" });
        return;
      }
      try {
        const result = calculateRole(toEngineInput(role));
        setState({ status: "ready", roleTitle: role.roleTitle, result });
      } catch (err) {
        const message =
          err instanceof EngineError
            ? err.message
            : "We couldn't calculate your report — the role may be out of date.";
        setState({ status: "error", message });
      }
    }
    loadFromSession();
  }, []);

  if (state.status === "loading") {
    return <ReportLoadingSkeleton />;
  }

  if (state.status === "empty") {
    return (
      <ReportEmptyState
        title="We don't have a role to show"
        description="Build one first — it only takes a couple of minutes, and your report will be ready right after."
      />
    );
  }

  if (state.status === "error") {
    return (
      <ReportEmptyState
        title="Please rebuild your role"
        description={state.message}
      />
    );
  }

  return <ReportView roleTitle={state.roleTitle} result={state.result} />;
}

function ReportLoadingSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-12">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

"use client";

import { useState } from "react";
import {
  COVERAGE_META,
  PRIORITY_META,
  dropSuggestions,
  effectiveMinutes,
  feasibility,
  formatDate,
  formatHours,
  formatMinutes,
  weekStats,
} from "@/lib/logic";
import { useApp } from "@/lib/store";
import {
  IconArrowRight,
  IconCheckCircle,
  IconFlame,
  IconRefresh,
  IconScissors,
  IconSparkles,
  IconTarget,
} from "./icons";
import { DropDialog } from "./DropDialog";
import { Badge, Button, Card, EmptyState, Progress, Ring, cx } from "./ui";

export function ReviewView({
  onOpenAudit,
  onOpenToday,
}: {
  onOpenAudit: () => void;
  onOpenToday: () => void;
}) {
  const { state, dispatch } = useApp();
  const week = weekStats(state);
  const fit = feasibility(state);
  const suggestions = dropSuggestions(state);
  const [dropTarget, setDropTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [retriaged, setRetriaged] = useState(false);

  const maxMinutes = Math.max(1, ...week.days.map((day) => day.minutes));

  const confirmDrop = (reason: string) => {
    if (!dropTarget) return;
    dispatch({ type: "drop", id: dropTarget.id, reason });
    setDropTarget(null);
  };

  return (
    <div className="animate-rise">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-600">
            Review · last 7 days
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Weekly reflow
          </h1>
          <p className="mt-1 max-w-xl text-sm leading-6 text-slate-500">
            Look at decisions, not leftovers. Then reset the plan so next week
            stays small.
          </p>
        </div>
        <Button variant="primary" onClick={onOpenToday}>
          Back to today
          <IconArrowRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <IconFlame className="h-4 w-4" />
            </span>
            <span className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
              7 days
            </span>
          </div>
          <p className="mt-3 text-2xl font-semibold text-slate-900">
            {formatHours(week.investedMinutes)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Catch-up time invested
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <IconCheckCircle className="h-4 w-4" />
            </span>
            <span className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
              retired
            </span>
          </div>
          <p className="mt-3 text-2xl font-semibold text-slate-900">
            {week.retired}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {formatMinutes(week.retiredMinutes)} of backlog cleared
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <IconScissors className="h-4 w-4" />
            </span>
            <span className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
              dropped
            </span>
          </div>
          <p className="mt-3 text-2xl font-semibold text-slate-900">
            {week.dropped}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {formatMinutes(week.droppedMinutes)} consciously released
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <IconTarget className="h-4 w-4" />
            </span>
            <Badge tone={fit.feasible ? "emerald" : "amber"}>
              {fit.feasible ? "fits" : "gap"}
            </Badge>
          </div>
          <p className="mt-3 text-2xl font-semibold text-slate-900">
            {fit.percent}%
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Backlog the time can cover
          </p>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Daily focus
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Minutes logged per day
              </p>
            </div>
            <span className="text-[11px] font-medium text-slate-500">
              {formatHours(week.investedMinutes)} total
            </span>
          </div>
          <div className="mt-4 flex h-32 items-end gap-2">
            {week.days.map((day, index) => {
              const height =
                day.minutes === 0
                  ? 4
                  : Math.max(8, Math.round((day.minutes / maxMinutes) * 100));
              return (
                <div
                  key={index}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                  title={`${day.minutes} min`}
                >
                  <span className="text-[9px] font-medium text-slate-400">
                    {day.minutes > 0 ? day.minutes : ""}
                  </span>
                  <div
                    className={cx(
                      "w-full max-w-9 rounded-t-md transition-all",
                      day.isToday
                        ? "bg-indigo-500"
                        : "bg-indigo-200/80",
                    )}
                    style={{ height: `${height}%` }}
                  />
                  <span
                    className={cx(
                      "text-[10px] font-medium",
                      day.isToday ? "text-indigo-700" : "text-slate-400",
                    )}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Feasibility
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {fit.studyDays} days · {formatMinutes(state.settings.dailyMinutes)}/day
              </p>
            </div>
            <Ring
              value={fit.percent}
              size={58}
              stroke={6}
              tone={fit.feasible ? "emerald" : "amber"}
            />
          </div>
          <div className="mt-3 space-y-2 text-[11px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Backlog at current coverage</span>
              <span className="font-medium text-slate-700">
                {formatHours(fit.totalMinutes)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Time available</span>
              <span className="font-medium text-slate-700">
                {formatHours(fit.availableMinutes)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Hours needed per day</span>
              <span className="font-medium text-slate-700">
                {formatMinutes(fit.perDayNeeded)}
              </span>
            </div>
          </div>
          <Progress
            className="mt-3"
            value={fit.percent}
            tone={fit.feasible ? "emerald" : "amber"}
          />
          <p className="mt-2.5 text-[11px] leading-4 text-slate-500">
            {fit.feasible
              ? `Plan fits with ${formatHours(fit.spareMinutes)} to spare. Keep the block boring and sustainable.`
              : `You need ${formatHours(fit.gapMinutes)} more than you have. Drop chapters or accept partial coverage.`}
          </p>
        </Card>
      </div>

      <Card className="mt-4 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <IconScissors className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Reflow: what to release
              </h2>
              <p className="text-[11px] text-slate-400">
                Lowest-value chapters first, until the plan fits.
              </p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onOpenAudit}>
            Adjust in audit
            <IconArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>

        {suggestions.gapMinutes === 0 ? (
          <div className="flex flex-wrap items-center gap-3 px-4 py-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <IconCheckCircle className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-emerald-800">
                Nothing needs to be dropped right now.
              </p>
              <p className="mt-0.5 text-[11px] text-emerald-700/70">
                Your current coverage still fits the days left. Re-check next
                week, not tonight.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-start gap-3 border-b border-amber-100 bg-amber-50/60 px-4 py-3">
              <IconSparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p className="text-[11px] leading-5 text-amber-800">
                Dropping these {suggestions.picks.length} chapters frees{" "}
                <span className="font-semibold">
                  {formatHours(suggestions.coveredMinutes)}
                </span>{" "}
                — enough to close a {formatHours(suggestions.gapMinutes)} gap.
                Release is reversible: you can re-add a chapter any time.
              </p>
            </div>
            <ul className="divide-y divide-slate-100">
              {suggestions.picks.map((pick) => (
                <li
                  key={pick.item.id}
                  className="flex flex-wrap items-center gap-2 px-4 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800">
                      {pick.chapter.name}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {pick.chapter.subject} ·{" "}
                      {PRIORITY_META[pick.item.priority].label} priority ·{" "}
                      {COVERAGE_META[pick.item.coverage].short} ·{" "}
                      {formatMinutes(effectiveMinutes(pick.item))}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() =>
                      setDropTarget({
                        id: pick.item.id,
                        name: pick.chapter.name,
                      })
                    }
                  >
                    Drop
                  </Button>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card className="p-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Why chapters were dropped
          </h2>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Last 7 days. Patterns matter more than counts.
          </p>
          {week.reasons.length === 0 ? (
            <div className="mt-4 rounded-xl bg-slate-50 px-3 py-4 text-center text-[11px] text-slate-400">
              No drops this week. Either it fits — or you haven&apos;t decided
              yet.
            </div>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {week.reasons.map((reason) => (
                <li key={reason.reason}>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-slate-600">{reason.reason}</span>
                    <span className="font-medium text-slate-500">
                      {reason.count}
                    </span>
                  </div>
                  <Progress
                    className="mt-1"
                    value={(reason.count / Math.max(1, week.dropped)) * 100}
                    tone="slate"
                    height="h-1.5"
                  />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Recent decisions
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Retired and released this week
              </p>
            </div>
            <Badge tone="slate">{week.completions.length}</Badge>
          </div>
          {week.completions.length === 0 ? (
            <EmptyState
              title="No decisions logged yet"
              description="Finish a chapter step in today's block to start the record."
              action={
                <Button size="sm" variant="secondary" onClick={onOpenToday}>
                  Open today
                </Button>
              }
            />
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {week.completions.slice(0, 6).map((completion) => (
                <li
                  key={completion.id}
                  className="flex items-center gap-2.5 py-2"
                >
                  <span
                    className={cx(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                      completion.type === "done"
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-slate-100 text-slate-500",
                    )}
                  >
                    {completion.type === "done" ? (
                      <IconCheckCircle className="h-3.5 w-3.5" />
                    ) : (
                      <IconScissors className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-slate-700">
                      {completion.chapterName}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {completion.type === "done" ? "Retired" : "Dropped"} ·{" "}
                      {formatMinutes(completion.minutes)} ·{" "}
                      {formatDate(completion.date)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="mt-4 flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Weekly re-triage
          </h2>
          <p className="mt-0.5 max-w-lg text-[11px] leading-5 text-slate-500">
            Once a week, reset priority from weightage, protection and stage.
            This keeps the top of the queue honest without redoing the whole
            audit.
          </p>
          {retriaged ? (
            <p className="mt-1 text-[11px] font-medium text-emerald-600">
              Priorities refreshed from weightage + protection + stage.
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              dispatch({ type: "retriage" });
              setRetriaged(true);
            }}
          >
            <IconRefresh className="h-4 w-4" />
            Re-triage priorities
          </Button>
          <Button variant="primary" onClick={onOpenAudit}>
            Open full audit
          </Button>
        </div>
      </Card>

      <DropDialog
        open={dropTarget !== null}
        itemName={dropTarget?.name ?? ""}
        onClose={() => setDropTarget(null)}
        onConfirm={confirmDrop}
      />
    </div>
  );
}

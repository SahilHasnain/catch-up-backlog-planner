"use client";

import {
  STEP_META,
  STEP_ORDER,
  dailyPlan,
  daysUntil,
  feasibility,
  formatDate,
  formatHours,
  formatMinutes,
  stepMinutes,
  todayISO,
  todayMinutes,
  weekStats,
  whyThis,
} from "@/lib/logic";
import { useApp } from "@/lib/store";
import {
  IconArrowRight,
  IconCheck,
  IconClock,
  IconFlame,
  IconScissors,
  IconSparkles,
  IconTarget,
} from "./icons";
import { Badge, Button, Card, EmptyState, Progress, Ring, cx } from "./ui";

function whyTone(reason: string) {
  switch (reason) {
    case "Current syllabus":
      return "indigo" as const;
    case "High weightage":
      return "violet" as const;
    case "Needs rescue":
      return "rose" as const;
    case "Almost there":
      return "emerald" as const;
    case "High ROI":
      return "amber" as const;
    default:
      return "slate" as const;
  }
}

export function TodayView({
  onOpenAudit,
  onOpenReview,
}: {
  onOpenAudit: () => void;
  onOpenReview: () => void;
}) {
  const { state, dispatch } = useApp();
  const plan = dailyPlan(state);
  const fit = feasibility(state);
  const week = weekStats(state);
  const spent = todayMinutes(state);
  const days = daysUntil(state.settings.examDate);

  return (
    <div className="animate-rise">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-600">
            {formatDate(todayISO())} · catch-up mode
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Today&apos;s block
          </h1>
          <p className="mt-1 max-w-xl text-sm leading-6 text-slate-500">
            Two chapters, {formatMinutes(state.settings.dailyMinutes)}. Finish
            the block, then stop. The rest is tomorrow&apos;s problem.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-right">
            <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
              Days to exam
            </p>
            <p className="text-lg font-semibold leading-tight text-slate-900">
              {days}
            </p>
          </div>
          <Ring
            value={
              state.settings.dailyMinutes > 0
                ? Math.min(100, (spent / state.settings.dailyMinutes) * 100)
                : 0
            }
            size={44}
            stroke={5}
            tone={spent >= state.settings.dailyMinutes ? "emerald" : "indigo"}
          />
        </div>
      </div>

      {!fit.feasible ? (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <IconScissors className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-amber-900">
              Your backlog is {formatHours(fit.gapMinutes)} larger than the time
              left.
            </p>
            <p className="mt-0.5 text-xs leading-5 text-amber-800/80">
              You can&apos;t outrun arithmetic. Cut coverage or drop a few
              chapters before you grind.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={onOpenReview}>
            See what to drop
            <IconArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <IconFlame className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Focus queue
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    {plan.length === 0
                      ? "Nothing queued"
                      : `${plan.length} chapter${plan.length > 1 ? "s" : ""} · capped by priority`}
                  </p>
                </div>
              </div>
              <span className="text-xs font-medium text-slate-500">
                {formatMinutes(spent)} / {formatMinutes(state.settings.dailyMinutes)}
              </span>
            </div>
            <div className="px-4 pt-3">
              <Progress
                value={
                  state.settings.dailyMinutes > 0
                    ? Math.min(
                        100,
                        (spent / state.settings.dailyMinutes) * 100,
                      )
                    : 0
                }
                tone={spent >= state.settings.dailyMinutes ? "emerald" : "indigo"}
              />
            </div>

            {plan.length === 0 ? (
              <EmptyState
                icon={<IconSparkles className="h-6 w-6" />}
                title="The queue is clear"
                description="Nothing is pending at this coverage. Either you finished, or everything left is intentionally dropped."
                action={
                  <Button variant="secondary" onClick={onOpenAudit}>
                    Open audit
                  </Button>
                }
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {plan.map((entry) => {
                  const stepIndex = STEP_ORDER.indexOf(
                    entry.item.recoveryStep,
                  );
                  const currentMeta = STEP_META[entry.item.recoveryStep];
                  return (
                    <li key={entry.item.id} className="px-4 py-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <h3 className="text-sm font-semibold text-slate-900">
                              {entry.chapter.name}
                            </h3>
                            <span className="text-[11px] text-slate-400">
                              {entry.chapter.subject}
                            </span>
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {whyThis(entry).map((reason) => (
                              <Badge key={reason} tone={whyTone(reason)}>
                                {reason}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600">
                          <IconClock className="h-3 w-3" />
                          {formatMinutes(stepMinutes(entry.item))}
                        </span>
                      </div>

                      <ol className="mt-3 flex items-start gap-1">
                        {STEP_ORDER.map((step, index) => {
                          const complete = index < stepIndex;
                          const active = index === stepIndex;
                          return (
                            <li
                              key={step}
                              className="flex min-w-0 flex-1 flex-col items-center gap-1"
                            >
                              <span
                                className={cx(
                                  "flex h-5 w-5 items-center justify-center rounded-full border text-[9px] font-semibold",
                                  complete
                                    ? "border-emerald-500 bg-emerald-500 text-white"
                                    : active
                                      ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                                      : "border-slate-200 bg-white text-slate-300",
                                )}
                              >
                                {complete ? (
                                  <IconCheck className="h-3 w-3" />
                                ) : (
                                  index + 1
                                )}
                              </span>
                              <span
                                className={cx(
                                  "text-center text-[9px] leading-3",
                                  active
                                    ? "font-semibold text-indigo-700"
                                    : complete
                                      ? "text-emerald-600"
                                      : "text-slate-400",
                                )}
                              >
                                {STEP_META[step].short}
                              </span>
                            </li>
                          );
                        })}
                      </ol>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-slate-700">
                            Next: {currentMeta.label}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {currentMeta.blurb} · step {stepIndex + 1} of 5
                          </p>
                        </div>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() =>
                            dispatch({ type: "advance", id: entry.item.id })
                          }
                        >
                          <IconCheck className="h-3.5 w-3.5" />
                          Mark {currentMeta.short} done
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <IconTarget className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {state.settings.currentChapterIds.length} chapters protected
                </p>
                <p className="text-[11px] text-slate-400">
                  Current syllabus always outranks backlog.
                </p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onOpenAudit}>
              Manage protection
              <IconArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Feasibility
                </h2>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Can the backlog fit?
                </p>
              </div>
              <Badge tone={fit.feasible ? "emerald" : "amber"}>
                {fit.feasible ? "On track" : "Triage needed"}
              </Badge>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <Ring
                value={fit.percent}
                size={72}
                stroke={7}
                tone={fit.feasible ? "emerald" : "amber"}
                caption="covered"
              />
              <div className="min-w-0 flex-1 space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Backlog</span>
                  <span className="font-medium text-slate-700">
                    {formatHours(fit.totalMinutes)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Time left</span>
                  <span className="font-medium text-slate-700">
                    {formatHours(fit.availableMinutes)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Needed / day</span>
                  <span className="font-medium text-slate-700">
                    {formatMinutes(fit.perDayNeeded)}
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-4 text-slate-500">
              {fit.feasible
                ? `You have ${formatHours(fit.spareMinutes)} of slack. Protect it — don't refill it with new backlog.`
                : `You're ${formatHours(fit.gapMinutes)} short. Drop coverage before you add hours; sleep is part of the plan.`}
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-3 w-full"
              onClick={onOpenReview}
            >
              Open weekly reflow
            </Button>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Last 7 days
              </h2>
              <Button
                variant="ghost"
                size="sm"
                className="px-2 text-[11px]"
                onClick={onOpenReview}
              >
                Review
              </Button>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-indigo-50/70 px-2 py-2.5 text-center">
                <p className="text-base font-semibold text-indigo-700">
                  {formatHours(week.investedMinutes)}
                </p>
                <p className="mt-0.5 text-[9px] font-medium uppercase tracking-wide text-indigo-500/80">
                  invested
                </p>
              </div>
              <div className="rounded-xl bg-emerald-50/70 px-2 py-2.5 text-center">
                <p className="text-base font-semibold text-emerald-700">
                  {week.retired}
                </p>
                <p className="mt-0.5 text-[9px] font-medium uppercase tracking-wide text-emerald-600/80">
                  retired
                </p>
              </div>
              <div className="rounded-xl bg-slate-100 px-2 py-2.5 text-center">
                <p className="text-base font-semibold text-slate-700">
                  {week.dropped}
                </p>
                <p className="mt-0.5 text-[9px] font-medium uppercase tracking-wide text-slate-500">
                  dropped
                </p>
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-4 text-slate-400">
              Progress is hours retired and hours deliberately dropped — not
              chapters still sitting there.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

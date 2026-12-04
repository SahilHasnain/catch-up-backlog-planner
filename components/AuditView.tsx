"use client";

import { useMemo, useState } from "react";
import { getChapter, subjectsForExam } from "@/lib/chapters";
import {
  COVERAGE_META,
  PRIORITY_META,
  STAGE_META,
  effectiveMinutes,
  feasibility,
  formatHours,
  formatMinutes,
  isArchived,
  isCurrent,
} from "@/lib/logic";
import { useApp } from "@/lib/store";
import type {
  BacklogItem,
  BacklogStage,
  Coverage,
  Priority,
  Subject,
} from "@/lib/types";
import {
  IconArrowRight,
  IconAudit,
  IconPin,
  IconSearch,
  IconTrash,
} from "./icons";
import { DropDialog } from "./DropDialog";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  WeightMeter,
  cx,
} from "./ui";

type SubjectFilter = "all" | Subject;
type StageFilter = "all" | BacklogStage;

const stageOrder: BacklogStage[] = [
  "untouched",
  "theory_done",
  "practice_pending",
  "forgotten",
];

const priorityOrder: Priority[] = ["high", "medium", "low"];
const coverageOrder: Coverage[] = ["full", "key_parts", "minimum"];

function BulkOptions<T extends string>({
  label,
  options,
  onPick,
}: {
  label: string;
  options: { value: T; label: string }[];
  onPick: (value: T) => void;
}) {
  return (
    <div className="flex h-8 items-center gap-0.5 rounded-lg bg-indigo-100/70 p-0.5">
      <span className="px-1 text-[9px] font-semibold uppercase tracking-wide text-indigo-500">
        {label}
      </span>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onPick(option.value)}
          className="h-7 rounded-md bg-white px-2 text-[11px] font-medium text-indigo-700 shadow-sm transition hover:bg-indigo-50"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function MiniSegments<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div
      className="flex h-8 items-center gap-0.5 rounded-lg bg-slate-100 p-0.5"
      role="group"
      aria-label={label}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          aria-pressed={value === option.value}
          className={cx(
            "h-7 rounded-md px-2 text-[11px] font-medium transition",
            value === option.value
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-500 hover:text-slate-800",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function AuditView({
  onOpenToday,
  onOpenReview,
}: {
  onOpenToday: () => void;
  onOpenReview: () => void;
}) {
  const { state, dispatch } = useApp();
  const [subject, setSubject] = useState<SubjectFilter>("all");
  const [stage, setStage] = useState<StageFilter>("all");
  const [query, setQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [dropTarget, setDropTarget] = useState<{
    ids: string[];
    name: string;
  } | null>(null);

  const subjects = useMemo(
    () => subjectsForExam(state.settings.examType),
    [state.settings.examType],
  );

  const alive = state.items.filter((item) => !isArchived(item));
  const done = state.items.filter((item) => item.status === "done").length;
  const dropped = state.items.filter((item) => item.status === "dropped").length;
  const backtrackMinutes = alive.reduce(
    (sum, item) => sum + effectiveMinutes(item),
    0,
  );
  const plan = feasibility(state);

  const visible = state.items.filter((item) => {
    const chapter = getChapter(item.chapterId);
    if (!chapter) return false;
    if (subject !== "all" && chapter.subject !== subject) return false;
    if (stage !== "all" && item.stage !== stage) return false;
    if (!showArchived && isArchived(item)) return false;
    if (query && !chapter.name.toLowerCase().includes(query.toLowerCase())) {
      return false;
    }
    return true;
  });

  const selectable = visible.filter((item) => !isArchived(item));
  const allSelected =
    selectable.length > 0 && selectable.every((item) => selected.has(item.id));
  const selectedIds = Array.from(selected).filter((id) => {
    const item = state.items.find((candidate) => candidate.id === id);
    return item && !isArchived(item);
  });

  const toggleSelected = (id: string) => {
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAllVisible = () => {
    setSelected((previous) => {
      const next = new Set(previous);
      if (allSelected) {
        selectable.forEach((item) => next.delete(item.id));
      } else {
        selectable.forEach((item) => next.add(item.id));
      }
      return next;
    });
  };

  const protectSelected = () => {
    selectedIds.forEach((id) => {
      if (!state.settings.currentChapterIds.includes(id)) {
        dispatch({ type: "toggleCurrent", chapterId: id });
      }
    });
  };

  const releaseSelected = () => {
    selectedIds.forEach((id) => {
      if (state.settings.currentChapterIds.includes(id)) {
        dispatch({ type: "toggleCurrent", chapterId: id });
      }
    });
  };

  const confirmDrop = (reason: string) => {
    if (!dropTarget) return;
    dropTarget.ids.forEach((id) => dispatch({ type: "drop", id, reason }));
    setSelected(new Set());
    setDropTarget(null);
  };

  return (
    <div className="animate-rise">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-600">
            Audit · step 1
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Triage the backlog
          </h1>
          <p className="mt-1 max-w-xl text-sm leading-6 text-slate-500">
            Mark what&apos;s actually left, protect the current syllabus, and cut
            coverage where it&apos;s safe.
          </p>
        </div>
        <Button variant="primary" onClick={onOpenToday}>
          Daily block
          <IconArrowRight className="h-4 w-4" />
        </Button>
      </div>

      <Card className="mb-4 overflow-hidden">
        <div className="grid grid-cols-2 divide-slate-100 sm:grid-cols-4 sm:divide-x">
          <div className="px-4 py-3.5">
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              In backlog
            </p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {alive.length}
              <span className="ml-1 text-xs font-normal text-slate-400">
                chapters
              </span>
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              {formatHours(backtrackMinutes)} at current coverage
            </p>
          </div>
          <div className="px-4 py-3.5">
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Protected
            </p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {state.settings.currentChapterIds.length}
              <span className="ml-1 text-xs font-normal text-slate-400">
                current
              </span>
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Ranked first every day
            </p>
          </div>
          <div className="px-4 py-3.5">
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Feasibility
            </p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {plan.percent}%
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              {plan.feasible
                ? "Fits in your time"
                : `${formatHours(plan.gapMinutes)} over budget`}
            </p>
          </div>
          <div className="px-4 py-3.5">
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Decisions made
            </p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {done + dropped}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              {done} retired · {dropped} dropped
            </p>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSubject("all")}
                className={cx(
                  "rounded-lg px-3 py-1.5 text-xs font-medium transition",
                  subject === "all"
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                )}
              >
                All
                <span className="ml-1.5 opacity-60">{state.items.length}</span>
              </button>
              {subjects.map((name) => {
                const count = state.items.filter(
                  (item) => getChapter(item.chapterId)?.subject === name,
                ).length;
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setSubject(name)}
                    className={cx(
                      "rounded-lg px-3 py-1.5 text-xs font-medium transition",
                      subject === name
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                    )}
                  >
                    {name}
                    <span className="ml-1.5 opacity-60">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[150px] flex-1">
                <IconSearch className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search chapters"
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <select
                value={stage}
                onChange={(event) =>
                  setStage(event.target.value as StageFilter)
                }
                aria-label="Filter by stage"
                className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-600 outline-none focus:border-indigo-400"
              >
                <option value="all">All stages</option>
                {stageOrder.map((value) => (
                  <option key={value} value={value}>
                    {STAGE_META[value].label}
                  </option>
                ))}
              </select>
              <label className="flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={showArchived}
                  onChange={(event) => setShowArchived(event.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 accent-indigo-600"
                />
                Archived
              </label>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-500">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleAllVisible}
                className="h-4 w-4 rounded border-slate-300 accent-indigo-600"
              />
              Select all {selectable.length > 0 ? `(${selectable.length})` : ""}
            </label>
            <p className="text-[11px] text-slate-400">
              Coverage changes the hours, not just the label.
            </p>
          </div>

          {selectedIds.length > 0 ? (
            <div className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-indigo-900">
                  {selectedIds.length} selected
                </p>
                <button
                  type="button"
                  onClick={() => setSelected(new Set())}
                  className="text-[11px] font-medium text-indigo-700 hover:text-indigo-900"
                >
                  Clear
                </button>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <select
                  defaultValue=""
                  onChange={(event) => {
                    if (!event.target.value) return;
                    dispatch({
                      type: "bulkUpdate",
                      ids: selectedIds,
                      patch: { stage: event.target.value as BacklogStage },
                    });
                    event.target.value = "";
                  }}
                  aria-label="Set stage for selected"
                  className="h-8 rounded-lg border border-indigo-200 bg-white px-2 text-[11px] text-slate-700 outline-none"
                >
                  <option value="">Set stage…</option>
                  {stageOrder.map((value) => (
                    <option key={value} value={value}>
                      {STAGE_META[value].label}
                    </option>
                  ))}
                </select>
                <BulkOptions
                  label="Priority"
                  options={priorityOrder.map((value) => ({
                    value,
                    label: PRIORITY_META[value].short,
                  }))}
                  onPick={(value) =>
                    dispatch({
                      type: "bulkUpdate",
                      ids: selectedIds,
                      patch: { priority: value },
                    })
                  }
                />
                <BulkOptions
                  label="Coverage"
                  options={coverageOrder.map((value) => ({
                    value,
                    label: COVERAGE_META[value].short,
                  }))}
                  onPick={(value) =>
                    dispatch({
                      type: "bulkUpdate",
                      ids: selectedIds,
                      patch: { coverage: value },
                    })
                  }
                />
                <Button size="sm" variant="secondary" onClick={protectSelected}>
                  <IconPin className="h-3.5 w-3.5" />
                  Protect
                </Button>
                <Button size="sm" variant="ghost" onClick={releaseSelected}>
                  Release
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() =>
                    setDropTarget({
                      ids: selectedIds,
                      name: `${selectedIds.length} selected chapters`,
                    })
                  }
                >
                  <IconTrash className="h-3.5 w-3.5" />
                  Drop
                </Button>
              </div>
              <p className="mt-1.5 text-[10px] leading-4 text-indigo-700/70">
                Priority and coverage apply immediately. Stage resets the
                recovery ladder for chapters that haven&apos;t started.
              </p>
            </div>
          ) : null}
        </div>

        {visible.length === 0 ? (
          <EmptyState
            icon={<IconAudit className="h-6 w-6" />}
            title="No chapters match"
            description="Try a different subject, stage or search. Archived chapters are hidden by default."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setSubject("all");
                  setStage("all");
                  setQuery("");
                  setShowArchived(true);
                }}
              >
                Show everything
              </Button>
            }
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {visible.map((item) => {
              const chapter = getChapter(item.chapterId);
              if (!chapter) return null;
              return (
                <AuditRow
                  key={item.id}
                  item={item}
                  chapterName={chapter.name}
                  subject={chapter.subject}
                  weightage={chapter.weightage}
                  trap={chapter.trap}
                  current={isCurrent(state, item.chapterId)}
                  archived={isArchived(item)}
                  selected={selected.has(item.id)}
                  onToggleSelected={() => toggleSelected(item.id)}
                  onPatch={(patch) =>
                    dispatch({ type: "updateItem", id: item.id, patch })
                  }
                  onToggleCurrent={() =>
                    dispatch({
                      type: "toggleCurrent",
                      chapterId: item.chapterId,
                    })
                  }
                  onDrop={() =>
                    setDropTarget({ ids: [item.id], name: chapter.name })
                  }
                />
              );
            })}
          </ul>
        )}
      </Card>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/70 px-4 py-3">
        <p className="text-xs leading-5 text-slate-500">
          Audit is a one-time cost. Revisit it weekly, not nightly.
        </p>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onOpenReview}>
            Check feasibility
          </Button>
          <Button variant="primary" size="sm" onClick={onOpenToday}>
            Start today&apos;s block
            <IconArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <DropDialog
        open={dropTarget !== null}
        itemName={dropTarget?.name ?? ""}
        onClose={() => setDropTarget(null)}
        onConfirm={confirmDrop}
      />
    </div>
  );
}

function AuditRow({
  item,
  chapterName,
  subject,
  weightage,
  trap,
  current,
  archived,
  selected,
  onToggleSelected,
  onPatch,
  onToggleCurrent,
  onDrop,
}: {
  item: BacklogItem;
  chapterName: string;
  subject: Subject;
  weightage: number;
  trap: boolean;
  current: boolean;
  archived: boolean;
  selected: boolean;
  onToggleSelected: () => void;
  onPatch: (patch: Partial<BacklogItem>) => void;
  onToggleCurrent: () => void;
  onDrop: () => void;
}) {
  if (archived) {
    return (
      <li className="flex flex-wrap items-center gap-3 bg-slate-50/60 px-4 py-3">
        <span
          className={cx(
            "flex h-4 w-4 items-center justify-center rounded border text-[9px] font-bold",
            item.status === "done"
              ? "border-emerald-200 bg-emerald-100 text-emerald-700"
              : "border-slate-200 bg-slate-100 text-slate-500",
          )}
        >
          {item.status === "done" ? "✓" : "–"}
        </span>
        <span className="min-w-0 flex-1 truncate text-sm text-slate-500 line-through decoration-slate-300">
          {chapterName}
        </span>
        <Badge tone={item.status === "done" ? "emerald" : "slate"}>
          {item.status === "done" ? "Retired" : "Dropped"}
        </Badge>
        {item.status === "dropped" && item.droppedReason ? (
          <span className="w-full text-[10px] text-slate-400 sm:w-auto sm:max-w-[45%] sm:truncate">
            {item.droppedReason}
          </span>
        ) : null}
      </li>
    );
  }

  return (
    <li
      className={cx(
        "px-4 py-3.5 transition",
        selected ? "bg-indigo-50/50" : "hover:bg-slate-50/60",
      )}
    >
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={selected}
          onChange={onToggleSelected}
          aria-label={`Select ${chapterName}`}
          className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 accent-indigo-600"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-sm font-medium text-slate-900">
              {chapterName}
            </span>
            <WeightMeter value={weightage} />
            {trap ? <Badge tone="amber">High ROI</Badge> : null}
            {current ? (
              <Badge tone="indigo">
                <IconPin className="h-3 w-3" />
                Protected
              </Badge>
            ) : null}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {subject} · {formatMinutes(item.estimatedMinutes)} full ·{" "}
            {formatMinutes(effectiveMinutes(item))} at{" "}
            {COVERAGE_META[item.coverage].short.toLowerCase()} coverage
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onToggleCurrent}
            title={current ? "Remove from current syllabus" : "Protect chapter"}
            aria-label={
              current ? "Remove from current syllabus" : "Protect chapter"
            }
            className={cx(
              "rounded-lg p-1.5 transition",
              current
                ? "bg-indigo-50 text-indigo-600"
                : "text-slate-400 hover:bg-slate-100 hover:text-slate-700",
            )}
          >
            <IconPin className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onDrop}
            title="Drop chapter"
            aria-label={`Drop ${chapterName}`}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <IconTrash className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-2 pl-7">
        <select
          value={item.stage}
          onChange={(event) =>
            onPatch({ stage: event.target.value as BacklogStage })
          }
          aria-label={`Stage for ${chapterName}`}
          className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-[11px] text-slate-700 outline-none transition focus:border-indigo-400"
        >
          {stageOrder.map((value) => (
            <option key={value} value={value}>
              {STAGE_META[value].label}
            </option>
          ))}
        </select>

        <MiniSegments
          label={`Priority for ${chapterName}`}
          value={item.priority}
          options={priorityOrder.map((value) => ({
            value,
            label: PRIORITY_META[value].short,
          }))}
          onChange={(value) => onPatch({ priority: value })}
        />

        <MiniSegments
          label={`Coverage for ${chapterName}`}
          value={item.coverage === "drop" ? "full" : item.coverage}
          options={coverageOrder.map((value) => ({
            value,
            label: COVERAGE_META[value].short,
          }))}
          onChange={(value) => onPatch({ coverage: value })}
        />

        <label className="flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-[11px] text-slate-500">
          <input
            type="number"
            min={15}
            step={15}
            value={item.estimatedMinutes}
            onChange={(event) => {
              const value = Number(event.target.value);
              onPatch({
                estimatedMinutes: Number.isFinite(value)
                  ? Math.max(15, value)
                  : item.estimatedMinutes,
              });
            }}
            aria-label={`Estimated minutes for ${chapterName}`}
            className="w-11 bg-transparent text-right text-[11px] font-medium text-slate-700 outline-none"
          />
          min
        </label>
      </div>
    </li>
  );
}

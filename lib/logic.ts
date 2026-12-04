import { chaptersForExam, getChapter } from "./chapters";
import type {
  AppState,
  BacklogItem,
  BacklogStage,
  Chapter,
  Coverage,
  ExamType,
  Priority,
  RecoveryStep,
  Settings,
} from "./types";

export const STEP_ORDER: RecoveryStep[] = [
  "learn",
  "notes",
  "basic",
  "pyq",
  "revision",
];

export const STEP_META: Record<
  RecoveryStep,
  { label: string; short: string; blurb: string }
> = {
  learn: {
    label: "Learn the concept",
    short: "Learn",
    blurb: "One source, no rabbit holes",
  },
  notes: {
    label: "Make notes / formula sheet",
    short: "Notes",
    blurb: "Compress it to one page",
  },
  basic: {
    label: "Basic questions",
    short: "Basic Qs",
    blurb: "Build accuracy first",
  },
  pyq: {
    label: "Previous year questions",
    short: "PYQs",
    blurb: "Learn the examiner's pattern",
  },
  revision: {
    label: "Final revision",
    short: "Revise",
    blurb: "Lock it into memory",
  },
};

export const STAGE_META: Record<
  BacklogStage,
  { label: string; short: string; description: string }
> = {
  untouched: {
    label: "Not started",
    short: "New",
    description: "Never studied or barely opened",
  },
  theory_done: {
    label: "Theory done",
    short: "Theory ✓",
    description: "Concepts done, practice pending",
  },
  practice_pending: {
    label: "Practice left",
    short: "Practice",
    description: "Some questions done, PYQs pending",
  },
  forgotten: {
    label: "Forgotten",
    short: "Foggy",
    description: "Studied long ago, mostly forgotten",
  },
};

export const PRIORITY_META: Record<
  Priority,
  { label: string; short: string; rank: number }
> = {
  high: { label: "High", short: "High", rank: 3 },
  medium: { label: "Medium", short: "Med", rank: 2 },
  low: { label: "Low", short: "Low", rank: 1 },
};

export const COVERAGE_META: Record<
  Coverage,
  { label: string; short: string; description: string }
> = {
  full: {
    label: "Full coverage",
    short: "Full",
    description: "Theory + practice + PYQs",
  },
  key_parts: {
    label: "Key parts only",
    short: "Key parts",
    description: "High-yield concepts and question types",
  },
  minimum: {
    label: "Minimum pass",
    short: "Minimum",
    description: "Only the safest scoring parts",
  },
  drop: {
    label: "Drop",
    short: "Drop",
    description: "Intentionally not doing this",
  },
};

export const DROP_REASONS = [
  "Low weightage in the exam",
  "I can guess or eliminate options",
  "No time left before the exam",
  "I already know enough to score",
  "Not in the current syllabus",
  "Other",
];

const COVERAGE_FACTOR: Record<Coverage, number> = {
  full: 1,
  key_parts: 0.65,
  minimum: 0.4,
  drop: 0,
};

const STAGE_BONUS: Record<BacklogStage, number> = {
  untouched: 1.2,
  theory_done: 0.4,
  practice_pending: 0.9,
  forgotten: 1.6,
};

const DAY = 86_400_000;

export function todayISO() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate(),
  ).padStart(2, "0")}`;
}

export function inDaysISO(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

function parseLocalDate(iso: string) {
  const date = new Date(`${iso}T00:00:00`);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

export function daysUntil(iso: string) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = parseLocalDate(iso);
  return Math.max(0, Math.ceil((target.getTime() - today.getTime()) / DAY));
}

export function formatMinutes(minutes: number) {
  const mins = Math.max(0, Math.round(minutes));
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  const rest = mins % 60;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}

export function formatHours(minutes: number) {
  const hours = minutes / 60;
  if (hours === 0) return "0h";
  if (hours < 10) return `${hours.toFixed(1).replace(/\.0$/, "")}h`;
  return `${Math.round(hours)}h`;
}

export function formatDate(iso: string, withYear = false) {
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(withYear ? { year: "numeric" } : {}),
  });
}

export function coverageFactor(coverage: Coverage) {
  return COVERAGE_FACTOR[coverage];
}

export function effectiveMinutes(item: BacklogItem) {
  return Math.round(item.estimatedMinutes * coverageFactor(item.coverage));
}

export function loggedMinutes(item: BacklogItem) {
  return item.studyLog.reduce((sum, session) => sum + session.minutes, 0);
}

export function isArchived(item: BacklogItem) {
  return item.status === "done" || item.status === "dropped";
}

export function isCurrent(state: AppState, chapterId: string) {
  return state.settings.currentChapterIds.includes(chapterId);
}

export function startStepForStage(stage: BacklogStage): RecoveryStep {
  switch (stage) {
    case "theory_done":
      return "notes";
    case "practice_pending":
      return "basic";
    case "forgotten":
      return "notes";
    default:
      return "learn";
  }
}

export function nextStep(step: RecoveryStep): RecoveryStep | null {
  const index = STEP_ORDER.indexOf(step);
  if (index === -1 || index === STEP_ORDER.length - 1) return null;
  return STEP_ORDER[index + 1];
}

export function stepsRemaining(item: BacklogItem) {
  const index = STEP_ORDER.indexOf(item.recoveryStep);
  return STEP_ORDER.length - Math.max(0, index);
}

export function stepMinutes(item: BacklogItem) {
  const total = effectiveMinutes(item);
  if (total <= 0) return 0;
  return Math.max(15, Math.round(total / STEP_ORDER.length));
}

export function priorityScore(
  item: BacklogItem,
  chapter: Chapter,
  current: boolean,
) {
  const priority = PRIORITY_META[item.priority].rank * 3;
  const stage = STAGE_BONUS[item.stage];
  const protectedBoost = current ? 4 : 0;
  const activeBoost = item.status === "active" ? 2.5 : 0;
  const weight = chapter.weightage * 0.9;
  const trap = chapter.trap ? 1.5 : 0;
  const sizePenalty = Math.min(3, item.estimatedMinutes / 120);
  return (
    priority +
    stage +
    protectedBoost +
    activeBoost +
    weight +
    trap -
    sizePenalty
  );
}

export interface RankedItem {
  item: BacklogItem;
  chapter: Chapter;
  score: number;
  current: boolean;
}

export function rankedItems(state: AppState): RankedItem[] {
  return state.items
    .filter((item) => !isArchived(item))
    .flatMap((item) => {
      const chapter = getChapter(item.chapterId);
      if (!chapter) return [];
      const current = isCurrent(state, item.chapterId);
      return [
        {
          item,
          chapter,
          current,
          score: priorityScore(item, chapter, current),
        },
      ];
    })
    .sort((a, b) => b.score - a.score);
}

export interface Feasibility {
  totalMinutes: number;
  availableMinutes: number;
  percent: number;
  studyDays: number;
  gapMinutes: number;
  spareMinutes: number;
  perDayNeeded: number;
  planDays: number;
  feasible: boolean;
}

export function feasibility(state: AppState): Feasibility {
  const totalMinutes = state.items
    .filter((item) => !isArchived(item))
    .reduce((sum, item) => sum + effectiveMinutes(item), 0);
  const studyDays = Math.max(1, daysUntil(state.settings.examDate));
  const dailyMinutes = Math.max(15, state.settings.dailyMinutes);
  const availableMinutes = studyDays * dailyMinutes;
  const percent =
    totalMinutes === 0
      ? 100
      : Math.min(100, Math.round((availableMinutes / totalMinutes) * 100));
  const gapMinutes = Math.max(0, totalMinutes - availableMinutes);
  const spareMinutes = Math.max(0, availableMinutes - totalMinutes);
  return {
    totalMinutes,
    availableMinutes,
    percent,
    studyDays,
    gapMinutes,
    spareMinutes,
    perDayNeeded: Math.ceil(totalMinutes / studyDays),
    planDays: Math.ceil(totalMinutes / dailyMinutes),
    feasible: gapMinutes === 0,
  };
}

export interface PlanEntry extends RankedItem {
  sessionMinutes: number;
}

export function dailyPlan(state: AppState): PlanEntry[] {
  const ranked = rankedItems(state);
  const plan: PlanEntry[] = [];
  let remaining = Math.max(15, state.settings.dailyMinutes);
  for (const entry of ranked) {
    if (plan.length >= 2) break;
    const session = Math.min(stepMinutes(entry.item), remaining);
    if (session < 5) break;
    plan.push({ ...entry, sessionMinutes: session });
    remaining -= session;
    if (remaining < 10) break;
  }
  return plan;
}

export interface DropSuggestion {
  gapMinutes: number;
  picks: RankedItem[];
  coveredMinutes: number;
}

export function dropSuggestions(state: AppState): DropSuggestion {
  const { gapMinutes } = feasibility(state);
  if (gapMinutes <= 0) {
    return { gapMinutes: 0, picks: [], coveredMinutes: 0 };
  }
  const candidates = rankedItems(state).sort((a, b) => a.score - b.score);
  const picks: RankedItem[] = [];
  let coveredMinutes = 0;
  for (const candidate of candidates) {
    if (coveredMinutes >= gapMinutes || picks.length >= 8) break;
    picks.push(candidate);
    coveredMinutes += effectiveMinutes(candidate.item);
  }
  return { gapMinutes, picks, coveredMinutes };
}

export function todayMinutes(state: AppState) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const startMs = start.getTime();
  const endMs = startMs + DAY;
  return state.items.reduce((total, item) => {
    return (
      total +
      item.studyLog.reduce((sum, session) => {
        const time = new Date(session.date).getTime();
        return time >= startMs && time < endMs ? sum + session.minutes : sum;
      }, 0)
    );
  }, 0);
}

function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

export interface WeekStats {
  investedMinutes: number;
  retired: number;
  retiredMinutes: number;
  dropped: number;
  droppedMinutes: number;
  completions: AppState["completions"];
  days: { label: string; minutes: number; isToday: boolean }[];
  reasons: { reason: string; count: number }[];
  todayMinutes: number;
}

export function weekStats(state: AppState): WeekStats {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const cutoff = now.getTime() - 6 * DAY;

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() - (6 - index));
    return {
      key: dayKey(date),
      label: date.toLocaleDateString("en-US", { weekday: "narrow" }),
      minutes: 0,
      isToday: index === 6,
    };
  });
  const dayIndex = new Map(days.map((day, index) => [day.key, index]));

  let investedMinutes = 0;
  for (const item of state.items) {
    for (const session of item.studyLog) {
      const date = new Date(session.date);
      if (Number.isNaN(date.getTime()) || date.getTime() < cutoff) continue;
      investedMinutes += session.minutes;
      const index = dayIndex.get(dayKey(date));
      if (index !== undefined) days[index].minutes += session.minutes;
    }
  }

  const completions = state.completions.filter((completion) => {
    const time = new Date(completion.date).getTime();
    return !Number.isNaN(time) && time >= cutoff;
  });
  const retired = completions.filter((c) => c.type === "done");
  const dropped = completions.filter((c) => c.type === "dropped");
  const reasonCounts = new Map<string, number>();
  for (const completion of dropped) {
    const reason = completion.reason || "Other";
    reasonCounts.set(reason, (reasonCounts.get(reason) || 0) + 1);
  }

  return {
    investedMinutes,
    retired: retired.length,
    retiredMinutes: retired.reduce((sum, c) => sum + c.minutes, 0),
    dropped: dropped.length,
    droppedMinutes: dropped.reduce((sum, c) => sum + c.minutes, 0),
    completions,
    days: days.map(({ label, minutes, isToday }) => ({
      label,
      minutes,
      isToday,
    })),
    reasons: Array.from(reasonCounts.entries())
      .map(([reason, count]) => ({ reason, count }))
      .sort((a, b) => b.count - a.count),
    todayMinutes: todayMinutes(state),
  };
}

export function buildItems(exam: ExamType): BacklogItem[] {
  const now = new Date().toISOString();
  return chaptersForExam(exam).map((chapter) => ({
    id: chapter.id,
    chapterId: chapter.id,
    stage: "untouched" as BacklogStage,
    priority: (chapter.weightage >= 4
      ? "high"
      : chapter.weightage === 3
        ? "medium"
        : "low") as Priority,
    estimatedMinutes: chapter.estimatedMinutes,
    coverage: "full" as Coverage,
    status: "pending" as const,
    recoveryStep: "learn" as RecoveryStep,
    studyLog: [],
    createdAt: now,
  }));
}

export function buildState(settings: Settings): AppState {
  return {
    version: 1,
    sampleMode: false,
    settings,
    items: buildItems(settings.examType),
    completions: [],
  };
}

export function emptyState(): AppState {
  return {
    version: 1,
    sampleMode: false,
    settings: {
      examType: "JEE",
      // The real default is chosen client-side in SetupView. Keeping this
      // stable avoids evaluating `new Date()` during prerender.
      examDate: "",
      dailyMinutes: 90,
      setupComplete: false,
      currentChapterIds: [],
    },
    items: [],
    completions: [],
  };
}

export function whyThis(entry: RankedItem): string[] {
  const reasons: string[] = [];
  if (entry.current) reasons.push("Current syllabus");
  if (entry.chapter.weightage >= 4) reasons.push("High weightage");
  if (entry.item.stage === "forgotten") reasons.push("Needs rescue");
  if (entry.item.stage === "practice_pending") reasons.push("Almost there");
  if (entry.chapter.trap) reasons.push("High ROI");
  if (reasons.length === 0) reasons.push("Fills a gap");
  return reasons.slice(0, 3);
}

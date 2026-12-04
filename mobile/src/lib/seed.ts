import { buildState } from "./logic";
import { getChapter } from "./chapters";
import type { AppState, Completion, Settings } from "./types";

const DAY = 86_400_000;

/**
 * A believable mid-semester audit so the product can be explored without
 * filling 60 chapters by hand.
 */
export function buildSampleState(settings: Settings): AppState {
  const base = buildState(settings);
  const now = new Date();
  const stamp = (daysAgo: number, hour = 18) => {
    const date = new Date(now.getTime() - daysAgo * DAY);
    date.setHours(hour, 0, 0, 0);
    return date.toISOString();
  };

  const counters: Record<string, number> = {};
  const completions: Completion[] = [];

  const items = base.items.map((item) => {
    const chapter = getChapter(item.chapterId);
    if (!chapter) return item;
    const index = counters[chapter.subject] ?? 0;
    counters[chapter.subject] = index + 1;

    if (index === 0) {
      const studyLog = [
        { date: stamp(5), minutes: 40 },
        { date: stamp(3), minutes: 35 },
        { date: stamp(2), minutes: 30 },
      ];
      completions.push({
        id: `${item.id}-done`,
        chapterId: item.chapterId,
        chapterName: chapter.name,
        subject: chapter.subject,
        type: "done",
        minutes: 105,
        date: stamp(2),
      });
      return {
        ...item,
        status: "done" as const,
        stage: "practice_pending" as const,
        recoveryStep: "revision" as const,
        completedAt: stamp(2),
        studyLog,
      };
    }

    if (index === 1) {
      return {
        ...item,
        status: "active" as const,
        stage: "practice_pending" as const,
        priority: "high" as const,
        recoveryStep: "pyq" as const,
        studyLog: [
          { date: stamp(1), minutes: 35 },
          { date: stamp(0, 9), minutes: 25 },
        ],
      };
    }

    if (index === 2) {
      return {
        ...item,
        stage: "forgotten" as const,
        priority: "high" as const,
        recoveryStep: "notes" as const,
      };
    }

    if (index === 3) {
      return {
        ...item,
        stage: "theory_done" as const,
        priority: "medium" as const,
        recoveryStep: "notes" as const,
      };
    }

    if (index === 5 && chapter.weightage <= 4) {
      const reason =
        chapter.weightage <= 2
          ? "Low weightage in the exam"
          : "No time left before the exam";
      completions.push({
        id: `${item.id}-dropped`,
        chapterId: item.chapterId,
        chapterName: chapter.name,
        subject: chapter.subject,
        type: "dropped",
        minutes: chapter.estimatedMinutes,
        reason,
        date: stamp(1),
      });
      return {
        ...item,
        status: "dropped" as const,
        coverage: "drop" as const,
        droppedReason: reason,
      };
    }

    return item;
  });

  const currentChapterIds: string[] = [];
  const protectedSubjects = new Set<string>();
  for (const item of items) {
    if (["done", "dropped"].includes(item.status)) continue;
    const chapter = getChapter(item.chapterId);
    if (!chapter || chapter.weightage < 4) continue;
    if (protectedSubjects.has(chapter.subject)) continue;
    protectedSubjects.add(chapter.subject);
    currentChapterIds.push(item.chapterId);
  }

  return {
    version: 1,
    sampleMode: true,
    settings: { ...settings, currentChapterIds },
    items,
    completions: completions.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    ),
  };
}

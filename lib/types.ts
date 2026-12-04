export type ExamType = "JEE" | "NEET";

export type Subject = "Physics" | "Chemistry" | "Mathematics" | "Biology";

export type BacklogStage =
  | "untouched"
  | "theory_done"
  | "practice_pending"
  | "forgotten";

export type Priority = "high" | "medium" | "low";

export type Coverage = "full" | "key_parts" | "minimum" | "drop";

export type ItemStatus = "pending" | "active" | "done" | "dropped";

export type RecoveryStep = "learn" | "notes" | "basic" | "pyq" | "revision";

export interface Chapter {
  id: string;
  name: string;
  subject: Subject;
  exam: ExamType;
  /** Exam weightage from 1 (rare) to 5 (guaranteed). */
  weightage: number;
  /** Perceived difficulty from 1 (easy) to 3 (hard). */
  difficulty: number;
  /** Estimated minutes to bring the chapter to full coverage. */
  estimatedMinutes: number;
  /** High weightage at low effort — easy marks that are easy to skip. */
  trap: boolean;
}

export interface StudySession {
  date: string;
  minutes: number;
}

export interface BacklogItem {
  id: string;
  chapterId: string;
  stage: BacklogStage;
  priority: Priority;
  estimatedMinutes: number;
  coverage: Coverage;
  status: ItemStatus;
  recoveryStep: RecoveryStep;
  studyLog: StudySession[];
  createdAt: string;
  completedAt?: string;
  droppedReason?: string;
}

export interface Completion {
  id: string;
  chapterId: string;
  chapterName: string;
  subject: Subject;
  type: "done" | "dropped";
  minutes: number;
  reason?: string;
  date: string;
}

export interface Settings {
  examType: ExamType;
  /** ISO date, YYYY-MM-DD. */
  examDate: string;
  /** Daily catch-up budget in minutes. */
  dailyMinutes: number;
  setupComplete: boolean;
  currentChapterIds: string[];
}

export interface AppState {
  version: number;
  /** True while the user is exploring generated demo content. */
  sampleMode?: boolean;
  settings: Settings;
  items: BacklogItem[];
  completions: Completion[];
}

export type TabKey = "today" | "audit" | "review";

"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useSyncExternalStore,
  type Dispatch,
  type ReactNode,
} from "react";
import { getChapter } from "./chapters";
import {
  buildState,
  effectiveMinutes,
  emptyState,
  isArchived,
  loggedMinutes,
  nextStep,
  startStepForStage,
  stepMinutes,
} from "./logic";
import { buildSampleState } from "./seed";
import { loadState, saveState } from "./storage";
import type {
  AppState,
  BacklogItem,
  Completion,
  Settings,
} from "./types";

export type AppAction =
  | { type: "hydrate"; state: AppState }
  | { type: "setup"; settings: Settings; sample?: boolean }
  | { type: "exitSample" }
  | { type: "updateSettings"; patch: Partial<Settings> }
  | { type: "updateItem"; id: string; patch: Partial<BacklogItem> }
  | { type: "bulkUpdate"; ids: string[]; patch: Partial<BacklogItem> }
  | { type: "toggleCurrent"; chapterId: string }
  | { type: "advance"; id: string }
  | { type: "drop"; id: string; reason: string }
  | { type: "retriage" }
  | { type: "reset" };

function completionId(itemId: string, type: string) {
  return `${itemId}-${type}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function applyPatch(item: BacklogItem, patch: Partial<BacklogItem>) {
  const next: BacklogItem = { ...item, ...patch };
  if (patch.stage && item.status === "pending") {
    next.recoveryStep = startStepForStage(patch.stage);
  }
  return next;
}

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "hydrate":
      return {
        ...action.state,
        // Older saved demos predate the explicit flag. Their seeded decision
        // IDs let us identify them and still offer the exit action.
        sampleMode:
          action.state.sampleMode ??
          action.state.completions.some((entry) =>
            /-(done|dropped)$/.test(entry.id),
          ),
      };

    case "setup": {
      const settings = { ...action.settings, setupComplete: true };
      return action.sample
        ? buildSampleState(settings)
        : buildState(settings);
    }

    case "exitSample":
      return buildState({
        ...state.settings,
        setupComplete: true,
        currentChapterIds: [],
      });

    case "updateSettings":
      return {
        ...state,
        settings: { ...state.settings, ...action.patch },
      };

    case "updateItem":
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.id ? applyPatch(item, action.patch) : item,
        ),
      };

    case "bulkUpdate": {
      const ids = new Set(action.ids);
      return {
        ...state,
        items: state.items.map((item) =>
          ids.has(item.id) && !isArchived(item)
            ? applyPatch(item, action.patch)
            : item,
        ),
      };
    }

    case "toggleCurrent": {
      const exists = state.settings.currentChapterIds.includes(
        action.chapterId,
      );
      return {
        ...state,
        settings: {
          ...state.settings,
          currentChapterIds: exists
            ? state.settings.currentChapterIds.filter(
                (id) => id !== action.chapterId,
              )
            : [...state.settings.currentChapterIds, action.chapterId],
        },
      };
    }

    case "advance": {
      const newCompletions: Completion[] = [];
      const items = state.items.map((item) => {
        if (item.id !== action.id || isArchived(item)) return item;
        const minutes = stepMinutes(item);
        if (minutes <= 0) return item;
        const date = new Date().toISOString();
        const studyLog = [...item.studyLog, { date, minutes }];
        const upcoming = nextStep(item.recoveryStep);
        if (!upcoming) {
          const chapter = getChapter(item.chapterId);
          newCompletions.push({
            id: completionId(item.id, "done"),
            chapterId: item.chapterId,
            chapterName: chapter?.name ?? "Chapter",
            subject: chapter?.subject ?? "Physics",
            type: "done",
            minutes: loggedMinutes({ ...item, studyLog }),
            date,
          });
          return {
            ...item,
            studyLog,
            status: "done" as const,
            completedAt: date,
          };
        }
        return {
          ...item,
          studyLog,
          status: "active" as const,
          recoveryStep: upcoming,
        };
      });
      if (newCompletions.length === 0) return { ...state, items };
      return {
        ...state,
        items,
        completions: [...newCompletions, ...state.completions],
      };
    }

    case "drop": {
      const newCompletions: Completion[] = [];
      const items = state.items.map((item) => {
        if (item.id !== action.id || isArchived(item)) return item;
        const chapter = getChapter(item.chapterId);
        const date = new Date().toISOString();
        newCompletions.push({
          id: completionId(item.id, "dropped"),
          chapterId: item.chapterId,
          chapterName: chapter?.name ?? "Chapter",
          subject: chapter?.subject ?? "Physics",
          type: "dropped",
          minutes: effectiveMinutes(item),
          reason: action.reason,
          date,
        });
        return {
          ...item,
          status: "dropped" as const,
          coverage: "drop" as const,
          droppedReason: action.reason,
        };
      });
      if (newCompletions.length === 0) return state;
      return {
        ...state,
        items,
        completions: [...newCompletions, ...state.completions],
        settings: {
          ...state.settings,
          currentChapterIds: state.settings.currentChapterIds.filter(
            (id) => id !== action.id,
          ),
        },
      };
    }

    case "retriage": {
      const currentIds = new Set(state.settings.currentChapterIds);
      return {
        ...state,
        items: state.items.map((item) => {
          if (isArchived(item)) return item;
          const chapter = getChapter(item.chapterId);
          if (!chapter) return item;
          const priority =
            currentIds.has(item.chapterId) || chapter.weightage >= 4
              ? ("high" as const)
              : chapter.weightage === 3
                ? ("medium" as const)
                : ("low" as const);
          return { ...item, priority };
        }),
      };
    }

    case "reset":
      return emptyState();

    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  hydrated: boolean;
  dispatch: Dispatch<AppAction>;
}

const AppContext = createContext<AppContextValue | null>(null);

// The app only renders storage-dependent UI after hydration. This keeps the
// server render (loading state) identical to the first client render.
const subscribeToHydration = () => () => {};
const getHydratedSnapshot = () => true;
const getServerHydratedSnapshot = () => false;

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(
    reducer,
    undefined,
    () => loadState() ?? emptyState(),
  );
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    getHydratedSnapshot,
    getServerHydratedSnapshot,
  );

  useEffect(() => {
    if (hydrated) saveState(state);
  }, [state, hydrated]);

  const value = useMemo(
    () => ({ state, hydrated, dispatch }),
    [state, hydrated],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return context;
}

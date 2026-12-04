import type { AppState } from "./types";

const STORAGE_KEY = "neuroprep.catchup.v1";

function isAppState(value: unknown): value is AppState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<AppState>;
  return (
    candidate.version === 1 &&
    typeof candidate.settings === "object" &&
    candidate.settings !== null &&
    typeof candidate.settings.setupComplete === "boolean" &&
    Array.isArray(candidate.settings.currentChapterIds) &&
    Array.isArray(candidate.items) &&
    Array.isArray(candidate.completions)
  );
}

export function loadState(): AppState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isAppState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveState(state: AppState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can fail in private mode or when full. The app still works
    // for the current session.
  }
}

export function clearState() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore.
  }
}

export { STORAGE_KEY };

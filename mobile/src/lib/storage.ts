import AsyncStorage from "@react-native-async-storage/async-storage";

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

export async function loadState(): Promise<AppState | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isAppState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function saveState(state: AppState) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can fail (private mode, full disk). The session still works.
  }
}

export async function clearState() {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore.
  }
}

export { STORAGE_KEY };

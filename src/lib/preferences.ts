import { DEFAULT_VOLUME } from "./config";

export interface BingoPreferences {
  soundEnabled: boolean;
  volume: number;
  ttsFallback: boolean;
}

const PREFS_KEY = "bingoPreferences";

export function createDefaultPreferences(): BingoPreferences {
  return {
    soundEnabled: true,
    volume: DEFAULT_VOLUME,
    ttsFallback: true,
  };
}

function clampVolume(value: number): number {
  if (Number.isNaN(value)) return DEFAULT_VOLUME;
  return Math.min(1, Math.max(0, value));
}

function isPreferences(value: unknown): value is BingoPreferences {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.soundEnabled === "boolean" &&
    typeof candidate.volume === "number" &&
    typeof candidate.ttsFallback === "boolean"
  );
}

export function loadPreferences(): BingoPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isPreferences(parsed)) {
        return {
          ...parsed,
          volume: clampVolume(parsed.volume),
        };
      }
    }
  } catch (error) {
    console.error("Failed to load preferences:", error);
  }
  return createDefaultPreferences();
}

export function savePreferences(prefs: BingoPreferences): void {
  try {
    localStorage.setItem(
      PREFS_KEY,
      JSON.stringify({
        ...prefs,
        volume: clampVolume(prefs.volume),
      }),
    );
  } catch (error) {
    console.error("Failed to save preferences:", error);
  }
}

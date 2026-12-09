import { DEFAULT_VOLUME } from "./config";
import {
  applyTheme,
  BingoThemeId,
  DEFAULT_THEME,
  isThemeId,
} from "./themes";

export interface BingoPreferences {
  soundEnabled: boolean;
  volume: number;
  ttsFallback: boolean;
  theme: BingoThemeId;
}

const PREFS_KEY = "bingoPreferences";

export function createDefaultPreferences(): BingoPreferences {
  return {
    soundEnabled: true,
    volume: DEFAULT_VOLUME,
    ttsFallback: true,
    theme: DEFAULT_THEME,
  };
}

function clampVolume(value: number): number {
  if (Number.isNaN(value)) return DEFAULT_VOLUME;
  return Math.min(1, Math.max(0, value));
}

function parsePreferences(value: unknown): BingoPreferences | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Record<string, unknown>;

  if (typeof candidate.soundEnabled !== "boolean") return null;
  if (typeof candidate.volume !== "number") return null;
  if (typeof candidate.ttsFallback !== "boolean") return null;

  return {
    soundEnabled: candidate.soundEnabled,
    volume: clampVolume(candidate.volume),
    ttsFallback: candidate.ttsFallback,
    theme: isThemeId(candidate.theme) ? candidate.theme : DEFAULT_THEME,
  };
}

export function loadPreferences(): BingoPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      const prefs = parsePreferences(parsed);
      if (prefs) return prefs;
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
        theme: isThemeId(prefs.theme) ? prefs.theme : DEFAULT_THEME,
      }),
    );
  } catch (error) {
    console.error("Failed to save preferences:", error);
  }
}

export function syncThemeFromPreferences(theme: BingoThemeId): void {
  applyTheme(isThemeId(theme) ? theme : DEFAULT_THEME);
}

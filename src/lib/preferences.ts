import {
  DEFAULT_AUTO_INTERVAL_SECONDS,
  DEFAULT_VOLUME,
  clampAutoIntervalSeconds,
} from "./config";
import {
  applyFont,
  BingoFontId,
  DEFAULT_FONT,
  isFontId,
} from "./fonts";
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
  font: BingoFontId;
  autoIntervalSeconds: number;
}

const PREFS_KEY = "bingoPreferences";

export function createDefaultPreferences(): BingoPreferences {
  return {
    soundEnabled: true,
    volume: DEFAULT_VOLUME,
    ttsFallback: true,
    theme: DEFAULT_THEME,
    font: DEFAULT_FONT,
    autoIntervalSeconds: DEFAULT_AUTO_INTERVAL_SECONDS,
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
    font: isFontId(candidate.font) ? candidate.font : DEFAULT_FONT,
    autoIntervalSeconds:
      typeof candidate.autoIntervalSeconds === "number"
        ? clampAutoIntervalSeconds(candidate.autoIntervalSeconds)
        : DEFAULT_AUTO_INTERVAL_SECONDS,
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
        font: isFontId(prefs.font) ? prefs.font : DEFAULT_FONT,
        autoIntervalSeconds: clampAutoIntervalSeconds(prefs.autoIntervalSeconds),
      }),
    );
  } catch (error) {
    console.error("Failed to save preferences:", error);
  }
}

export function syncThemeFromPreferences(theme: BingoThemeId): void {
  applyTheme(isThemeId(theme) ? theme : DEFAULT_THEME);
}

export function syncFontFromPreferences(font: BingoFontId): void {
  applyFont(isFontId(font) ? font : DEFAULT_FONT);
}

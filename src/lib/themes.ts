export const THEME_IDS = ["felt", "hall", "contrast"] as const;

export type BingoThemeId = (typeof THEME_IDS)[number];

export const THEME_OPTIONS: ReadonlyArray<{ id: BingoThemeId; label: string }> = [
  { id: "felt", label: "Feltro" },
  { id: "hall", label: "Salão" },
  { id: "contrast", label: "Noite" },
];

export const DEFAULT_THEME: BingoThemeId = "felt";

export function isThemeId(value: unknown): value is BingoThemeId {
  return typeof value === "string" && THEME_IDS.includes(value as BingoThemeId);
}

export function applyTheme(theme: BingoThemeId): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
}

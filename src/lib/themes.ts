export const THEME_IDS = [
  "contrast",
  "felt",
  "hall",
  "paper",
  "sky",
  "mint",
] as const;

export type BingoThemeId = (typeof THEME_IDS)[number];

export type BingoThemeGroupId = "dark" | "light";

export const THEME_GROUPS: ReadonlyArray<{
  id: BingoThemeGroupId;
  label: string;
  themes: ReadonlyArray<{ id: BingoThemeId; label: string }>;
}> = [
  {
    id: "dark",
    label: "Escuros",
    themes: [
      { id: "contrast", label: "Noite" },
      { id: "felt", label: "Feltro" },
      { id: "hall", label: "Salão" },
    ],
  },
  {
    id: "light",
    label: "Claros",
    themes: [
      { id: "paper", label: "Papel" },
      { id: "sky", label: "Céu" },
      { id: "mint", label: "Hortelã" },
    ],
  },
];

export const THEME_OPTIONS = THEME_GROUPS.flatMap((group) => group.themes);

export const DEFAULT_THEME: BingoThemeId = "contrast";

export function isThemeId(value: unknown): value is BingoThemeId {
  return typeof value === "string" && THEME_IDS.includes(value as BingoThemeId);
}

export function applyTheme(theme: BingoThemeId): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
}

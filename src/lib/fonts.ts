export const FONT_IDS = ["festa", "jornal", "placar", "urbana"] as const;

export type BingoFontId = (typeof FONT_IDS)[number];

export const FONT_OPTIONS: ReadonlyArray<{
  id: BingoFontId;
  label: string;
  preview: string;
}> = [
  { id: "festa", label: "Festa", preview: "Aa" },
  { id: "jornal", label: "Jornal", preview: "Aa" },
  { id: "placar", label: "Placar", preview: "Aa" },
  { id: "urbana", label: "Urbana", preview: "Aa" },
];

export const DEFAULT_FONT: BingoFontId = "festa";

export function isFontId(value: unknown): value is BingoFontId {
  return typeof value === "string" && FONT_IDS.includes(value as BingoFontId);
}

export function applyFont(font: BingoFontId): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.font = font;
}

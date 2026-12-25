import { createInitialState, normalizeBingoState } from "./bingo";

export interface BingoState {
  drawnNumbers: number[];
  remainingNumbers: number[];
  /** @deprecated Preferências de som vivem em `preferences.ts`. Mantido para compat. */
  soundEnabled?: boolean;
}

const STATE_KEY = "bingoGameState";
const PREVIOUS_STATE_KEY = "bingoPreviousGameState";

function isNumberArray(value: unknown): value is number[] {
  return Array.isArray(value) && value.every((item) => typeof item === "number");
}

function isBingoState(value: unknown): value is BingoState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    isNumberArray(candidate.drawnNumbers) &&
    isNumberArray(candidate.remainingNumbers)
  );
}

export function saveState(state: BingoState, key: string = STATE_KEY): void {
  try {
    const normalized = normalizeBingoState(state);
    const { drawnNumbers, remainingNumbers } = normalized;
    localStorage.setItem(
      key,
      JSON.stringify({ version: 1, drawnNumbers, remainingNumbers }),
    );
  } catch (error) {
    console.error("Failed to save state to localStorage:", error);
  }
}

export function loadState(key: string = STATE_KEY): BingoState {
  try {
    const storedState = localStorage.getItem(key);
    if (storedState) {
      const parsed: unknown = JSON.parse(storedState);
      if (isBingoState(parsed)) {
        return normalizeBingoState(parsed);
      }
    }
  } catch (error) {
    console.error("Failed to load state from localStorage:", error);
  }

  return createInitialState();
}

export function saveCurrentAsPrevious(currentState: BingoState): void {
  saveState(currentState, PREVIOUS_STATE_KEY);
}

export function loadPreviousState(): BingoState {
  return loadState(PREVIOUS_STATE_KEY);
}

export function hasPreviousGame(): boolean {
  try {
    const raw = localStorage.getItem(PREVIOUS_STATE_KEY);
    if (!raw) return false;
    const parsed: unknown = JSON.parse(raw);
    return isBingoState(parsed) && normalizeBingoState(parsed).drawnNumbers.length > 0;
  } catch {
    return false;
  }
}

/** Migra `soundEnabled` legado do estado do jogo para preferências, se existir. */
export function readLegacySoundEnabled(): boolean | null {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === "object" &&
      typeof (parsed as { soundEnabled?: unknown }).soundEnabled === "boolean"
    ) {
      return (parsed as { soundEnabled: boolean }).soundEnabled;
    }
  } catch {
    // ignore
  }
  return null;
}

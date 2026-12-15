import { BINGO_COLUMNS, getInitialNumbers } from "./config";
import type { BingoState } from "./state";

export function columnFor(number: number): string | null {
  for (const [label, [start, end]] of Object.entries(BINGO_COLUMNS)) {
    if (number >= start && number <= end) {
      return label;
    }
  }
  return null;
}

export function computeStats(drawnNumbers: number[]): Record<string, number> {
  const stats = Object.fromEntries(
    Object.keys(BINGO_COLUMNS).map((label) => [label, 0]),
  ) as Record<string, number>;

  for (const number of drawnNumbers) {
    const label = columnFor(number);
    if (label) {
      stats[label] += 1;
    }
  }

  return stats;
}

export function createInitialState(): BingoState {
  return {
    drawnNumbers: [],
    remainingNumbers: getInitialNumbers(),
  };
}

export function drawNext(state: BingoState): {
  state: BingoState;
  drawnNumber: number;
} | null {
  if (state.remainingNumbers.length === 0) {
    return null;
  }

  const randomIndex = Math.floor(Math.random() * state.remainingNumbers.length);
  const drawnNumber = state.remainingNumbers[randomIndex];

  return {
    drawnNumber,
    state: {
      drawnNumbers: [...state.drawnNumbers, drawnNumber],
      remainingNumbers: state.remainingNumbers.filter((n) => n !== drawnNumber),
    },
  };
}

export function undoLast(state: BingoState): {
  state: BingoState;
  undoneNumber: number;
} | null {
  if (state.drawnNumbers.length === 0) {
    return null;
  }

  const undoneNumber = state.drawnNumbers[state.drawnNumbers.length - 1];

  return {
    undoneNumber,
    state: {
      drawnNumbers: state.drawnNumbers.slice(0, -1),
      remainingNumbers: [...state.remainingNumbers, undoneNumber],
    },
  };
}

/** Garante drawn ∪ remaining = 1..75 sem duplicatas; reconstrói remaining a partir de drawn. */
export function normalizeBingoState(raw: {
  drawnNumbers: number[];
  remainingNumbers: number[];
}): BingoState {
  const valid = new Set(getInitialNumbers());
  const seen = new Set<number>();
  const drawnNumbers: number[] = [];

  for (const value of raw.drawnNumbers) {
    if (!Number.isInteger(value) || !valid.has(value) || seen.has(value)) {
      continue;
    }
    seen.add(value);
    drawnNumbers.push(value);
  }

  return {
    drawnNumbers,
    remainingNumbers: getInitialNumbers().filter((n) => !seen.has(n)),
  };
}

export function numbersInColumn(label: string): number[] {
  const range = BINGO_COLUMNS[label];
  if (!range) return [];
  const [start, end] = range;
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

export function announceLabel(number: number): string {
  const letter = columnFor(number);
  return letter ? `${letter} ${number}` : String(number);
}

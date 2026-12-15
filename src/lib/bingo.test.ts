import { describe, expect, it } from "vitest";
import {
  columnFor,
  computeStats,
  createInitialState,
  drawNext,
  normalizeBingoState,
  undoLast,
} from "./bingo";
import { MAX_NUMBER, MIN_NUMBER } from "./config";

describe("columnFor", () => {
  it("maps classic bingo columns", () => {
    expect(columnFor(1)).toBe("B");
    expect(columnFor(15)).toBe("B");
    expect(columnFor(16)).toBe("I");
    expect(columnFor(45)).toBe("N");
    expect(columnFor(60)).toBe("G");
    expect(columnFor(75)).toBe("O");
  });

  it("returns null outside range", () => {
    expect(columnFor(0)).toBeNull();
    expect(columnFor(76)).toBeNull();
  });
});

describe("createInitialState / drawNext / undoLast", () => {
  it("starts with all numbers remaining", () => {
    const state = createInitialState();
    expect(state.drawnNumbers).toEqual([]);
    expect(state.remainingNumbers).toHaveLength(MAX_NUMBER - MIN_NUMBER + 1);
  });

  it("draws without repetition until empty", () => {
    let state = createInitialState();
    const seen = new Set<number>();

    for (let i = 0; i < 75; i += 1) {
      const result = drawNext(state);
      expect(result).not.toBeNull();
      if (!result) return;
      expect(seen.has(result.drawnNumber)).toBe(false);
      seen.add(result.drawnNumber);
      state = result.state;
    }

    expect(drawNext(state)).toBeNull();
    expect(state.remainingNumbers).toHaveLength(0);
    expect(state.drawnNumbers).toHaveLength(75);
  });

  it("undoes the last draw", () => {
    let state = createInitialState();
    const first = drawNext(state);
    expect(first).not.toBeNull();
    if (!first) return;

    state = first.state;
    const undone = undoLast(state);
    expect(undone).not.toBeNull();
    if (!undone) return;

    expect(undone.undoneNumber).toBe(first.drawnNumber);
    expect(undone.state.drawnNumbers).toEqual([]);
    expect(undone.state.remainingNumbers).toContain(first.drawnNumber);
    expect(undone.state.remainingNumbers).toHaveLength(75);
  });

  it("returns null when undoing empty game", () => {
    expect(undoLast(createInitialState())).toBeNull();
  });
});

describe("normalizeBingoState", () => {
  it("rebuilds remaining from drawn and drops invalids/duplicates", () => {
    const normalized = normalizeBingoState({
      drawnNumbers: [1, 1, 80, 16, Number.NaN, 2.5, 30],
      remainingNumbers: [99, 1],
    });

    expect(normalized.drawnNumbers).toEqual([1, 16, 30]);
    expect(normalized.remainingNumbers).toHaveLength(72);
    expect(normalized.remainingNumbers).not.toContain(1);
    expect(normalized.remainingNumbers).not.toContain(16);
    expect(normalized.remainingNumbers).not.toContain(30);
    expect(new Set([...normalized.drawnNumbers, ...normalized.remainingNumbers]).size).toBe(75);
  });

  it("handles empty drawn list", () => {
    const normalized = normalizeBingoState({
      drawnNumbers: [],
      remainingNumbers: [],
    });
    expect(normalized).toEqual(createInitialState());
  });
});

describe("computeStats", () => {
  it("counts per column", () => {
    expect(computeStats([1, 2, 16, 45, 75])).toEqual({
      B: 2,
      I: 1,
      N: 1,
      G: 0,
      O: 1,
    });
  });
});

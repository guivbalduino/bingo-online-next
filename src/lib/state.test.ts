import { afterEach, describe, expect, it, vi } from "vitest";
import { createInitialState } from "./bingo";
import {
  hasPreviousGame,
  loadPreviousState,
  loadState,
  saveCurrentAsPrevious,
  saveState,
} from "./state";

function mockLocalStorage() {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: vi.fn((key: string) => store.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store.set(key, value);
    }),
    removeItem: vi.fn((key: string) => {
      store.delete(key);
    }),
    clear: vi.fn(() => store.clear()),
  });
  return store;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("state persistence", () => {
  it("returns the initial state when empty", () => {
    mockLocalStorage();
    expect(loadState()).toEqual(createInitialState());
  });

  it("saves a versioned payload and reloads a normalized game", () => {
    const store = mockLocalStorage();
    saveState({
      drawnNumbers: [7, 7, 80, 16],
      remainingNumbers: [1],
    });

    expect(JSON.parse(store.get("bingoGameState") ?? "{}")).toMatchObject({
      version: 1,
      drawnNumbers: [7, 16],
    });

    const loaded = loadState();
    expect(loaded.drawnNumbers).toEqual([7, 16]);
    expect(loaded.remainingNumbers).toHaveLength(73);
    expect(loaded.remainingNumbers).not.toContain(7);
  });

  it("loads legacy payloads without version", () => {
    const store = mockLocalStorage();
    store.set(
      "bingoGameState",
      JSON.stringify({ drawnNumbers: [1, 2], remainingNumbers: [] }),
    );

    expect(loadState().drawnNumbers).toEqual([1, 2]);
  });

  it("tracks whether a previous game exists", () => {
    mockLocalStorage();
    expect(hasPreviousGame()).toBe(false);

    saveCurrentAsPrevious(createInitialState());
    expect(hasPreviousGame()).toBe(false);

    saveCurrentAsPrevious({
      drawnNumbers: [10],
      remainingNumbers: createInitialState().remainingNumbers.filter((n) => n !== 10),
    });
    expect(hasPreviousGame()).toBe(true);
    expect(loadPreviousState().drawnNumbers).toEqual([10]);
  });

  it("falls back to the initial state on corrupt JSON", () => {
    const store = mockLocalStorage();
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    store.set("bingoGameState", "{broken");
    expect(loadState()).toEqual(createInitialState());
    errorSpy.mockRestore();
  });
});

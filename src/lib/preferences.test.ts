import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createDefaultPreferences,
  loadPreferences,
  savePreferences,
} from "./preferences";

function mockLocalStorage() {
  const store = new Map<string, string>();
  const localStorageMock = {
    getItem: vi.fn((key: string) => store.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store.set(key, value);
    }),
    removeItem: vi.fn((key: string) => {
      store.delete(key);
    }),
    clear: vi.fn(() => store.clear()),
  };
  vi.stubGlobal("localStorage", localStorageMock);
  return store;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("preferences", () => {
  it("returns defaults when empty", () => {
    mockLocalStorage();
    expect(loadPreferences()).toEqual(createDefaultPreferences());
  });

  it("persists and reloads valid preferences", () => {
    mockLocalStorage();
    const prefs = {
      ...createDefaultPreferences(),
      soundEnabled: false,
      volume: 0.4,
      ttsFallback: false,
      theme: "hall" as const,
      font: "jornal" as const,
      autoIntervalSeconds: 8,
    };
    savePreferences(prefs);
    expect(loadPreferences()).toEqual(prefs);
  });

  it("clamps volume and fills missing theme and font", () => {
    const store = mockLocalStorage();
    store.set(
      "bingoPreferences",
      JSON.stringify({
        soundEnabled: true,
        volume: 4,
        ttsFallback: true,
      }),
    );

    const loaded = loadPreferences();
    expect(loaded.volume).toBe(1);
    expect(loaded.theme).toBe("contrast");
    expect(loaded.font).toBe("festa");
    expect(loaded.autoIntervalSeconds).toBe(5);
  });

  it("falls back to the default font when the stored value is invalid", () => {
    const store = mockLocalStorage();
    store.set(
      "bingoPreferences",
      JSON.stringify({
        soundEnabled: true,
        volume: 0.8,
        ttsFallback: true,
        theme: "hall",
        font: "cartaz",
      }),
    );

    expect(loadPreferences().font).toBe("festa");
  });

  it("falls back to the default theme when the stored value is invalid", () => {
    const store = mockLocalStorage();
    store.set(
      "bingoPreferences",
      JSON.stringify({
        soundEnabled: true,
        volume: 0.8,
        ttsFallback: true,
        theme: "ember",
        font: "festa",
      }),
    );

    expect(loadPreferences().theme).toBe("contrast");
  });

  it("clamps the automatic interval", () => {
    const store = mockLocalStorage();
    store.set(
      "bingoPreferences",
      JSON.stringify({
        soundEnabled: true,
        volume: 0.8,
        ttsFallback: true,
        autoIntervalSeconds: 90,
      }),
    );

    expect(loadPreferences().autoIntervalSeconds).toBe(30);
  });

  it("falls back to defaults on corrupt JSON", () => {
    const store = mockLocalStorage();
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    store.set("bingoPreferences", "{not-json");
    expect(loadPreferences()).toEqual(createDefaultPreferences());
    errorSpy.mockRestore();
  });
});

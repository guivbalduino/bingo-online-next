"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { bingoAudio } from "@/lib/audio";
import {
  computeStats,
  createInitialState,
  drawNext,
  undoLast,
} from "@/lib/bingo";
import { clampAutoIntervalSeconds } from "@/lib/config";
import {
  BingoPreferences,
  createDefaultPreferences,
  loadPreferences,
  savePreferences,
  syncFontFromPreferences,
  syncThemeFromPreferences,
} from "@/lib/preferences";
import {
  BingoState,
  hasPreviousGame,
  loadPreviousState,
  loadState,
  readLegacySoundEnabled,
  saveCurrentAsPrevious,
  saveState,
} from "@/lib/state";
import { applyFont, BingoFontId } from "@/lib/fonts";
import { isActivatableKeyboardTarget, isInsideDialog } from "@/lib/keyboard";
import { applyTheme, BingoThemeId } from "@/lib/themes";

export type ConfirmAction = "reset" | "loadPrevious" | null;

function waitForNextTick(): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, 0);
  });
}

export function useBingoGame() {
  const [gameState, setGameState] = useState<BingoState>(createInitialState());
  const [prefs, setPrefs] = useState<BingoPreferences>(createDefaultPreferences());
  const [lastDrawnNumber, setLastDrawnNumber] = useState<number | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [canLoadPrevious, setCanLoadPrevious] = useState(false);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [audioStatus, setAudioStatus] = useState<string | null>(null);
  const [listMode, setListMode] = useState<"drawOrder" | "numeric">("drawOrder");
  const [presentationMode, setPresentationMode] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [autoSecondsLeft, setAutoSecondsLeft] = useState<number | null>(null);
  const [bingoCallOpen, setBingoCallOpen] = useState(false);
  const skipNextSave = useRef(true);
  const skipNextPrefsSave = useRef(true);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const gameStateRef = useRef(gameState);
  const prefsRef = useRef(prefs);
  const lastDrawnNumberRef = useRef(lastDrawnNumber);
  const autoPlayRef = useRef(false);
  const bingoCallOpenRef = useRef(false);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    prefsRef.current = prefs;
  }, [prefs]);

  useEffect(() => {
    lastDrawnNumberRef.current = lastDrawnNumber;
  }, [lastDrawnNumber]);

  useEffect(() => {
    autoPlayRef.current = autoPlay;
  }, [autoPlay]);

  useEffect(() => {
    bingoCallOpenRef.current = bingoCallOpen;
  }, [bingoCallOpen]);

  const playNumberAudio = useCallback(async (number: number) => {
    const currentPrefs = prefsRef.current;
    if (!currentPrefs.soundEnabled) return;

    const result = await bingoAudio.playNumber(number, {
      enabled: currentPrefs.soundEnabled,
      volume: currentPrefs.volume,
      ttsFallback: currentPrefs.ttsFallback,
    });

    if (!result.ok) {
      setAudioError(result.reason);
      return;
    }

    if (result.source === "tts") {
      setAudioStatus("Usando voz do sistema (arquivo de áudio indisponível).");
    }
  }, []);

  const playBingoAudio = useCallback(async () => {
    const currentPrefs = prefsRef.current;
    if (!currentPrefs.soundEnabled) return;

    const result = await bingoAudio.playBingo({
      enabled: currentPrefs.soundEnabled,
      volume: currentPrefs.volume,
      ttsFallback: currentPrefs.ttsFallback,
    });

    if (!result.ok) {
      setAudioError(result.reason);
      return;
    }

    if (result.source === "tts") {
      setAudioStatus("Usando voz do sistema (arquivo de áudio indisponível).");
    }
  }, []);

  useEffect(() => {
    const loadedState = loadState();
    const loadedPrefs = loadPreferences();
    const legacySound = readLegacySoundEnabled();
    const nextPrefs =
      legacySound === null
        ? loadedPrefs
        : { ...loadedPrefs, soundEnabled: legacySound };

    /* eslint-disable react-hooks/set-state-in-effect -- mount bootstrap from localStorage */
    setGameState(loadedState);
    setPrefs(nextPrefs);
    setLastDrawnNumber(
      loadedState.drawnNumbers.length > 0
        ? loadedState.drawnNumbers[loadedState.drawnNumbers.length - 1]
        : null,
    );
    setCanLoadPrevious(hasPreviousGame());
    setIsHydrated(true);
    /* eslint-enable react-hooks/set-state-in-effect */

    syncThemeFromPreferences(nextPrefs.theme);
    syncFontFromPreferences(nextPrefs.font);
    bingoAudio.setVolume(nextPrefs.volume);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }
    saveState(gameState);
  }, [gameState, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    if (skipNextPrefsSave.current) {
      skipNextPrefsSave.current = false;
      return;
    }
    savePreferences(prefs);
    bingoAudio.setVolume(prefs.volume);
  }, [prefs, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    syncThemeFromPreferences(prefs.theme);
  }, [prefs.theme, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    syncFontFromPreferences(prefs.font);
  }, [prefs.font, isHydrated]);

  useEffect(() => {
    if (!audioError) return;
    const timer = window.setTimeout(() => setAudioError(null), 4000);
    return () => window.clearTimeout(timer);
  }, [audioError]);

  useEffect(() => {
    if (!audioStatus) return;
    const timer = window.setTimeout(() => setAudioStatus(null), 3500);
    return () => window.clearTimeout(timer);
  }, [audioStatus]);

  const stopAutoPlay = useCallback(() => {
    autoPlayRef.current = false;
    setAutoPlay(false);
    setAutoSecondsLeft(null);
  }, []);

  const drawNumber = useCallback(async () => {
    void bingoAudio.unlock();
    const result = drawNext(gameStateRef.current);
    if (!result) return false;

    gameStateRef.current = result.state;
    setGameState(result.state);
    setLastDrawnNumber(result.drawnNumber);
    lastDrawnNumberRef.current = result.drawnNumber;
    await playNumberAudio(result.drawnNumber);
    return true;
  }, [playNumberAudio]);

  const undoDraw = useCallback(() => {
    const result = undoLast(gameStateRef.current);
    if (!result) return;

    stopAutoPlay();
    bingoAudio.stop();
    gameStateRef.current = result.state;
    setGameState(result.state);
    const nextLast =
      result.state.drawnNumbers.length > 0
        ? result.state.drawnNumbers[result.state.drawnNumbers.length - 1]
        : null;
    setLastDrawnNumber(nextLast);
    lastDrawnNumberRef.current = nextLast;
  }, [stopAutoPlay]);

  const resetGame = useCallback(() => {
    const previous = gameStateRef.current;
    saveCurrentAsPrevious(previous);
    setCanLoadPrevious(previous.drawnNumbers.length > 0 || hasPreviousGame());
    const initial = createInitialState();
    gameStateRef.current = initial;
    setGameState(initial);
    setLastDrawnNumber(null);
    lastDrawnNumberRef.current = null;
    setConfirmAction(null);
    setBingoCallOpen(false);
    stopAutoPlay();
    bingoAudio.stop();
  }, [stopAutoPlay]);

  const loadPreviousGame = useCallback(() => {
    const previousState = loadPreviousState();
    if (previousState.drawnNumbers.length === 0) {
      setAudioError("Nenhum jogo anterior encontrado.");
      setConfirmAction(null);
      return;
    }
    gameStateRef.current = previousState;
    setGameState(previousState);
    const nextLast =
      previousState.drawnNumbers[previousState.drawnNumbers.length - 1] ?? null;
    setLastDrawnNumber(nextLast);
    lastDrawnNumberRef.current = nextLast;
    setConfirmAction(null);
    stopAutoPlay();
  }, [stopAutoPlay]);

  const toggleSound = useCallback(() => {
    void bingoAudio.unlock();
    setPrefs((prev) => {
      const soundEnabled = !prev.soundEnabled;
      if (!soundEnabled) {
        bingoAudio.stop();
      }
      return { ...prev, soundEnabled };
    });
  }, []);

  const setVolume = useCallback((volume: number) => {
    void bingoAudio.unlock();
    setPrefs((prev) => ({ ...prev, volume }));
  }, []);

  const setAutoIntervalSeconds = useCallback((seconds: number) => {
    setPrefs((prev) => ({
      ...prev,
      autoIntervalSeconds: clampAutoIntervalSeconds(seconds),
    }));
  }, []);

  const toggleTtsFallback = useCallback(() => {
    setPrefs((prev) => ({ ...prev, ttsFallback: !prev.ttsFallback }));
  }, []);

  const setTheme = useCallback((theme: BingoThemeId) => {
    applyTheme(theme);
    setPrefs((prev) => {
      if (prev.theme === theme) return prev;
      return { ...prev, theme };
    });
  }, []);

  const setFont = useCallback((font: BingoFontId) => {
    applyFont(font);
    setPrefs((prev) => {
      if (prev.font === font) return prev;
      return { ...prev, font };
    });
  }, []);

  const replayAudio = useCallback(() => {
    const number = lastDrawnNumberRef.current;
    if (number === null) return;
    void bingoAudio.unlock();
    void playNumberAudio(number);
  }, [playNumberAudio]);

  const startAutoPlay = useCallback(() => {
    if (gameStateRef.current.remainingNumbers.length === 0) return;
    if (bingoCallOpenRef.current) return;
    void bingoAudio.unlock();
    autoPlayRef.current = true;
    setAutoPlay(true);
  }, []);

  const callBingo = useCallback(() => {
    stopAutoPlay();
    setBingoCallOpen(true);
    void bingoAudio.unlock();
    void playBingoAudio();
  }, [playBingoAudio, stopAutoPlay]);

  const continueAfterBingo = useCallback(() => {
    setBingoCallOpen(false);
  }, []);

  const finishAfterBingo = useCallback(() => {
    resetGame();
  }, [resetGame]);

  const releaseWakeLock = useCallback(() => {
    const sentinel = wakeLockRef.current;
    wakeLockRef.current = null;
    if (sentinel) {
      void sentinel.release().catch(() => {
        // ignore
      });
    }
  }, []);

  const requestWakeLock = useCallback(async () => {
    if (typeof navigator === "undefined" || !("wakeLock" in navigator)) return;
    try {
      wakeLockRef.current = await navigator.wakeLock.request("screen");
    } catch {
      // Wake Lock pode falhar sem gesto, em aba oculta ou por política do browser.
    }
  }, []);

  const enterPresentation = useCallback(() => {
    setPresentationMode(true);
    void requestWakeLock();
    const root = document.documentElement;
    if (root.requestFullscreen && !document.fullscreenElement) {
      void root.requestFullscreen().catch(() => {
        // Fullscreen pode falhar sem gesto do usuário ou por política do browser.
      });
    }
  }, [requestWakeLock]);

  const exitPresentation = useCallback(() => {
    stopAutoPlay();
    setBingoCallOpen(false);
    setPresentationMode(false);
    releaseWakeLock();
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {
        // ignore
      });
    }
  }, [releaseWakeLock, stopAutoPlay]);

  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        stopAutoPlay();
        setBingoCallOpen(false);
        setPresentationMode(false);
        releaseWakeLock();
      }
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, [releaseWakeLock, stopAutoPlay]);

  useEffect(() => {
    if (!presentationMode) return;

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void requestWakeLock();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [presentationMode, requestWakeLock]);

  useEffect(() => {
    return () => {
      releaseWakeLock();
    };
  }, [releaseWakeLock]);

  useEffect(() => {
    if (!autoPlay) return;

    let cancelled = false;
    autoPlayRef.current = true;

    const waitWhileActive = async (ms: number) => {
      const started = Date.now();
      while (!cancelled && autoPlayRef.current) {
        const remaining = ms - (Date.now() - started);
        if (remaining <= 0) return true;
        setAutoSecondsLeft(Math.max(1, Math.ceil(remaining / 1000)));
        await new Promise((resolve) => {
          window.setTimeout(resolve, Math.min(200, remaining));
        });
      }
      return false;
    };

    const run = async () => {
      while (!cancelled && autoPlayRef.current) {
        if (gameStateRef.current.remainingNumbers.length === 0) break;

        setAutoSecondsLeft(null);
        const drew = await drawNumber();
        if (!drew || cancelled || !autoPlayRef.current) break;

        if (prefsRef.current.soundEnabled) {
          await waitForNextTick();
          await bingoAudio.waitUntilIdle();
        }

        if (cancelled || !autoPlayRef.current) break;
        if (gameStateRef.current.remainingNumbers.length === 0) break;

        const intervalMs =
          clampAutoIntervalSeconds(prefsRef.current.autoIntervalSeconds) * 1000;
        const completed = await waitWhileActive(intervalMs);
        if (!completed) break;
      }

      if (!cancelled) {
        autoPlayRef.current = false;
        setAutoPlay(false);
        setAutoSecondsLeft(null);
      }
    };

    void run();

    return () => {
      cancelled = true;
      autoPlayRef.current = false;
    };
  }, [autoPlay, drawNumber]);

  const requestReset = useCallback(() => setConfirmAction("reset"), []);
  const requestLoadPrevious = useCallback(() => {
    if (!hasPreviousGame()) {
      setAudioError("Nenhum jogo anterior encontrado.");
      setCanLoadPrevious(false);
      return;
    }
    setConfirmAction("loadPrevious");
  }, []);
  const cancelConfirm = useCallback(() => setConfirmAction(null), []);

  const confirmCurrentAction = useCallback(() => {
    if (confirmAction === "reset") resetGame();
    if (confirmAction === "loadPrevious") loadPreviousGame();
  }, [confirmAction, loadPreviousGame, resetGame]);

  useEffect(() => {
    if (!isHydrated) return;

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || target?.isContentEditable) {
        return;
      }
      if (confirmAction || bingoCallOpen) return;

      if (event.key === "Escape" && presentationMode) {
        event.preventDefault();
        exitPresentation();
        return;
      }

      if (isInsideDialog(event.target) && !presentationMode) {
        return;
      }

      if (event.code === "Space" || event.key === "Enter") {
        if (isActivatableKeyboardTarget(event.target)) {
          return;
        }
        event.preventDefault();
        if (autoPlay) {
          stopAutoPlay();
          return;
        }
        void drawNumber();
      } else if (event.key.toLowerCase() === "r") {
        event.preventDefault();
        replayAudio();
      } else if (event.key.toLowerCase() === "z" && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        undoDraw();
      } else if (event.key.toLowerCase() === "p" && !presentationMode) {
        event.preventDefault();
        enterPresentation();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    autoPlay,
    bingoCallOpen,
    confirmAction,
    drawNumber,
    enterPresentation,
    exitPresentation,
    isHydrated,
    presentationMode,
    replayAudio,
    stopAutoPlay,
    undoDraw,
  ]);

  const drawnSet = useMemo(
    () => new Set(gameState.drawnNumbers),
    [gameState.drawnNumbers],
  );
  const stats = useMemo(
    () => computeStats(gameState.drawnNumbers),
    [gameState.drawnNumbers],
  );
  const isGameOver = gameState.remainingNumbers.length === 0;
  const canUndo = gameState.drawnNumbers.length > 0;

  return {
    gameState,
    prefs,
    lastDrawnNumber,
    isHydrated,
    canLoadPrevious,
    canUndo,
    confirmAction,
    audioError,
    audioStatus,
    listMode,
    presentationMode,
    autoPlay,
    autoSecondsLeft,
    bingoCallOpen,
    drawnSet,
    stats,
    isGameOver,
    setListMode,
    dismissAudioError: () => setAudioError(null),
    dismissAudioStatus: () => setAudioStatus(null),
    drawNumber,
    undoDraw,
    replayAudio,
    toggleSound,
    setVolume,
    setAutoIntervalSeconds,
    toggleTtsFallback,
    setTheme,
    setFont,
    enterPresentation,
    exitPresentation,
    startAutoPlay,
    stopAutoPlay,
    callBingo,
    continueAfterBingo,
    finishAfterBingo,
    requestReset,
    requestLoadPrevious,
    cancelConfirm,
    confirmCurrentAction,
  };
}

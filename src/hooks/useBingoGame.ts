"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { bingoAudio } from "@/lib/audio";
import {
  computeStats,
  createInitialState,
  drawNext,
  undoLast,
} from "@/lib/bingo";
import {
  BingoPreferences,
  createDefaultPreferences,
  loadPreferences,
  savePreferences,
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
import { applyTheme, BingoThemeId } from "@/lib/themes";

export type ConfirmAction = "reset" | "loadPrevious" | null;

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
  const skipNextSave = useRef(true);
  const skipNextPrefsSave = useRef(true);
  const gameStateRef = useRef(gameState);
  const prefsRef = useRef(prefs);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    prefsRef.current = prefs;
  }, [prefs]);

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
    if (!audioError) return;
    const timer = window.setTimeout(() => setAudioError(null), 4000);
    return () => window.clearTimeout(timer);
  }, [audioError]);

  useEffect(() => {
    if (!audioStatus) return;
    const timer = window.setTimeout(() => setAudioStatus(null), 3500);
    return () => window.clearTimeout(timer);
  }, [audioStatus]);

  const drawNumber = useCallback(() => {
    void bingoAudio.unlock();
    const result = drawNext(gameStateRef.current);
    if (!result) return;

    setGameState(result.state);
    setLastDrawnNumber(result.drawnNumber);
    void playNumberAudio(result.drawnNumber);
  }, [playNumberAudio]);

  const undoDraw = useCallback(() => {
    const result = undoLast(gameStateRef.current);
    if (!result) return;

    bingoAudio.stop();
    setGameState(result.state);
    setLastDrawnNumber(
      result.state.drawnNumbers.length > 0
        ? result.state.drawnNumbers[result.state.drawnNumbers.length - 1]
        : null,
    );
  }, []);

  const resetGame = useCallback(() => {
    const previous = gameStateRef.current;
    saveCurrentAsPrevious(previous);
    setCanLoadPrevious(previous.drawnNumbers.length > 0 || hasPreviousGame());
    setGameState(createInitialState());
    setLastDrawnNumber(null);
    setConfirmAction(null);
    bingoAudio.stop();
  }, []);

  const loadPreviousGame = useCallback(() => {
    const previousState = loadPreviousState();
    if (previousState.drawnNumbers.length === 0) {
      setAudioError("Nenhum jogo anterior encontrado.");
      setConfirmAction(null);
      return;
    }
    setGameState(previousState);
    setLastDrawnNumber(
      previousState.drawnNumbers[previousState.drawnNumbers.length - 1] ?? null,
    );
    setConfirmAction(null);
  }, []);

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

  const replayAudio = useCallback(() => {
    if (lastDrawnNumber === null) return;
    void bingoAudio.unlock();
    void playNumberAudio(lastDrawnNumber);
  }, [lastDrawnNumber, playNumberAudio]);

  const enterPresentation = useCallback(() => {
    setPresentationMode(true);
    const root = document.documentElement;
    if (root.requestFullscreen && !document.fullscreenElement) {
      void root.requestFullscreen().catch(() => {
        // Fullscreen pode falhar sem gesto do usuário ou por política do browser.
      });
    }
  }, []);

  const exitPresentation = useCallback(() => {
    setPresentationMode(false);
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {
        // ignore
      });
    }
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setPresentationMode(false);
      }
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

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
      if (confirmAction) return;

      if (event.key === "Escape" && presentationMode) {
        event.preventDefault();
        exitPresentation();
        return;
      }

      if (event.code === "Space" || event.key === "Enter") {
        event.preventDefault();
        drawNumber();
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
    confirmAction,
    drawNumber,
    enterPresentation,
    exitPresentation,
    isHydrated,
    presentationMode,
    replayAudio,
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
    toggleTtsFallback,
    setTheme,
    enterPresentation,
    exitPresentation,
    requestReset,
    requestLoadPrevious,
    cancelConfirm,
    confirmCurrentAction,
  };
}

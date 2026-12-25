"use client";

import { AppShellSkeleton } from "@/components/AppShellSkeleton";
import { AudioToast } from "@/components/AudioToast";
import { BingoBoard } from "@/components/BingoBoard";
import { ConfirmModal } from "@/components/ConfirmModal";
import { Controls } from "@/components/Controls";
import { DrawnList } from "@/components/DrawnList";
import { GameEndBanner } from "@/components/GameEndBanner";
import { LastNumber } from "@/components/LastNumber";
import { PresentationMode } from "@/components/PresentationMode";
import { Stats } from "@/components/Stats";
import { SettingsMenu } from "@/components/SettingsMenu";
import { useBingoGame } from "@/hooks/useBingoGame";
import { columnFor } from "@/lib/bingo";

export default function Home() {
  const {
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
    dismissAudioError,
    dismissAudioStatus,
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
  } = useBingoGame();

  if (!isHydrated) {
    return <AppShellSkeleton />;
  }

  const drawDisabledReason = isGameOver
    ? "Não há mais números para sortear. Use Resetar para começar de novo."
    : undefined;
  const overlayOpen = presentationMode || confirmAction !== null || bingoCallOpen;

  const controlProps = {
    remainingCount: gameState.remainingNumbers.length,
    soundEnabled: prefs.soundEnabled,
    volume: prefs.volume,
    ttsFallback: prefs.ttsFallback,
    canReplay: lastDrawnNumber !== null,
    canUndo,
    canLoadPrevious,
    drawDisabledReason,
    onDraw: drawNumber,
    onUndo: undoDraw,
    onReplay: replayAudio,
    onReset: requestReset,
    onLoadPrevious: requestLoadPrevious,
    onToggleSound: toggleSound,
    onVolumeChange: setVolume,
    onToggleTts: toggleTtsFallback,
  };

  return (
    <div className="bingo-shell text-[var(--ink)]">
      <a
        href="#bingo-board"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--call)] focus:px-3 focus:py-2 focus:text-[var(--call-ink)]"
        inert={overlayOpen ? true : undefined}
      >
        Ir para a grade
      </a>

      <div
        className="relative mx-auto flex min-h-screen max-w-7xl flex-col lg:flex-row lg:gap-8 lg:p-8"
        inert={overlayOpen ? true : undefined}
      >
        <aside
          id="bingo-controls"
          className="bingo-panel z-10 flex flex-col gap-5 rounded-none border-x-0 border-t-0 p-5 lg:w-[22rem] lg:shrink-0 lg:rounded-2xl lg:border"
        >
          <header className="relative text-center lg:text-left">
            <div className="absolute right-0 top-0">
              <SettingsMenu
                theme={prefs.theme}
                font={prefs.font}
                onThemeChange={setTheme}
                onFontChange={setFont}
                onEnterPresentation={enterPresentation}
              />
            </div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-[var(--ink-soft)]">
              Sorteador local
            </p>
            <h1 className="font-display text-6xl leading-none tracking-[0.12em] text-[var(--ink)]">
              Bingo
            </h1>
          </header>

          <div className="hidden lg:block">
            <LastNumber value={lastDrawnNumber} />
          </div>

          <GameEndBanner visible={isGameOver} onReset={requestReset} />

          <div className="hidden lg:block">
            <Controls {...controlProps} />
          </div>

          <div className="flex items-end justify-between gap-3 border-y border-[var(--line)] py-3 lg:hidden">
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[var(--ink-soft)]">
                Restantes
              </p>
              <p className="font-display text-3xl leading-none tracking-wide">
                {gameState.remainingNumbers.length}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={requestLoadPrevious}
                disabled={!canLoadPrevious}
                className="bingo-btn bingo-btn-ghost px-3 py-2 text-sm"
              >
                Anterior
              </button>
              <button
                type="button"
                onClick={requestReset}
                className="bingo-btn bingo-btn-danger px-3 py-2 text-sm"
              >
                Resetar
              </button>
            </div>
          </div>

          <Stats stats={stats} />

          <p className="mt-auto hidden text-xs text-[var(--ink-soft)] lg:block">
            Atalhos: Espaço/Enter sorteia na página · R repete · Z desfaz · P apresentação
          </p>
        </aside>

        <main className="flex flex-1 flex-col px-4 pb-80 pt-4 lg:px-0 lg:pb-0 lg:pt-1">
          <div id="bingo-board" className="w-full scroll-mt-4">
            <BingoBoard drawnSet={drawnSet} lastDrawnNumber={lastDrawnNumber} />
          </div>
          <DrawnList
            numbers={gameState.drawnNumbers}
            mode={listMode}
            onModeChange={setListMode}
          />
        </main>
      </div>

      <div
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line)] bg-[color-mix(in_srgb,var(--felt-deep)_92%,transparent)] p-3 backdrop-blur-md lg:hidden"
        inert={overlayOpen ? true : undefined}
      >
        <div className="mb-2 flex items-center justify-between gap-3">
          <div
            className="min-w-0"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-[var(--ink-soft)]">
              Última chamada
            </p>
            <p className="truncate font-display text-3xl leading-none tracking-wide text-[var(--call)]">
              {lastDrawnNumber !== null
                ? `${columnFor(lastDrawnNumber)} ${lastDrawnNumber}`
                : "—"}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={prefs.soundEnabled}
            onClick={toggleSound}
            className="bingo-btn bingo-btn-secondary px-3 py-2 text-sm"
          >
            Som {prefs.soundEnabled ? "ligado" : "mudo"}
          </button>
        </div>
        <Controls compact {...controlProps} />
      </div>

      <PresentationMode
        open={presentationMode}
        lastDrawnNumber={lastDrawnNumber}
        drawnNumbers={gameState.drawnNumbers}
        drawnSet={drawnSet}
        remainingCount={gameState.remainingNumbers.length}
        drawnCount={gameState.drawnNumbers.length}
        soundEnabled={prefs.soundEnabled}
        canUndo={canUndo}
        canReplay={lastDrawnNumber !== null}
        isGameOver={isGameOver}
        autoPlay={autoPlay}
        autoSecondsLeft={autoSecondsLeft}
        autoIntervalSeconds={prefs.autoIntervalSeconds}
        suspendFocusTrap={bingoCallOpen}
        onDraw={() => {
          void drawNumber();
        }}
        onUndo={undoDraw}
        onReplay={replayAudio}
        onToggleSound={toggleSound}
        onExit={exitPresentation}
        onStartAuto={startAutoPlay}
        onStopAuto={stopAutoPlay}
        onBingo={callBingo}
        onAutoIntervalChange={setAutoIntervalSeconds}
      />

      <ConfirmModal
        open={bingoCallOpen}
        title="Bingo!"
        description="A partida foi pausada. Você pode finalizar o jogo ou continuar de onde parou."
        confirmLabel="Finalizar partida"
        cancelLabel="Continuar"
        danger
        elevated
        onConfirm={finishAfterBingo}
        onCancel={continueAfterBingo}
      />

      <ConfirmModal
        open={confirmAction === "reset"}
        title="Resetar jogo?"
        description="O jogo atual será salvo como anterior e a grade voltará ao início. Preferências de som e volume são mantidas."
        confirmLabel="Resetar"
        danger
        onConfirm={confirmCurrentAction}
        onCancel={cancelConfirm}
      />

      <ConfirmModal
        open={confirmAction === "loadPrevious"}
        title="Carregar jogo anterior?"
        description="O estado atual será substituído pelo último jogo salvo antes de um reset."
        confirmLabel="Carregar"
        onConfirm={confirmCurrentAction}
        onCancel={cancelConfirm}
      />

      <AudioToast message={audioError} onDismiss={dismissAudioError} />
      <AudioToast
        message={audioError ? null : audioStatus}
        tone="info"
        onDismiss={dismissAudioStatus}
      />
    </div>
  );
}

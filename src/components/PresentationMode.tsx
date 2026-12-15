"use client";

import { columnFor } from "@/lib/bingo";

type PresentationModeProps = {
  open: boolean;
  lastDrawnNumber: number | null;
  remainingCount: number;
  drawnCount: number;
  soundEnabled: boolean;
  canUndo: boolean;
  canReplay: boolean;
  isGameOver: boolean;
  onDraw: () => void;
  onUndo: () => void;
  onReplay: () => void;
  onToggleSound: () => void;
  onExit: () => void;
};

export function PresentationMode({
  open,
  lastDrawnNumber,
  remainingCount,
  drawnCount,
  soundEnabled,
  canUndo,
  canReplay,
  isGameOver,
  onDraw,
  onUndo,
  onReplay,
  onToggleSound,
  onExit,
}: PresentationModeProps) {
  if (!open) return null;

  const letter = lastDrawnNumber !== null ? columnFor(lastDrawnNumber) : null;

  return (
    <div
      className="presentation-shell fixed inset-0 z-[60] flex flex-col text-[var(--ink)]"
      role="dialog"
      aria-modal="true"
      aria-label="Modo apresentação"
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-[var(--ink-soft)]">
            Modo apresentação
          </p>
          <p className="truncate text-sm text-[var(--ink-soft)]">
            Sorteados {drawnCount} · Restantes {remainingCount}
            {isGameOver ? " · Fim de jogo" : ""}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            role="switch"
            aria-checked={soundEnabled}
            onClick={onToggleSound}
            className="bingo-btn bingo-btn-secondary px-3 py-2 text-sm"
          >
            Som {soundEnabled ? "ligado" : "mudo"}
          </button>
          <button
            type="button"
            onClick={onExit}
            className="bingo-btn bingo-btn-ghost px-3 py-2 text-sm"
          >
            Sair
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-5 px-3 pb-5 sm:gap-6">
        <div
          className="flex flex-col items-center"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          <div className="bingo-call-ball presentation-ball">
            {lastDrawnNumber === null ? (
              <span className="font-display text-[clamp(4rem,18vmin,12rem)] text-[var(--call-ink)]/55">
                —
              </span>
            ) : (
              <div className="text-center leading-none">
                <div className="font-display text-[clamp(1.75rem,6vmin,4.5rem)] tracking-[0.2em] text-[var(--call-ink)]/75">
                  {letter}
                </div>
                <div className="font-display text-[clamp(5rem,28vmin,16rem)] leading-none tracking-wide">
                  {lastDrawnNumber}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="grid w-full max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
          <button
            type="button"
            onClick={onDraw}
            disabled={isGameOver}
            className="bingo-btn bingo-btn-primary col-span-2 px-4 py-4 text-xl sm:col-span-2 sm:py-5 sm:text-2xl"
          >
            Sortear
          </button>
          <button
            type="button"
            onClick={onReplay}
            disabled={!canReplay || !soundEnabled}
            className="bingo-btn bingo-btn-secondary px-4 py-4 text-base sm:text-lg"
          >
            Repetir
          </button>
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className="bingo-btn bingo-btn-secondary px-4 py-4 text-base sm:text-lg"
          >
            Desfazer
          </button>
        </div>

        <p className="text-center text-xs text-[var(--ink-soft)] sm:text-sm">
          Espaço sorteia · R repete · Z desfaz · Esc sai
        </p>
      </div>
    </div>
  );
}

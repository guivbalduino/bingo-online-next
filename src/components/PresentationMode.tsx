"use client";

import { useEffect, useRef } from "react";
import {
  BINGO_COLUMNS,
  MAX_AUTO_INTERVAL_SECONDS,
  MIN_AUTO_INTERVAL_SECONDS,
} from "@/lib/config";
import { columnFor, numbersInColumn } from "@/lib/bingo";
import { trapTabKey } from "@/lib/keyboard";

type PresentationModeProps = {
  open: boolean;
  lastDrawnNumber: number | null;
  drawnNumbers: number[];
  drawnSet: Set<number>;
  remainingCount: number;
  drawnCount: number;
  soundEnabled: boolean;
  canUndo: boolean;
  canReplay: boolean;
  isGameOver: boolean;
  autoPlay: boolean;
  autoSecondsLeft: number | null;
  autoIntervalSeconds: number;
  suspendFocusTrap?: boolean;
  onDraw: () => void;
  onUndo: () => void;
  onReplay: () => void;
  onToggleSound: () => void;
  onExit: () => void;
  onStartAuto: () => void;
  onStopAuto: () => void;
  onBingo: () => void;
  onAutoIntervalChange: (seconds: number) => void;
};

const RECENT_COUNT = 3;

function PresentationCard({
  drawnSet,
  lastDrawnNumber,
}: {
  drawnSet: Set<number>;
  lastDrawnNumber: number | null;
}) {
  const columns = Object.keys(BINGO_COLUMNS);
  const rowCount = numbersInColumn(columns[0] ?? "B").length;

  return (
    <section
      className="bingo-panel flex h-full w-full flex-col rounded-2xl p-2.5 sm:p-3"
      aria-label="Cartela de números do bingo"
    >
      <p className="mb-2 shrink-0 text-center text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-[var(--ink-soft)]">
        Cartela
      </p>
      <div className="presentation-card">
        {columns.map((label) => (
          <div
            key={label}
            className="presentation-card-head font-display rounded-lg border border-[var(--line)] bg-[color-mix(in_srgb,var(--call)_14%,transparent)] text-[clamp(0.85rem,2.2vmin,1.25rem)] text-[var(--call)]"
            aria-hidden="true"
          >
            {label}
          </div>
        ))}
        {Array.from({ length: rowCount }, (_, row) =>
          columns.map((label) => {
            const number = numbersInColumn(label)[row];
            const isDrawn = drawnSet.has(number);
            const isLast = number === lastDrawnNumber;

            return (
              <div
                key={number}
                aria-label={`${label} ${number}${isDrawn ? ", sorteado" : ""}${isLast ? ", último" : ""}`}
                className={`
                  bingo-ball presentation-card-cell
                  ${isDrawn ? "bingo-ball-drawn" : ""}
                  ${isLast ? "bingo-ball-last" : ""}
                `}
              >
                {number}
              </div>
            );
          }),
        )}
      </div>
    </section>
  );
}

function RecentCalls({ drawnNumbers }: { drawnNumbers: number[] }) {
  const previous = drawnNumbers.slice(0, -1).slice(-RECENT_COUNT).reverse();
  const slots = Array.from(
    { length: RECENT_COUNT },
    (_, index) => previous[index] ?? null,
  );

  return (
    <div className="w-full max-w-xl shrink-0" aria-label="Três últimos números">
      <p className="mb-2 text-center text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-[var(--ink-soft)]">
        Últimos
      </p>
      <div className="flex items-center justify-center gap-3 sm:gap-4">
        {slots.map((number, index) => {
          const letter = number !== null ? columnFor(number) : null;

          return (
            <div
              key={`recent-${index}`}
              className="bingo-call-ball presentation-recent-ball"
            >
              {number === null ? (
                <span className="font-display text-2xl text-[var(--call-ink)]/45">
                  —
                </span>
              ) : (
                <div className="text-center leading-none">
                  <div className="font-display text-[0.78rem] tracking-[0.16em] text-[var(--call-ink)]/80">
                    {letter}
                  </div>
                  <div className="font-display text-[clamp(1.2rem,3.6vmin,1.95rem)] leading-none">
                    {number}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PresentationMode({
  open,
  lastDrawnNumber,
  drawnNumbers,
  drawnSet,
  remainingCount,
  drawnCount,
  soundEnabled,
  canUndo,
  canReplay,
  isGameOver,
  autoPlay,
  autoSecondsLeft,
  autoIntervalSeconds,
  suspendFocusTrap = false,
  onDraw,
  onUndo,
  onReplay,
  onToggleSound,
  onExit,
  onStartAuto,
  onStopAuto,
  onBingo,
  onAutoIntervalChange,
}: PresentationModeProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const firstButton = rootRef.current?.querySelector<HTMLElement>("button");
    firstButton?.focus();
    return () => {
      previouslyFocused?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    if (!open || suspendFocusTrap) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (!rootRef.current) return;
      trapTabKey(event, rootRef.current, document.activeElement);
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, suspendFocusTrap]);

  if (!open) return null;

  const letter = lastDrawnNumber !== null ? columnFor(lastDrawnNumber) : null;
  const statusText = autoPlay
    ? autoSecondsLeft !== null
      ? `Automático · próximo em ${autoSecondsLeft}s`
      : "Automático · anunciando"
    : isGameOver
      ? "Fim de jogo"
      : null;

  return (
    <div
      ref={rootRef}
      className="presentation-shell fixed inset-0 z-[60] flex flex-col overflow-hidden text-[var(--ink)]"
      role="dialog"
      aria-modal="true"
      aria-label="Modo apresentação"
    >
      <div className="flex items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <div className="min-w-0">
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-[var(--ink-soft)]">
            Modo apresentação
          </p>
          <p className="truncate text-sm text-[var(--ink-soft)]">
            Sorteados {drawnCount} · Restantes {remainingCount}
            {statusText ? ` · ${statusText}` : ""}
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

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 pb-4 lg:flex-row lg:items-stretch lg:gap-6 lg:overflow-hidden lg:px-6">
        <div className="flex min-h-0 flex-1 flex-col items-center gap-2 sm:gap-3">
          <div
            className="presentation-ball-wrap"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            <div className="bingo-call-ball presentation-ball">
              {lastDrawnNumber === null ? (
                <span className="presentation-call-empty font-display text-[var(--call-ink)]/55">
                  —
                </span>
              ) : (
                <div className="text-center leading-none">
                  <div className="presentation-call-letter font-display tracking-[0.2em] text-[var(--call-ink)]/75">
                    {letter}
                  </div>
                  <div className="presentation-call-number font-display leading-none tracking-wide">
                    {lastDrawnNumber}
                  </div>
                </div>
              )}
            </div>
          </div>

          <RecentCalls drawnNumbers={drawnNumbers} />

          {autoPlay ? (
            <div className="grid w-full max-w-3xl shrink-0 grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onStopAuto}
                className="bingo-btn bingo-btn-secondary px-5 py-5 text-2xl sm:py-6 sm:text-3xl"
              >
                Interromper
              </button>
              <button
                type="button"
                onClick={onBingo}
                className="bingo-btn bingo-btn-primary px-5 py-5 text-2xl sm:py-6 sm:text-3xl"
              >
                Bingo
              </button>
            </div>
          ) : (
            <div className="flex w-full max-w-3xl shrink-0 flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={onDraw}
                  disabled={isGameOver}
                  className="bingo-btn bingo-btn-primary px-5 py-5 text-2xl sm:py-6 sm:text-3xl"
                >
                  Sortear
                </button>
                <button
                  type="button"
                  onClick={onStartAuto}
                  disabled={isGameOver}
                  className="bingo-btn bingo-btn-secondary px-5 py-5 text-2xl sm:py-6 sm:text-3xl"
                >
                  Automático
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <button
                  type="button"
                  onClick={onReplay}
                  disabled={!canReplay || !soundEnabled}
                  className="bingo-btn bingo-btn-secondary px-4 py-3.5 text-lg sm:text-xl"
                >
                  Repetir
                </button>
                <button
                  type="button"
                  onClick={onUndo}
                  disabled={!canUndo}
                  className="bingo-btn bingo-btn-secondary px-4 py-3.5 text-lg sm:text-xl"
                >
                  Desfazer
                </button>
                <button
                  type="button"
                  onClick={onBingo}
                  className="bingo-btn bingo-btn-primary col-span-2 px-4 py-3.5 text-lg sm:col-span-2 sm:text-xl"
                >
                  Bingo
                </button>
              </div>
              <label className="flex items-center justify-center gap-3 text-sm text-[var(--ink-soft)]">
                <span>Intervalo</span>
                <input
                  type="number"
                  min={MIN_AUTO_INTERVAL_SECONDS}
                  max={MAX_AUTO_INTERVAL_SECONDS}
                  step={1}
                  value={autoIntervalSeconds}
                  onChange={(event) =>
                    onAutoIntervalChange(Number(event.target.value))
                  }
                  className="w-16 rounded-lg border border-[var(--line)] bg-transparent px-2 py-1.5 text-center text-[var(--ink)] tabular-nums"
                  aria-label="Intervalo em segundos entre números no modo automático"
                />
                <span>segundos</span>
              </label>
            </div>
          )}

          <p className="hidden shrink-0 text-center text-xs text-[var(--ink-soft)] sm:block sm:text-sm">
            {autoPlay
              ? "Espaço interrompe · Esc sai"
              : "Espaço sorteia · R repete · Z desfaz · Esc sai"}
          </p>
        </div>

        <aside className="mx-auto w-full max-w-sm shrink-0 lg:mx-0 lg:flex lg:h-full lg:min-h-0 lg:w-[min(18.5rem,26vw)] lg:items-stretch">
          <PresentationCard
            drawnSet={drawnSet}
            lastDrawnNumber={lastDrawnNumber}
          />
        </aside>
      </div>
    </div>
  );
}

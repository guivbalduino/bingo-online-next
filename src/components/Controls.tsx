type ControlsProps = {
  remainingCount: number;
  soundEnabled: boolean;
  volume: number;
  ttsFallback: boolean;
  canReplay: boolean;
  canUndo: boolean;
  canLoadPrevious: boolean;
  drawDisabledReason?: string;
  onDraw: () => void;
  onUndo: () => void;
  onReplay: () => void;
  onReset: () => void;
  onLoadPrevious: () => void;
  onToggleSound: () => void;
  onVolumeChange: (volume: number) => void;
  onToggleTts: () => void;
  compact?: boolean;
};

export function Controls({
  remainingCount,
  soundEnabled,
  volume,
  ttsFallback,
  canReplay,
  canUndo,
  canLoadPrevious,
  drawDisabledReason,
  onDraw,
  onUndo,
  onReplay,
  onReset,
  onLoadPrevious,
  onToggleSound,
  onVolumeChange,
  onToggleTts,
  compact = false,
}: ControlsProps) {
  const drawDisabled = remainingCount === 0;
  const volumePercent = Math.round(volume * 100);
  const drawDisabledReasonId = compact
    ? "draw-disabled-reason-compact"
    : "draw-disabled-reason";

  return (
    <div className={`flex flex-col ${compact ? "gap-2.5" : "gap-4"}`}>
      {!compact && (
        <div className="space-y-3 border-y border-[var(--line)] py-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[var(--ink-soft)]">
                Restantes
              </p>
              <p className="font-display text-3xl leading-none tracking-wide">{remainingCount}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={soundEnabled}
              onClick={onToggleSound}
              className={`bingo-btn bingo-btn-secondary px-3 py-2 text-sm ${
                soundEnabled
                  ? "border-[color-mix(in_srgb,var(--call)_45%,transparent)] text-[var(--call)]"
                  : ""
              }`}
            >
              Som {soundEnabled ? "ligado" : "mudo"}
            </button>
          </div>

          <label className={`block ${soundEnabled ? "" : "opacity-45"}`}>
            <div className="mb-1.5 flex items-center justify-between text-sm text-[var(--ink-soft)]">
              <span>Volume</span>
              <span className="tabular-nums">{volumePercent}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={volumePercent}
              disabled={!soundEnabled}
              onChange={(event) => onVolumeChange(Number(event.target.value) / 100)}
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[var(--line)] accent-[var(--call)] disabled:cursor-not-allowed"
              aria-label="Volume do áudio"
            />
          </label>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--ink-soft)]">
            <input
              type="checkbox"
              className="size-4 accent-[var(--call)]"
              checked={ttsFallback}
              onChange={onToggleTts}
            />
            Fallback por voz do sistema
          </label>
        </div>
      )}

      <div className={`grid gap-2 ${compact ? "grid-cols-[1.4fr_1fr]" : "grid-cols-1"}`}>
        <button
          type="button"
          onClick={onDraw}
          disabled={drawDisabled}
          aria-disabled={drawDisabled}
          aria-describedby={drawDisabled && drawDisabledReason ? drawDisabledReasonId : undefined}
          className="bingo-btn bingo-btn-primary px-4 py-3.5 text-lg tracking-wide"
        >
          Sortear
        </button>
        {compact && (
          <button
            type="button"
            onClick={onReplay}
            disabled={!canReplay || !soundEnabled}
            className="bingo-btn bingo-btn-secondary px-4 py-3.5 text-base"
          >
            Repetir
          </button>
        )}
      </div>

      {!compact && (
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onReplay}
            disabled={!canReplay || !soundEnabled}
            className="bingo-btn bingo-btn-secondary px-4 py-3 text-base"
          >
            Repetir áudio
          </button>
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className="bingo-btn bingo-btn-secondary px-4 py-3 text-base"
          >
            Desfazer
          </button>
        </div>
      )}

      {drawDisabled && drawDisabledReason && (
        <p id={drawDisabledReasonId} className="text-sm text-[var(--ink-soft)]">
          {drawDisabledReason}
        </p>
      )}

      {!compact && (
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button type="button" onClick={onReset} className="bingo-btn bingo-btn-danger px-3 py-2.5 text-sm">
            Resetar
          </button>
          <button
            type="button"
            onClick={onLoadPrevious}
            disabled={!canLoadPrevious}
            title={canLoadPrevious ? undefined : "Nenhum jogo anterior salvo"}
            className="bingo-btn bingo-btn-ghost px-3 py-2.5 text-sm"
          >
            Jogo anterior
          </button>
        </div>
      )}

      {compact && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              className="bingo-btn bingo-btn-ghost px-3 py-2 text-sm"
            >
              Desfazer
            </button>
            <p className="flex items-center justify-center text-center text-xs text-[var(--ink-soft)]">
              Restantes {remainingCount}
            </p>
          </div>

          <label className={`block ${soundEnabled ? "" : "opacity-45"}`}>
            <div className="mb-1 flex items-center justify-between text-xs text-[var(--ink-soft)]">
              <span>Volume</span>
              <span className="tabular-nums">{volumePercent}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={volumePercent}
              disabled={!soundEnabled}
              onChange={(event) => onVolumeChange(Number(event.target.value) / 100)}
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[var(--line)] accent-[var(--call)] disabled:cursor-not-allowed"
              aria-label="Volume do áudio"
            />
          </label>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--ink-soft)]">
            <input
              type="checkbox"
              className="size-4 accent-[var(--call)]"
              checked={ttsFallback}
              onChange={onToggleTts}
            />
            Fallback por voz do sistema
          </label>
        </>
      )}
    </div>
  );
}

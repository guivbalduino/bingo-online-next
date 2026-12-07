import { columnFor } from "@/lib/bingo";

type LastNumberProps = {
  value: number | null;
};

export function LastNumber({ value }: LastNumberProps) {
  const letter = value !== null ? columnFor(value) : null;

  return (
    <div
      className="flex flex-col items-center gap-3 py-2"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[var(--ink-soft)]">
        Última chamada
      </p>
      <div className="bingo-call-ball">
        {value === null ? (
          <span className="font-display text-5xl text-[var(--call-ink)]/55">—</span>
        ) : (
          <div className="text-center leading-none">
            <div className="font-display text-[1.55rem] tracking-[0.18em] text-[var(--call-ink)]/75">
              {letter}
            </div>
            <div className="font-display text-[4.4rem] leading-none tracking-wide">{value}</div>
          </div>
        )}
      </div>
    </div>
  );
}

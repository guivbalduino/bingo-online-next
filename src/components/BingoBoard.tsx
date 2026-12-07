import { BINGO_COLUMNS } from "@/lib/config";
import { numbersInColumn } from "@/lib/bingo";

type BingoBoardProps = {
  drawnSet: Set<number>;
  lastDrawnNumber: number | null;
};

export function BingoBoard({ drawnSet, lastDrawnNumber }: BingoBoardProps) {
  return (
    <section className="w-full max-w-5xl" aria-label="Tabela de números do bingo">
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[var(--ink-soft)]">
            Mesa
          </p>
          <h2 className="font-display text-4xl tracking-[0.08em] text-[var(--ink)]">Números</h2>
        </div>
      </div>

      <div className="bingo-panel space-y-3 rounded-2xl p-3 sm:p-4">
        {Object.keys(BINGO_COLUMNS).map((label) => (
          <div key={label} className="flex items-center gap-2 sm:gap-3">
            <div
              className="font-display flex size-[clamp(2.4rem,5.5vw,3.4rem)] shrink-0 items-center justify-center rounded-xl border border-[var(--line)] bg-[color-mix(in_srgb,var(--call)_14%,transparent)] text-[clamp(1.25rem,3vw,1.75rem)] text-[var(--call)]"
              aria-hidden="true"
            >
              {label}
            </div>
            <div className="bingo-row-numbers" role="list" aria-label={`Coluna ${label}`}>
              {numbersInColumn(label).map((number) => {
                const isDrawn = drawnSet.has(number);
                const isLast = number === lastDrawnNumber;

                return (
                  <div
                    key={number}
                    role="listitem"
                    aria-label={`${label} ${number}${isDrawn ? ", sorteado" : ""}${isLast ? ", último" : ""}`}
                    className={`
                      bingo-ball size-[clamp(2.1rem,4.8vw,2.85rem)] text-[clamp(0.8rem,2vw,1.05rem)]
                      ${isDrawn ? "bingo-ball-drawn" : ""}
                      ${isLast ? "bingo-ball-last" : ""}
                    `}
                  >
                    {number}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

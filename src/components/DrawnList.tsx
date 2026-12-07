type DrawnListProps = {
  numbers: number[];
  mode: "drawOrder" | "numeric";
  onModeChange: (mode: "drawOrder" | "numeric") => void;
};

export function DrawnList({ numbers, mode, onModeChange }: DrawnListProps) {
  if (numbers.length === 0) return null;

  const display = mode === "numeric" ? [...numbers].sort((a, b) => a - b) : numbers;

  return (
    <section className="mt-8 w-full max-w-5xl">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[var(--ink-soft)]">
            Histórico
          </p>
          <h2 className="font-display text-3xl tracking-[0.06em]">Sorteados</h2>
        </div>
        <div
          className="inline-flex rounded-xl border border-[var(--line)] p-1"
          role="group"
          aria-label="Ordenação da lista"
        >
          <button
            type="button"
            onClick={() => onModeChange("drawOrder")}
            aria-pressed={mode === "drawOrder"}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
              mode === "drawOrder"
                ? "bg-[color-mix(in_srgb,var(--call)_22%,transparent)] text-[var(--call)]"
                : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
            }`}
          >
            Ordem de sorteio
          </button>
          <button
            type="button"
            onClick={() => onModeChange("numeric")}
            aria-pressed={mode === "numeric"}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
              mode === "numeric"
                ? "bg-[color-mix(in_srgb,var(--call)_22%,transparent)] text-[var(--call)]"
                : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
            }`}
          >
            Numérica
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {display.map((number, index) => (
          <div
            key={`${mode}-${number}-${index}`}
            className="bingo-ball bingo-ball-drawn size-11 text-base"
          >
            {number}
          </div>
        ))}
      </div>
    </section>
  );
}

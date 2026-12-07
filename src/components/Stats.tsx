type StatsProps = {
  stats: Record<string, number>;
};

export function Stats({ stats }: StatsProps) {
  return (
    <section aria-label="Estatísticas por coluna" className="pt-2">
      <p className="mb-3 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[var(--ink-soft)]">
        Por coluna
      </p>
      <div className="grid grid-cols-5 gap-2">
        {Object.entries(stats).map(([label, count]) => (
          <div
            key={label}
            className="rounded-xl border border-[var(--line)] bg-[color-mix(in_srgb,#000_18%,transparent)] px-1.5 py-2 text-center"
          >
            <p className="font-display text-xl leading-none text-[var(--call)]">{label}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">{count}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

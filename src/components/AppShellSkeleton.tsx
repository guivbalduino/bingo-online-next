export function AppShellSkeleton() {
  return (
    <div className="bingo-shell" aria-busy="true" aria-live="polite">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-6 p-4 lg:flex-row lg:gap-8 lg:p-8">
        <aside className="bingo-panel w-full space-y-4 rounded-2xl p-5 lg:w-[22rem]">
          <div className="mx-auto h-10 w-40 animate-pulse rounded bg-[var(--line)]" />
          <div className="mx-auto size-40 animate-pulse rounded-full bg-[var(--line)]" />
          <div className="h-12 animate-pulse rounded-xl bg-[var(--line)]" />
          <div className="h-12 animate-pulse rounded-xl bg-[var(--line)]" />
        </aside>
        <main className="flex-1 space-y-3 pt-2">
          <div className="h-8 w-40 animate-pulse rounded bg-[var(--line)]" />
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="h-12 animate-pulse rounded-xl bg-[var(--line)]" />
          ))}
          <p className="pt-4 text-sm text-[var(--ink-soft)]">Carregando mesa…</p>
        </main>
      </div>
    </div>
  );
}

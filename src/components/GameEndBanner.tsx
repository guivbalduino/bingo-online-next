type GameEndBannerProps = {
  visible: boolean;
  onReset: () => void;
};

export function GameEndBanner({ visible, onReset }: GameEndBannerProps) {
  if (!visible) return null;

  return (
    <div
      className="rounded-2xl border border-[color-mix(in_srgb,var(--call)_40%,transparent)] bg-[color-mix(in_srgb,var(--call)_12%,transparent)] px-4 py-4 text-center"
      role="status"
      aria-live="polite"
    >
      <p className="font-display text-2xl tracking-[0.06em] text-[var(--call)]">Fim de jogo</p>
      <p className="mt-1 text-sm text-[var(--ink-soft)]">Todos os 75 números foram sorteados.</p>
      <button type="button" onClick={onReset} className="bingo-btn bingo-btn-primary mt-3 px-4 py-2 text-sm">
        Novo jogo
      </button>
    </div>
  );
}

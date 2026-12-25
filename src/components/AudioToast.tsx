type AudioToastProps = {
  message: string | null;
  tone?: "error" | "info";
  onDismiss: () => void;
};

export function AudioToast({ message, tone = "error", onDismiss }: AudioToastProps) {
  if (!message) return null;

  const styles =
    tone === "info"
      ? "border-[color-mix(in_srgb,var(--call)_40%,transparent)] bg-[color-mix(in_srgb,var(--felt-mid)_92%,transparent)] text-[var(--ink)]"
      : "border-[color-mix(in_srgb,var(--danger)_45%,transparent)] bg-[var(--toast-error-bg)] text-[var(--toast-error-ink)]";

  return (
    <div
      className={`fixed bottom-[18.5rem] left-1/2 z-40 w-[min(92vw,28rem)] -translate-x-1/2 rounded-xl border px-4 py-3 text-sm shadow-xl backdrop-blur lg:bottom-6 ${styles}`}
      role={tone === "error" ? "alert" : "status"}
    >
      <div className="flex items-start justify-between gap-3">
        <p>{message}</p>
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 rounded px-2 py-0.5 font-semibold hover:bg-[color-mix(in_srgb,#fff_8%,transparent)]"
          aria-label="Fechar aviso"
        >
          Fechar
        </button>
      </div>
    </div>
  );
}

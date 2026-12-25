import Link from "next/link";

export default function NotFound() {
  return (
    <div className="bingo-shell flex min-h-screen items-center justify-center px-4 text-[var(--ink)]">
      <div className="bingo-panel w-full max-w-md rounded-2xl p-6 text-center">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-[var(--ink-soft)]">
          Sorteador local
        </p>
        <h1 className="font-display mt-2 text-4xl tracking-[0.08em]">Página não encontrada</h1>
        <p className="mt-3 text-sm text-[var(--ink-soft)]">
          Este endereço não existe. Volte para a mesa e continue o sorteio.
        </p>
        <Link href="/" className="bingo-btn bingo-btn-primary mt-5 px-4 py-2.5 text-sm">
          Ir para o bingo
        </Link>
      </div>
    </div>
  );
}

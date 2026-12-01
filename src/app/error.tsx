'use client'

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6">
      <h1 className="font-display text-4xl font-semibold tracking-tight">
        As cotações não carregaram
      </h1>
      <p className="mt-3 max-w-[52ch] text-lg text-muted">
        O serviço de câmbio não respondeu. Tente de novo em alguns instantes.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-md bg-engrave px-5 py-2.5 font-medium text-note hover:bg-ink"
      >
        Tentar de novo
      </button>
    </div>
  );
}

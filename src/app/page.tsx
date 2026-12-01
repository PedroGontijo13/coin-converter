import Converter from '@/components/Converter';
import { AdUnit } from '@/components/AdUnit';
import { getRates } from '@/lib/rates';
import { currencyName, formatDay } from '@/lib/format';

// Rates are published once a day; an hourly refresh keeps the page close behind.
export const revalidate = 3600;

export default async function Home() {
  const snapshot = await getRates();
  const names = Object.fromEntries(
    Object.keys(snapshot?.rates ?? {}).map((code) => [code, currencyName(code)])
  );

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-16 pt-10 sm:px-6 sm:pt-16">
      <header>
        <h1 className="font-display text-[clamp(2rem,6vw,3.25rem)] font-semibold leading-[1.05] tracking-tight">
          Conversor de moedas
        </h1>
        {snapshot && (
          <p className="mt-3 text-lg text-muted">
            {Object.keys(snapshot.rates).length} moedas, com a cotação de{' '}
            {formatDay(snapshot.updatedAt, true)}.
          </p>
        )}
      </header>

      <main className="mt-8">
        {snapshot ? (
          <Converter rates={snapshot.rates} names={names} />
        ) : (
          <div className="rounded-lg border border-line bg-note p-6" role="alert">
            <h2 className="text-xl font-semibold">As cotações não carregaram</h2>
            <p className="mt-2 text-muted">
              O serviço de câmbio não respondeu. Recarregue a página em alguns minutos.
            </p>
          </div>
        )}

        <AdUnit slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_CONTENT} />
      </main>

      <footer className="mt-14 border-t border-line pt-6 text-sm leading-relaxed text-muted">
        <p className="max-w-[70ch]">
          Cotações de referência da ExchangeRate-API, atualizadas uma vez por dia, e
          histórico do Banco Central Europeu. Bancos e casas de câmbio cobram taxas e
          spread, então o valor final de uma compra pode ser diferente.
        </p>
        <p className="mt-3">
          Feito por{' '}
          <a
            href="https://github.com/PedroGontijo13/coin-converter"
            className="font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            Pedro Gontijo
          </a>
        </p>
      </footer>
    </div>
  );
}

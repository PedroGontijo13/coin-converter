'use client'
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import Guilloche from './Guilloche';
import History from './History';
import { formatAmount, formatRate, parseAmount } from '@/lib/format';

type Side = 'from' | 'to';

const POPULAR = ['BRL', 'USD', 'EUR', 'GBP', 'ARS', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY', 'CLP', 'UYU', 'PYG', 'MXN'];
const QUICK_AMOUNTS = [1, 5, 10, 25, 50, 100, 500, 1000];
const PAIRS: [string, string][] = [
    ['USD', 'BRL'], ['EUR', 'BRL'], ['GBP', 'BRL'], ['BRL', 'ARS'], ['BRL', 'USD'], ['EUR', 'USD'],
];

type Props = {
    rates: Record<string, number>;
    /** Currency names, resolved on the server so both renders use the same text. */
    names: Record<string, string>;
};

const Converter = ({ rates, names }: Props) => {
    const [from, setFrom] = useState('USD');
    const [to, setTo] = useState('BRL');
    // Only the field being typed in keeps raw text; the other one is computed.
    const [text, setText] = useState('1');
    const [side, setSide] = useState<Side>('from');
    const [turns, setTurns] = useState(0);
    const touched = useRef(false);
    const fromId = useId();
    const toId = useId();

    const options = useMemo(() => {
        const all = Object.keys(rates).map((code) => ({ code, name: names[code] ?? code }));
        return {
            popular: POPULAR.filter((code) => rates[code]).map((code) => ({ code, name: names[code] ?? code })),
            all: all.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
        };
    }, [rates, names]);

    const rate = rates[to] / rates[from];
    const value = parseAmount(text);
    const fromValue = side === 'from' ? value : value / rate;
    const toValue = side === 'from' ? value * rate : value;
    const fromText = side === 'from' ? text : formatAmount(fromValue);
    const toText = side === 'to' ? text : formatAmount(toValue);

    // A shared link such as ?de=EUR&para=BRL&valor=250 opens with that conversion.
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const de = params.get('de')?.toUpperCase();
        const para = params.get('para')?.toUpperCase();
        const valor = Number(params.get('valor'));

        // Same rule as the selects: the two sides never hold the same currency.
        let nextFrom = de && rates[de] ? de : 'USD';
        let nextTo = para && rates[para] ? para : 'BRL';
        if (nextFrom === nextTo) {
            if (de === nextFrom && para !== nextTo) nextTo = nextFrom === 'USD' ? 'BRL' : 'USD';
            else nextFrom = nextTo === 'USD' ? 'BRL' : 'USD';
        }
        setFrom(nextFrom);
        setTo(nextTo);

        if (Number.isFinite(valor) && valor > 0) {
            setSide('from');
            // Keep every decimal the link carries; round only what is already round.
            const cents = Number(valor.toFixed(2)) === valor;
            setText(cents ? formatAmount(valor) : String(valor).replace('.', ','));
        }
    }, [rates]);

    useEffect(() => {
        if (!touched.current) return;
        // Six decimals keep the link faithful when the value was typed on the other side.
        const amount = Number(fromValue.toFixed(6));
        window.history.replaceState(null, '', `?de=${from}&para=${to}&valor=${amount}`);

        const timer = setTimeout(() => {
            window.gtag?.('event', 'currency_conversion', {
                from_currency: from,
                to_currency: to,
                amount,
                converted_amount: Number(toValue.toFixed(2)),
            });
        }, 1500);
        return () => clearTimeout(timer);
    }, [from, to, fromValue, toValue]);

    const type = (which: Side, next: string) => {
        touched.current = true;
        setSide(which);
        setText(next.replace(/[^\d.,]/g, ''));
    };

    const tidy = (which: Side) => {
        if (which === side && value > 0) setText(formatAmount(value));
    };

    const pick = (which: Side, code: string) => {
        touched.current = true;
        // Choosing the currency already on the other side swaps the two.
        if (which === 'from') {
            if (code === to) setTo(from);
            setFrom(code);
        } else {
            if (code === from) setFrom(to);
            setTo(code);
        }
    };

    const swap = () => {
        touched.current = true;
        setText(fromText);
        setSide('from');
        setFrom(to);
        setTo(from);
        setTurns((count) => count + 1);
    };

    const setPair = (a: string, b: string) => {
        touched.current = true;
        setFrom(a);
        setTo(b);
    };

    const select = (which: Side, current: string) => (
        <select
            value={current}
            onChange={(e) => pick(which, e.target.value)}
            className="currency-select"
            aria-label={which === 'from' ? 'Moeda de origem' : 'Moeda de destino'}
        >
            <optgroup label="Mais usadas">
                {options.popular.map(({ code, name }) => (
                    <option key={code} value={code}>{name} ({code})</option>
                ))}
            </optgroup>
            <optgroup label="Todas as moedas">
                {options.all.map(({ code, name }) => (
                    <option key={code} value={code}>{name} ({code})</option>
                ))}
            </optgroup>
        </select>
    );

    return (
        <div className="space-y-12">
            <div>
                <form
                    onSubmit={(e) => e.preventDefault()}
                    className="relative overflow-hidden rounded-xl border border-ink/25 bg-note p-1.5"
                >
                    <Guilloche className="pointer-events-none absolute -right-44 -top-40 h-[26rem] w-[26rem] text-engrave opacity-20 md:-right-16 md:top-1/2 md:h-[30rem] md:w-[30rem] md:-translate-y-1/2 md:opacity-40" />

                    <div className="relative rounded-lg border border-engrave/40 px-5 py-6 sm:px-8 sm:py-8">
                        <div className="md:max-w-[52%]">
                            <label htmlFor={fromId} className="text-sm font-medium text-muted">Você tem</label>
                            <input
                                id={fromId}
                                type="text"
                                inputMode="decimal"
                                autoComplete="off"
                                value={fromText}
                                onChange={(e) => type('from', e.target.value)}
                                onBlur={() => tidy('from')}
                                onFocus={(e) => e.target.select()}
                                className="amount-input mt-1"
                            />
                            <div className="mt-3">{select('from', from)}</div>

                            <div className="my-5 flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={swap}
                                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-engrave bg-note text-engrave hover:bg-engrave hover:text-note"
                                    aria-label={`Inverter: converter de ${to} para ${from}`}
                                >
                                    <svg
                                        viewBox="0 0 24 24"
                                        className="h-5 w-5 transition-transform duration-300 motion-reduce:transition-none"
                                        style={{ transform: `rotate(${turns * 180}deg)` }}
                                        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <path d="M7 4v16M7 20l-3.5-3.5M7 20l3.5-3.5M17 20V4M17 4l-3.5 3.5M17 4l3.5 3.5" />
                                    </svg>
                                </button>
                                <span className="text-sm text-muted">Inverter moedas</span>
                            </div>

                            <label htmlFor={toId} className="text-sm font-medium text-muted">Você recebe</label>
                            <input
                                id={toId}
                                type="text"
                                inputMode="decimal"
                                autoComplete="off"
                                value={toText}
                                onChange={(e) => type('to', e.target.value)}
                                onBlur={() => tidy('to')}
                                onFocus={(e) => e.target.select()}
                                className="amount-input mt-1"
                            />
                            <div className="mt-3">{select('to', to)}</div>
                        </div>

                        <p className="mt-7 border-t border-line pt-4 text-[0.95rem] tabular-nums text-muted" aria-live="polite">
                            <span className="font-semibold text-ink">1 {from} = {formatRate(rate)} {to}</span>
                            <span className="mx-3 text-line" aria-hidden="true">|</span>
                            1 {to} = {formatRate(1 / rate)} {from}
                        </p>
                    </div>
                </form>

                <ul className="mt-4 flex flex-wrap gap-2" aria-label="Conversões frequentes">
                    {PAIRS.filter(([a, b]) => rates[a] && rates[b]).map(([a, b]) => {
                        const current = a === from && b === to;
                        return (
                            <li key={`${a}-${b}`}>
                                <button
                                    type="button"
                                    onClick={() => setPair(a, b)}
                                    aria-pressed={current}
                                    className={`rounded-full border px-3.5 py-1.5 text-sm font-medium ${
                                        current
                                            ? 'border-engrave bg-engrave text-note'
                                            : 'border-line bg-note text-ink hover:border-engrave'
                                    }`}
                                >
                                    {a} para {b}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </div>

            <History from={from} to={to} />

            <section aria-labelledby="table-title">
                <h2 id="table-title" className="font-display text-2xl font-semibold tracking-tight">
                    Valores de referência
                </h2>
                <div className="mt-4 grid gap-x-12 gap-y-8 sm:grid-cols-2">
                    <QuickTable from={from} to={to} rate={rate} names={names} />
                    <QuickTable from={to} to={from} rate={1 / rate} names={names} />
                </div>
            </section>
        </div>
    );
};

function QuickTable({ from, to, rate, names }: { from: string; to: string; rate: number; names: Record<string, string> }) {
    return (
        <table className="w-full border-collapse text-left tabular-nums">
            <caption className="pb-2 text-left text-sm text-muted">
                {names[from] ?? from} para {(names[to] ?? to).toLowerCase()}
            </caption>
            <thead>
                <tr className="border-b border-ink/30 text-sm">
                    <th scope="col" className="py-2 font-semibold">{from}</th>
                    <th scope="col" className="py-2 text-right font-semibold">{to}</th>
                </tr>
            </thead>
            <tbody>
                {QUICK_AMOUNTS.map((amount) => (
                    <tr key={amount} className="border-b border-line">
                        <td className="py-2">{formatAmount(amount).replace(',00', '')}</td>
                        <td className="py-2 text-right font-medium">{formatAmount(amount * rate)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

export default Converter;

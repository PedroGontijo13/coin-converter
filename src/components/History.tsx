'use client'
import { useEffect, useState } from 'react';
import type { HistoryPoint } from '@/app/api/history/route';
import { formatDay, formatPercent, formatRate } from '@/lib/format';

type State = { key: string; points: HistoryPoint[]; failed?: boolean } | null;

export default function History({ from, to }: { from: string; to: string }) {
    const key = `${from}-${to}`;
    const [state, setState] = useState<State>(null);
    const [active, setActive] = useState<number | null>(null);

    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        const requested = `${from}-${to}`;
        fetch(`/api/history?from=${from}&to=${to}`, { signal: controller.signal })
            .then((res) => {
                if (!res.ok) throw new Error(`History request failed with ${res.status}`);
                return res.json();
            })
            .then((data: { points?: HistoryPoint[] }) => {
                setState({ key: requested, points: data.points ?? [] });
                setActive(null);
            })
            .catch((error) => {
                if (error.name !== 'AbortError') setState({ key: requested, points: [], failed: true });
            });
        return () => controller.abort();
    }, [from, to, attempt]);

    const loading = state?.key !== key;
    const points = loading ? [] : state.points;

    return (
        <section aria-labelledby="history-title">
            <h2 id="history-title" className="font-display text-2xl font-semibold tracking-tight">
                Últimos 30 dias
            </h2>

            {loading ? (
                <div className="mt-4 h-[17rem] animate-pulse rounded-lg bg-line/40 motion-reduce:animate-none" aria-busy="true" />
            ) : state.failed ? (
                <div className="mt-3" role="alert">
                    <p className="text-muted">O histórico não carregou.</p>
                    <button
                        type="button"
                        onClick={() => { setState(null); setAttempt((count) => count + 1); }}
                        className="mt-3 rounded-md border border-engrave px-4 py-2 text-sm font-medium text-engrave hover:bg-engrave hover:text-note"
                    >
                        Tentar de novo
                    </button>
                </div>
            ) : points.length < 2 ? (
                <p className="mt-3 max-w-[60ch] text-muted">
                    Não há histórico diário para {from} e {to}. O gráfico cobre as cerca de
                    30 moedas acompanhadas pelo Banco Central Europeu.
                </p>
            ) : (
                <Chart points={points} from={from} to={to} active={active} setActive={setActive} />
            )}
        </section>
    );
}

function Chart({
    points, from, to, active, setActive,
}: {
    points: HistoryPoint[];
    from: string;
    to: string;
    active: number | null;
    setActive: (index: number | null) => void;
}) {
    const values = points.map((point) => point.rate);
    const low = Math.min(...values);
    const high = Math.max(...values);
    const first = points[0];
    const last = points[points.length - 1];
    const change = last.rate / first.rate - 1;

    // Leave 10% of headroom above and below so the line never touches the frame.
    const pad = (high - low || high * 0.01) * 0.1;
    const min = low - pad;
    const max = high + pad;
    const x = (index: number) => (index / (points.length - 1)) * 100;
    const y = (value: number) => (1 - (value - min) / (max - min)) * 100;

    const line = points.map((point, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(2)} ${y(point.rate).toFixed(2)}`).join('');
    const area = `${line}L100 100L0 100Z`;

    const shown = active ?? points.length - 1;
    const point = points[shown];

    const pickFromPointer = (event: React.PointerEvent<HTMLDivElement>) => {
        const box = event.currentTarget.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
        setActive(Math.round(ratio * (points.length - 1)));
    };

    const pickFromKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
        const step = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
        if (step === 0) return;
        event.preventDefault();
        setActive(Math.min(points.length - 1, Math.max(0, shown + step)));
    };

    const trend = change > 0 ? 'Alta de' : change < 0 ? 'Queda de' : 'Sem variação:';

    return (
        <>
            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
                <Stat label={active === null ? `Último fechamento, ${formatDay(last.date)}` : formatDay(point.date)} value={formatRate(point.rate)} />
                <Stat label="Mínima" value={formatRate(low)} />
                <Stat label="Máxima" value={formatRate(high)} />
                <Stat label="No período" value={`${trend} ${formatPercent(Math.abs(change)).replace('+', '')}`} />
            </dl>

            <div
                className="relative mt-5 h-44 cursor-crosshair touch-pan-y rounded-sm"
                role="img"
                tabIndex={0}
                aria-label={`Cotação de 1 ${from} em ${to}, de ${formatDay(first.date)} a ${formatDay(last.date)}. Mínima ${formatRate(low)}, máxima ${formatRate(high)}. Use as setas para percorrer os dias.`}
                onPointerMove={pickFromPointer}
                onPointerDown={pickFromPointer}
                onPointerLeave={() => setActive(null)}
                onKeyDown={pickFromKey}
                onBlur={() => setActive(null)}
            >
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
                    <line x1="0" x2="100" y1={y(high)} y2={y(high)} stroke="#C5D3CB" strokeWidth="1" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
                    <line x1="0" x2="100" y1={y(low)} y2={y(low)} stroke="#C5D3CB" strokeWidth="1" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
                    <path d={area} fill="#0B6B4F" fillOpacity="0.08" />
                    <path d={line} fill="none" stroke="#0B6B4F" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                </svg>

                {active !== null && (
                    <div className="pointer-events-none absolute inset-y-0 w-px bg-ink/40" style={{ left: `${x(shown)}%` }} />
                )}
                <div
                    className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-engrave ring-2 ring-paper"
                    style={{ left: `${x(shown)}%`, top: `${y(point.rate)}%` }}
                />
            </div>

            <div className="mt-2 flex justify-between text-sm text-muted">
                <span>{formatDay(first.date)}</span>
                <span>{formatDay(last.date)}</span>
            </div>
            <p className="sr-only" aria-live="polite">
                {active !== null && `${formatDay(point.date)}: ${formatRate(point.rate)}`}
            </p>
        </>
    );
}

function Stat({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-0.5 text-lg font-semibold tabular-nums">{value}</dd>
        </div>
    );
}

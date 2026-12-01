import { NextResponse } from "next/server";

const CODE = /^[A-Z]{3}$/;
const DAYS = 30;

export type HistoryPoint = { date: string; rate: number };

/** Daily closing rates for the last 30 days (European Central Bank data via Frankfurter). */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";

  if (!CODE.test(from) || !CODE.test(to) || from === to) {
    return NextResponse.json({ points: [] }, { status: 400 });
  }

  const start = new Date(Date.now() - DAYS * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  try {
    const res = await fetch(
      `https://api.frankfurter.dev/v1/${start}..?base=${from}&symbols=${to}`,
      { next: { revalidate: 60 * 60 } }
    );
    // Frankfurter covers ~30 major currencies; any other pair simply has no history.
    if ([400, 404, 422].includes(res.status)) return NextResponse.json({ points: [] });
    if (!res.ok) return NextResponse.json({ points: [] }, { status: 502 });

    const data: { rates?: Record<string, Record<string, number>> } = await res.json();
    const points: HistoryPoint[] = Object.entries(data.rates ?? {})
      .map(([date, values]) => ({ date, rate: values[to] }))
      .filter((point) => Number.isFinite(point.rate))
      .sort((a, b) => a.date.localeCompare(b.date));

    return NextResponse.json(
      { points },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } }
    );
  } catch (error) {
    console.error("History request failed:", error);
    return NextResponse.json({ points: [] }, { status: 502 });
  }
}

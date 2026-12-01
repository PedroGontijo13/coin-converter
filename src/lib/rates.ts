export type RatesSnapshot = {
  /** Units of each currency per 1 USD. */
  rates: Record<string, number>;
  /** When the provider last refreshed the rates, in ms since epoch. */
  updatedAt: number;
};

const ONE_HOUR = 60 * 60;

async function fetchJson(url: string) {
  const res = await fetch(url, { next: { revalidate: ONE_HOUR } });
  if (!res.ok) throw new Error(`Rates request failed with ${res.status}`);
  return res.json();
}

/**
 * Runs on the server only, so the API key never reaches the browser.
 * Uses the keyed ExchangeRate-API plan when a key is set and falls back to the
 * provider's open endpoint (same data, no key) when it is missing or rejected.
 */
export async function getRates(): Promise<RatesSnapshot | null> {
  const key =
    process.env.EXCHANGE_RATE_API_KEY ?? process.env.NEXT_PUBLIC_EXCHANGE_RATE_API_KEY;

  if (key) {
    try {
      const data = await fetchJson(`https://v6.exchangerate-api.com/v6/${key}/latest/USD`);
      if (data.result === "success") {
        return {
          rates: data.conversion_rates,
          updatedAt: data.time_last_update_unix * 1000,
        };
      }
    } catch (error) {
      console.error("Keyed rates request failed, trying the open endpoint:", error);
    }
  }

  try {
    const data = await fetchJson("https://open.er-api.com/v6/latest/USD");
    if (data.result === "success") {
      return { rates: data.rates, updatedAt: data.time_last_update_unix * 1000 };
    }
  } catch (error) {
    console.error("Open rates request failed:", error);
  }

  return null;
}

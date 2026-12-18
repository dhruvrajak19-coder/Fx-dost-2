import { NextResponse } from "next/server";
import { mockCandles } from "@/lib/market";

export const runtime = "nodejs";
let cache: { at: number; data: any } | null = null;
const CACHE_MS = 60_000;

export async function GET() {
  if (cache && Date.now() - cache.at < CACHE_MS) {
    return NextResponse.json({ ...cache.data, cache: "cached", cacheAgeSeconds: Math.round((Date.now()-cache.at)/1000) });
  }

  const apiKey = process.env.FX_API_KEY;
  if (apiKey) {
    try {
      const url = new URL("https://api.twelvedata.com/time_series");
      url.searchParams.set("symbol", "EUR/USD");
      url.searchParams.set("interval", "5min");
      url.searchParams.set("outputsize", "100");
      url.searchParams.set("apikey", apiKey);
      const res = await fetch(url, { next: { revalidate: 60 } });
      const json = await res.json();
      if (res.ok && Array.isArray(json.values)) {
        const candles = json.values.reverse().map((v: any) => ({
          time: Math.floor(new Date(v.datetime.replace(" ", "T") + "Z").getTime()/1000),
          open: Number(v.open), high: Number(v.high), low: Number(v.low), close: Number(v.close), volume: Number(v.volume || 0)
        }));
        const data = { symbol: "EUR/USD", candles, source: "Twelve Data", cache: "fresh", delayed: true };
        cache = { at: Date.now(), data };
        return NextResponse.json(data);
      }
      if (json.status === "error") throw new Error(json.message || "Provider limit reached");
    } catch (e) {
      // Safe fallback below. Provider error is never exposed with credentials.
    }
  }

  const data = { symbol: "EUR/USD", candles: mockCandles(), source: "Mock market", cache: "fallback", delayed: true, note: "Free limit reached / Using cached data" };
  cache = { at: Date.now(), data };
  return NextResponse.json(data);
}

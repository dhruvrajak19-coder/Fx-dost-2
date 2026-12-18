export type Candle = { time: number; open: number; high: number; low: number; close: number; volume: number };

const BASE = 1.0726;
export function mockCandles(count = 100): Candle[] {
  const out: Candle[] = [];
  let p = BASE;
  const now = Math.floor(Date.now() / 1000);
  for (let i = count - 1; i >= 0; i--) {
    const drift = Math.sin(i * 0.24) * 0.000035 + (i % 19 < 8 ? 0.000004 : -0.000006);
    const move = drift + (Math.random() - 0.49) * 0.00018;
    const open = p;
    const close = Math.max(1.0680, Math.min(1.0790, open + move));
    const high = Math.max(open, close) + Math.random() * 0.00012;
    const low = Math.min(open, close) - Math.random() * 0.00012;
    out.push({ time: now - i * 300, open, high, low, close, volume: 50 + Math.round(Math.random() * 150) });
    p = close;
  }
  return out;
}

"use client";
import { useEffect, useRef } from "react";
import { createChart, ColorType, CandlestickData, LineStyle } from "lightweight-charts";

export default function PriceChart({ candles, showMA }: { candles: any[]; showMA: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!host.current || !candles.length) return;
    const chart = createChart(host.current, {
      width: host.current.clientWidth, height: 330,
      layout: { background: { type: ColorType.Solid, color: "#131722" }, textColor: "#9CA3AF" },
      grid: { vertLines: { color: "#202635" }, horzLines: { color: "#202635" } },
      rightPriceScale: { borderColor: "#293244" }, timeScale: { borderColor: "#293244", timeVisible: true },
      crosshair: { vertLine: { color: "#64748b", style: LineStyle.Dashed }, horzLine: { color: "#64748b", style: LineStyle.Dashed } }
    });
    const series = chart.addCandlestickSeries({
      upColor: "#10B981", downColor: "#EF4444", borderUpColor: "#10B981",
      borderDownColor: "#EF4444", wickUpColor: "#10B981", wickDownColor: "#EF4444"
    });
    series.setData(candles.map((c: any) => ({ time: c.time as any, open: c.open, high: c.high, low: c.low, close: c.close } as CandlestickData)));
    [1.0700, 1.0670, 1.0800, 1.0900].forEach((price, i) => series.createPriceLine({
      price, color: i < 2 ? "#F59E0B" : "#10B981", lineWidth: 1, lineStyle: LineStyle.Dashed,
      axisLabelVisible: true, title: i < 2 ? "Support" : "Upside"
    }));
    if (showMA) {
      const ma = candles.map((c: any, i: number) => {
        const slice = candles.slice(Math.max(0, i - 19), i + 1);
        return { time: c.time as any, value: slice.reduce((s: number, x: any) => s + x.close, 0) / slice.length };
      });
      const line = chart.addLineSeries({ color: "#60A5FA", lineWidth: 2, priceLineVisible: false, lastValueVisible: false });
      line.setData(ma);
    }
    chart.timeScale().fitContent();
    const resize = () => chart.applyOptions({ width: host.current?.clientWidth || 600 });
    window.addEventListener("resize", resize);
    return () => { window.removeEventListener("resize", resize); chart.remove(); };
  }, [candles, showMA]);
  return <div ref={host} className="chartHost" />;
}

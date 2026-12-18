# FX Dost — EUR/USD Trading Dashboard

Dark-mode Next.js starter app for learning and personal Forex analysis.

## Run locally
1. Install Node.js 18+.
2. Extract this folder and run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Optional: add `FX_API_KEY` (Twelve Data) and `GEMINI_API_KEY`.
5. Run `npm run dev` and open http://localhost:3000.

## API routes
- `GET /api/market`: Twelve Data when configured; otherwise mock EUR/USD candles. Server-side cache is 60 seconds.
- `POST /api/analyze`: Gemini structured verdict when configured; otherwise cautious rule-based fallback.

## Important notes
- The displayed market zone and news events are illustrative/mock, not a live quote or verified economic calendar.
- Market provider free tiers can be delayed or rate-limited.
- Gemini receives the last 60 cached candles and risk/session flags. The screenshot upload is currently accepted by the UI and flagged in the request; image bytes are not yet passed as Gemini inline image content.
- No broker integration, auto-trading, or real-money execution.
- Lot-size estimate uses a simplified USD-account EUR/USD pip-value assumption. Confirm contract size and pip value with your broker.
- The UI journal is stored in this browser's localStorage only.
- The app intentionally downgrades/blocks signals when red-news lock is on, spread exceeds 2 pips, risk exceeds 2%, or daily loss limit is hit.

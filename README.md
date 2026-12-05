# StokAman

**AI stock decisions for small shops.**

StokAman helps warung and small retail owners decide what to reorder, what to promote before expiry, and what to leave alone. It forecasts demand from sales history, calculates reorder points and expiry risk, and converts a limited cash budget into an explainable buying plan.

## Why it matters

Small shops often buy from intuition. Too little stock loses sales; too much traps cash on the shelf or expires. Enterprise inventory AI is usually too expensive and complex for a family shop. StokAman runs entirely in the browser, needs no account or API key, and explains every recommendation in plain language.

## Features

- 14-day demand forecast using Holt exponential smoothing + weekday seasonality
- Reorder point with lead-time demand and safety stock
- Expiry-risk detection and “promote first” actions
- Budget optimizer ranked by decision value per rupiah
- Natural-language questions in English and Bahasa Indonesia
- Forecast chart, decision board, CSV import and order-plan export
- Privacy by design: shop data stays in the browser

## Run locally

```bash
python3 -m http.server 8765
# open http://127.0.0.1:8765
```

## Test

```bash
node tests/engine.test.mjs
```

## AI implementation

The forecasting engine is implemented from scratch in `src/engine.js`: Holt level/trend smoothing, weekday seasonal factors, variance-based safety stock, expiry-risk scoring, and a budget-constrained ranking optimizer. The assistant is a transparent intent layer over the shop’s own computed data, so answers are grounded and auditable rather than hallucinated.

Demo data is synthetic. Forecasts are decision support, not guarantees.

## License

MIT

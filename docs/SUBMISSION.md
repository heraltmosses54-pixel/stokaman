# SLAY HACKS submission copy — StokAman

## Tagline
AI stock decisions for small shops: reorder, promote, or leave alone — before money gets trapped on the shelf.

## Problem
Warung and small retail owners often restock from intuition. Stockouts lose sales and trust, while overstock traps scarce cash and perishable goods expire. Existing inventory AI is built for larger retailers, needs accounts/APIs, and rarely explains recommendations in language a small-shop owner can act on.

## Solution
StokAman forecasts 14 days of demand from sales history, calculates reorder points and expiry risk, ranks every product by urgency, and turns a limited budget into a concrete buying plan. Owners can ask questions in English or Bahasa Indonesia and import/export CSV data. Everything runs on-device in the browser.

## AI implementation
Original JavaScript engine: Holt exponential smoothing for level/trend, weekday seasonality, variance-based safety stock, expiry-risk scoring, and budget-constrained optimization by decision value per rupiah. The natural-language assistant is a transparent intent layer grounded only in computed shop data, avoiding hallucinated numbers.

## Responsible AI
No customer data, account, external AI API, or API key is required. Demo data is synthetic and labelled. Recommendations show their reason and are framed as decision support, not guarantees.

## Demo script (2–4 min)
1. Problem: cash trapped on shelves vs stockouts.
2. Dashboard: priority product, reorder count, expiry risk, profit protected.
3. Decision board: explain score, forecast/day, days left, action.
4. Budget optimizer: move budget slider, show ranked plan and total.
5. Ask in Bahasa Indonesia: “Apa yang paling berisiko kedaluwarsa?”
6. Forecast chart + CSV import/export.
7. Close: private, explainable, built for small shops.

## Remaining submission steps
- Publish this folder to a public GitHub repo.
- Upload demo video (YouTube/Vimeo unlisted) and add link.
- Join SLAY HACKS on Devpost under Heralt's account and submit before Dec 7, 2026 17:00 EST (Dec 8 05:00 WIB).
- Add screenshots from `screenshots/`.

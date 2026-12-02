# The Insider House

**They write the laws. Then they trade on them.**

A live tracker of stock trades and holdings that US officials, company insiders and major funds have to disclose — rebuilt into estimated portfolios, with prices and alerts.

[![Live site](https://img.shields.io/badge/live-The%20Insider%20House-b3121b?style=flat-square)](https://wajeehk.github.io/congress-trades/)
[![Refresh and deploy](https://github.com/WajeehK/congress-trades/actions/workflows/pipeline.yml/badge.svg)](https://github.com/WajeehK/congress-trades/actions/workflows/pipeline.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square)](LICENSE)

**[Open the live app](https://wajeehk.github.io/congress-trades/)** · installable as a Progressive Web App

<p align="center">
  <img src="docs/screenshots/home-desktop.jpg" alt="The Insider House home screen on desktop" width="100%">
</p>

<p align="center">
  <img src="docs/screenshots/home-mobile.jpg" alt="Home on a phone" width="24%">
  <img src="docs/screenshots/trades-mobile.jpg" alt="Trades feed on a phone" width="24%">
  <img src="docs/screenshots/people-mobile.jpg" alt="People and scoreboard on a phone" width="24%">
  <img src="docs/screenshots/burry-mobile.jpg" alt="Michael Burry / Scion 13F page on a phone" width="24%">
</p>

## Features

- **Disclosed trades in one feed** — US House and Senate periodic transaction reports, White House and Cabinet OGE filings, SEC Form 4 insider trades, and SEC 13F fund holdings, with filters for chamber or category, buys and sells, party, date range and asset, plus search by company, ticker, person or fund.
- **Estimated portfolios** — holdings and period returns rebuilt from public disclosures and Yahoo Finance prices (estimates, not official account statements). A scoreboard compares parties and chambers; people can be starred and sorted by portfolio, return, trade count or volume.
- **Home briefings** — most-bought names, hidden gems, unusual activity, recent trades, estimated portfolios and top performers, plus hero figures such as late congressional filings.
- **Person and fund pages** — holdings, disclosure delay, follow-for-alerts, a “mirror” calculator that sizes a copy of the top holdings, and (for Michael Burry) public X posts in which he states a position. Stock pages show who has been trading a ticker.
- **Corporate insiders** — official Form 4 / 4-A open-market buys and sells by officers, directors and 10% owners of a mega-cap watchlist (Apple, Microsoft, NVIDIA, Amazon, Alphabet, Meta, Tesla, AMD, Netflix, Oracle, Broadcom and JPMorgan). Awards, option exercises and derivatives are skipped.
- **Institutional 13Fs** — US-listed long holdings for a short roster: Saudi Arabia’s Public Investment Fund (PIF), Norges Bank, Mubadala, Temasek, Berkshire Hathaway, Pershing Square and Scion Asset Management (Michael Burry). Quarter-over-quarter *inferred* changes may appear in the feed and are clearly labelled; they are not disclosed tickets and never send alerts. A 13F is a delayed, long-only snapshot of US-listed Section 13(f) securities — not a complete portfolio, and not anyone’s personal account. PIF’s filing is the fund’s US 13F, not Mohammed bin Salman’s personal account.
- **News** — latest market headlines via [FinancialJuice](https://www.financialjuice.com).
- **Web Push alerts** — follow people or hear about new trades on the installed PWA. Settings include a “Send test notification” button, plus optional daily and weekly recap notifications (around 18:00 UK time; weekly on Sundays). Large-only Form 4 alerts are $1M+; backfilled history does not alert.
- **Installable PWA** — standalone display, service worker (app shell cache-first; data JSON network-first with an offline fallback), dark / light / system theme and accent colours.

## How it works

GitHub Actions (`.github/workflows/pipeline.yml`) runs about every hour (and on push / manual dispatch):

1. Restores SQLite state (`state/trades.db` — trades, filings, parsed OCR, price cache) from the Actions cache, or from an encrypted backup on the `state` branch if the cache was evicted.
2. `pipeline/ci_refresh.py` incrementally fetches new House Clerk PTRs, Senate trades, OGE 278-T / 278e filings, SEC Form 4, SEC 13F holdings and Yahoo Finance prices.
3. Sends native Web Push for genuinely new trades (VAPID). A self-hosted relay and the workflow coordinate so only one sender is active.
4. `pipeline/export_static.py` writes JSON plus the `web/` frontend to `_site`, which is deployed to GitHub Pages.

The published site is fully static. `web/static/data.js` emulates the API in the browser, so filtering, sorting, estimated prices, portfolios, Mirror and Settings all run client-side.

Newest Senate trades also come from [Bargo](https://www.bargo.ai/free-apis/congress), because that API blocks GitHub Actions IPs; a relay publishes an encrypted feed the workflow decrypts and ingests. The Senate’s own eFD site is read as well (including a rolling backfill of e-filed PTRs). If the relay is down, House, OGE, Form 4, 13F and prices keep updating. Scanned House PTRs are OCR’d (Tesseract) and parsed into trades.

GitHub’s hourly cron is often late, so a relay also dispatches the workflow on a steady hourly cadence. The cron job remains as a backup and skips itself when another run is already in progress.

## Data sources

- US House Clerk financial disclosures (public domain)
- US Senate eFD periodic transaction reports (public record)
- Newest Senate trades via [Bargo](https://www.bargo.ai/free-apis/congress), under its API terms — only processed fields (politician, ticker, side, dates, amount range, our price estimates) for trades disclosed in the last 100 days, with visible credit to Bargo. Raw Bargo records are never committed or published.
- US Office of Government Ethics, OGE Form 278-T and 278e (public domain), including the President, Vice President and Cabinet
- SEC EDGAR Form 4 / 4-A and Form 13F-HR, retrieved with a declared User-Agent under the SEC’s fair-access rate limit. Form 4 is usually 0–2 business days old. Form 13F can be filed up to 45 days after quarter-end.
- Prices from Yahoo Finance chart data (estimates only)
- Public posts from Michael Burry’s official X account, `@michaeljburry`, and only posts that actually state a position (not a complete book)

## Tech stack

Python 3, FastAPI / Uvicorn (local server and the source of the static build), vanilla JavaScript and CSS, SQLite, GitHub Actions, GitHub Pages, Web Push (VAPID, pywebpush), a service worker and web app manifest. Scanned House filings use Tesseract OCR and Poppler (`pdftotext`).

## Install as a PWA

1. Open [https://wajeehk.github.io/congress-trades/](https://wajeehk.github.io/congress-trades/) in Chrome, Edge or Safari (or the Android/iOS browser you use).
2. On Android Chrome, use **Add to Home screen** (or the install icon in the address bar). On iPhone / iPad, share the page and choose **Add to Home Screen**.
3. Open the installed app, go to **Settings**, and enable notifications if you want alerts. Use **Send test notification** to confirm they arrive on that device.

## Local development

The live database and generated `data/` JSON are not in this repository (see `.gitignore`). The production app is the static site the pipeline deploys.

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

- **Local API / UI:** if you have a SQLite state file, set `DB_PATH` and run `uvicorn app:app --reload`.
- **Static export:** after a refresh, `python pipeline/export_static.py` writes the frontend and JSON to `_site/`, which you can serve with any static file server.
- **Source probe:** `.github/workflows/probe.yml` can be run manually to check whether GitHub’s runners can reach each upstream site, without deploying.

## Project structure

```
.github/workflows/   pipeline.yml (refresh + Pages deploy), probe.yml
pipeline/            ci_refresh.py, export_static.py, OCR / eFD helpers
web/                 static PWA (index.html, app.js, style, icons, sw.js)
box/                 Senate-feed relay used in production
house_ocr/           cached OCR for scanned House PTRs
*.py                 parsers: House PTR, Senate eFD, OGE, Form 4, 13F, portfolios
webpush.py           Web Push subscriptions and sending
```

## Disclaimer

Estimates are built from public disclosures and market prices. Amounts on congressional forms are ranges, not exact tickets; portfolios and returns are reconstructions, not official statements. This is not investment advice, not a recommendation to buy or sell anything, and not a claim that any individual broke the law. Always read the original filing.

## License

[MIT](LICENSE) © 2026 Wajeeh Khurram

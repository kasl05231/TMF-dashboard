# TMF-dashboard

台指期策略的歷史回測與模擬測試儀表板。歷史資料截至 2026-12-08。

[開啟公開儀表板](https://kasl05231.github.io/TMF-dashboard/)

A public dashboard for Taiwan index futures (TMF micro futures)
quantitative strategy research: historical backtests and a forward
paper-trading simulation ledger, published with transparent per-trade
records and explicit data-quality flags.

## What it shows

- **Forward simulation (front page):** current paper-trading status of
  12 independent strategies plus a core portfolio account — positions,
  closed trades, daily P&L, and system-health indicators.
- **Historical backtests:** per-strategy results with trade counts,
  net points, and profit factor, with unit warnings where adjusted
  prices make naive point-to-currency conversion invalid.
- **Data-quality labelling:** periods affected by feed delays or
  corrections are marked as contaminated / pending review and excluded
  from official performance, instead of being silently rewritten.
- **Risk monitors:** execution-quality markout records and a P&L CUSUM
  alarm, plus the pre-registered gates a strategy must pass before any
  real-money consideration.

## Strategies tracked

60-minute strategies: trend pullback, volume breakout, bull/bear
dividing line, 55-bar time window, GMMA, bear-market rebound fade,
sharp-rally fade. 5-minute strategies: opening-gap continuation,
bear second wave, gap + VWAP pullback, false-breakout second wave,
climax-volume gap fill.

## How it works

This repository is a static site (`index.html`) plus a published
simulation snapshot (`simulation.json`), served via GitHub Pages.
The live pages (`index.html`, `00981A.html`) read `status.json` from the `data` branch, which the
paper-trading host replaces every five minutes.
The trading simulation itself runs elsewhere; this repo is the public,
auditable record. Open `index.html` in a browser, or visit the live
dashboard linked above.

## Disclaimer

Paper trading and backtests only. Nothing here is investment advice,
and simulated performance does not guarantee future results. All
trades shown are simulated; no real orders are placed by this project.

## License

MIT — see [LICENSE](LICENSE).

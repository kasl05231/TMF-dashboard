# TMF-dashboard

[微台](https://kasl05231.github.io/TMF-dashboard/) · [00981A 套利](https://kasl05231.github.io/TMF-dashboard/00981A.html) · [盤感](https://kasl05231.github.io/TMF-dashboard/fanny.html) · [架構圖](https://kasl05231.github.io/TMF-dashboard/architecture.html) · [回測](https://kasl05231.github.io/TMF-dashboard/history.html)

這是唯讀的模擬儀表板。六支微台策略共用主帳，另有六本獨立帳和四本影子帳。期現套利獨立計算。盤感只比較 Claude 與 Gemini 同題且兩方都已鎖稿的結果。

歷史回測涵蓋 2017/06/01 至 2026/12/23。主帳和 ONE4 使用相同行情、獨立資金。ONE4 只改變④的口數。分帳損益不可加總成主帳績效。

## Disclaimer

Paper trading and backtests only. Nothing here is investment advice,
and simulated performance does not guarantee future results. All
trades shown are simulated; no real orders are placed by this project.

## License

MIT — see [LICENSE](LICENSE).

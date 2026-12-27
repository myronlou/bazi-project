# BaZi · React interface

[Open the website](https://myronlou.github.io/bazi-project/) · [Run locally](../README.md#run-locally) · [繁體中文使用說明](../README.zh-Hant.md#在電腦上執行) · [License](../LICENSE)

Use the project root for setup, testing and builds. The standard build uses the Express API. The GitHub Pages build (`npm run build:pages`) runs the [same calculator](../backend/calculator.js) inside the browser.

For live editing after setup, stop the combined server. In two terminals at the project root, run `node backend/server.js` and `npm --prefix frontend start`. The development server forwards `/api` to port 5001.

See [Chart.js](src/Chart.js) for the chart, [fiveElements.js](src/fiveElements.js) for the element mappings and relationships, and [reading/](src/reading/) for the Traditional Chinese readings.

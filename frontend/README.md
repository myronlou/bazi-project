# BaZi · React interface

[Run the complete site](../README.md#run-locally) · [繁體中文使用說明](../README.zh-Hant.md#在電腦上執行) · [License](../LICENSE)

Use the project root for setup, testing and builds. The interface sends chart requests to the Express API and the tests use the calculator in `backend/`.

For live editing after setup, stop the combined server. In two terminals at the project root, run `node backend/server.js` and `npm --prefix frontend start`. The development server forwards `/api` to port 5001.

See [Chart.js](src/Chart.js) for the chart, [fiveElements.js](src/fiveElements.js) for the legend and [reading/](src/reading/) for the Traditional Chinese readings.

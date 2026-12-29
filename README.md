<div align="center">

# BaZi Project · 八字性格與運勢

**Explore a Four Pillars chart and read the reasoning behind it in Traditional Chinese.**

### [Open the website](https://myronlou.github.io/bazi-project/)

No installation or sign-in is needed. Your browser calculates the chart on your device.

[繁體中文](README.zh-Hant.md) · [Run locally](#run-locally) · [Try a chart](#try-a-chart) · [Development](#development) · [Credit and reuse](#credit-and-reuse)

</div>

![A sample chart with all six columns colored by element, followed by an explanation of the fire day stem 丁](docs/chart.png)

The chart opens with the four birth pillars beside the current ten-year cycle (大運) and year (流年). Jump to **個人解讀** for practical examples of how someone might make decisions, work with others and respond to pressure. Expand **為甚麼這樣解讀？** to see which parts of the chart informed a reading and what could change it.

## Run locally

Install [Git](https://git-scm.com/downloads) and [Node.js 24 LTS](https://nodejs.org/en/download) with npm. Run these commands in one terminal.

```sh
git clone https://github.com/myronlou/bazi-project.git
cd bazi-project
npm run setup
npm start
```

Open **[http://localhost:3000](http://localhost:3000)**. Leave the terminal open while using the site. Press **Ctrl+C** to stop.

- **First run** — `npm run setup` installs the API and interface from their lockfiles and builds the site. This step needs an internet connection. No account, database or API key is required.
- **Next time** — run `npm start` from the project folder. The same local server handles the site and the API.
- **After an update** — repeat `npm run setup` and restart. If you only changed the interface, `npm run build` is enough to refresh it.

## Try a chart

Use this fictional example to check the setup without entering anyone’s personal information. Enter the date as **DD/MM/YYYY** or use the calendar.

| 出生日期（公曆） · Date | 出生時間 · Time | 性別 · Sex | 出生地時區 · Time zone |
| --- | --- | --- | --- |
| 16/04/1993 | 12:00 | 男 | 香港時間 · Asia/Hong_Kong |

1. Select **查看我的解讀**. The **八字命盤** panel opens automatically. From left to right the natal columns show **丙午 · 丁卯 · 丙辰 · 癸酉** (hour, day, month, year). The two period columns depend on when you run the app.
2. Below the chart, **你的日主屬火** explains why the day stem 丁 gives this example its starting element, fire. The branch 卯 below it belongs to wood. Colors identify the elements of stems, branches and hidden stems in all six columns. The separate 大運表 and 流年表 stay neutral.
3. Select **直接看解讀** for strengths, opportunities, cautions and a next step. Explore this year, next year and the two ten-year cycles. Use **修改資料** to try another time or place.

<details>
<summary>See the sample reading in Traditional Chinese</summary>

![Sample reading describing how the person responds under pressure, with strengths, opportunities, cautions and one practical action](docs/reading.png)

</details>

### Time and privacy

Enter the local clock time at the birthplace. The calculator accounts for daylight saving time and asks which occurrence to use if a clock change repeated an hour. It uses local midnight for the day boundary, the solar terms for month boundaries and **立春** for the start of the year. It applies no true solar time adjustment.

- **[GitHub Pages](https://myronlou.github.io/bazi-project/)** serves the site files. The browser handles time zones and chart calculations. The app never uploads your birth details.
- **Local setup** sends birth details to `POST /api/bazi` on your own machine. The local server processes them in memory.

Optional answers under **補充近況** stay in the browser in both versions. Use fictional data in public screenshots and bug reports.

BaZi is a traditional interpretive practice. Treat the readings as prompts for reflection. They have no scientifically established predictive power.

## Development

| From the project root | What it does |
| --- | --- |
| `npm test` | Run the Node.js calculation tests and React tests once. |
| `npm run lint` | Check the React source with ESLint. |
| `npm run build` | Rebuild the browser files in `frontend/build/`. |
| `npm run build:pages` | Build the standalone GitHub Pages site in `frontend/build-pages/`. |
| `npm start` | Serve the built app and API on the local machine. |

For live editing, stop the combined server first. Run `node backend/server.js` in one terminal and `npm --prefix frontend start` in another, both from the project root. React starts on port 3000 and proxies API calls to port 5001.

> [!CAUTION]
> Use the development servers only on a trusted network. The legacy `react-scripts` build and development tools have unresolved npm advisories. Keep them off the public internet. The root `npm start` command serves the built files and API on localhost.

- The [shared calculator](backend/calculator.js) handles time zones, solar terms, pillars and cycle boundaries for both the browser and the [local API](backend/server.js).
- [Chart](frontend/src/Chart.js) and [element mapping](frontend/src/fiveElements.js) control the table, color key and period selectors.
- [Reading rules](frontend/src/reading/) turn the chart into explanations and optional detail.

<details>
<summary>Local troubleshooting</summary>

| Symptom | What to do |
| --- | --- |
| Port 3000 is busy | On macOS or Linux run `PORT=3100 npm start`. In PowerShell set `$env:PORT = '3100'` before `npm start`. Open the URL printed in the terminal. |
| The page loads but cannot calculate | Open the site through `npm start`. Visit [the time zone endpoint](http://localhost:3000/api/timezones) on the same port and check for a list of zones. In live editing mode, check port 5001 too. |
| The build is missing or stale | From the folder containing this README, run `npm run setup` and start again. |

</details>

### Publishing on GitHub Pages

After setup, run `npm run build:pages`. Publish the contents of `frontend/build-pages/`, including `.nojekyll`, at the root of the [`gh-pages` branch](https://github.com/myronlou/bazi-project/tree/gh-pages). GitHub Pages deploys that branch. Changes on `main` require a new build and publication.

If you publish a fork, set `siteUrl` in [the Pages build script](scripts/build-pages.js) to your public HTTPS address, including its trailing slash. The build uses it for the canonical link, social previews and the [single-page sitemap](https://myronlou.github.io/bazi-project/sitemap.xml).

## Credit and reuse

The [license](LICENSE) covers two kinds of work. Follow both sets of terms when distributing the complete project.

| Material | Terms |
| --- | --- |
| Original website writing, including the wording of readings, documentation and example screenshots | [CC BY 4.0](LICENSES/CC-BY-4.0.txt) permits sharing and adaptation, including commercial use. Credit **@myronlou**, link the project and license, keep required notices and indicate changes. |
| Program code, calculations, styles and tests | [MIT](LICENSES/MIT.txt) requires retaining the copyright and permission notices in copies or substantial portions. |

**Suggested credit for shared text**

> [BaZi Project · 八字性格與運勢](https://github.com/myronlou/bazi-project) by @myronlou, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

If you edited or translated it, add a short note describing the changes. The license applies only to original material the author can license. Traditional methods, bare facts and personal inputs are outside that grant. Third-party materials and earlier releases retain their existing terms.

For a software citation, see [CITATION.cff](CITATION.cff).

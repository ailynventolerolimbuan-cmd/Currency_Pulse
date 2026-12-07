# CURRENCY PULSE

CURRENCY PULSE is a browser-based dashboard for exploring historical exchange rates alongside annual economic indicators.

## Project question

**How have exchange rates for a selected base currency changed over time, and what are the latest inflation and GDP growth trends for a selected country?**

The dashboard is intended for students and curious readers learning to compare public currency and economic data. It covers the Philippines, United States, Japan, Germany, United Kingdom, and Australia for economic indicators. Exchange rates are available for PHP, USD, EUR, and JPY.

## Public APIs

Both APIs are keyless and requested directly by the browser.

### Frankfurter API

Provides historical exchange rates. The dashboard requests the selected date range and base currency, plus the other available currencies.

Example request:

```text
https://api.frankfurter.dev/v1/2025-01-01..2025-01-10?base=PHP&symbols=USD,EUR,JPY
```

The response contains a `rates` object keyed by date. Each date maps to exchange rates for the requested currencies.

Documentation: <https://frankfurter.dev/>

### World Bank Open Data API

Provides country-level annual economic indicators:

- Inflation: `FP.CPI.TOTL.ZG` — inflation, consumer prices (annual %)
- GDP growth: `NY.GDP.MKTP.KD.ZG` — GDP growth (annual %)

Example request:

```text
https://api.worldbank.org/v2/country/PH/indicator/FP.CPI.TOTL.ZG?format=json&per_page=100
```

The response includes annual observations in the second item of the JSON response array. The app requests inflation and GDP growth separately for the selected country.

Documentation: <https://datahelpdesk.worldbank.org/knowledgebase/articles/889392-about-the-indicators-api-documentation>

## Charts and design rationale

1. **Currency Exchange Movement — line chart (Frankfurter).** Dates are ordered over time and the exchange rate is quantitative, so lines make changes and trends easy to follow. Each series represents one target currency relative to the selected base currency.
2. **Inflation Rate — bar chart (World Bank).** Each bar represents one year's inflation percentage. Bars make it easy to compare annual values and changes between discrete years.
3. **GDP Growth — line chart (World Bank).** The annual GDP growth percentage is shown as a time series so its direction and changes over time are clear.

Each chart has its own date or year labels and a labeled value axis with units.

## Data transformation

- The exchange-rate date keys are sorted chronologically. For each target currency, the app builds a value series aligned to those dates; missing rates are represented as gaps.
- World Bank observations with null values are removed, years and values are converted to numbers, and the remaining observations are sorted by year.
- The summary cards display the selected base currency and the latest available inflation and GDP growth values.

## Interactivity and error handling

- Select a base currency, country, or 1-, 3-, or 5-year period to reload the dashboard. The period applies to the exchange-rate chart; World Bank charts show the annual observations returned by the API.
- Use **Refresh data** to request the data again.
- The app requests the three datasets together with `Promise.all`, destroys existing Chart.js instances before redrawing, and displays an error message if a request fails.

## Run locally

From the project folder, start a local static server:

```powershell
python -m http.server 8000
```

Open <http://localhost:8000/>. An internet connection is required for the APIs, Google Fonts, and Chart.js CDN.

## Submission links


- **Live Vercel app:** https://currencypulse-theta.vercel.app/
- **Public GitHub repository:** https://github.com/ailynventolerolimbuan-cmd/Currency_Pulse
- **Completed report:** https://docs.google.com/document/d/1nU_3hGFQ70VeFrPgXSHfS-o7f2jZlsgf/edit?usp=drivesdk&ouid=106512356711029747930&rtpof=true&sd=true
- **YouTube demo:**
https://youtube.com/shorts/9u45HqGmOHc?si=-PTYFONAyoYxgiU8
## Pre-submission checks

- [ ] Open both example API URLs in a browser and inspect the response arrays and fields used by the charts.
- [ ] Check the browser Network tab for successful API responses and the Console for errors.
- [ ] Test the selectors, refresh button, and all three charts.
- [ ] Test the deployed Vercel link on a phone.

Economic indicator values are annual and may not be available for the latest year. Exchange rates are historical reference rates. This dashboard is for educational and informational purposes, not financial advice.

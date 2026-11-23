# How this page updates

The page is a static file. It cannot receive a webhook.

When it is served over http or https, it reads `readings.json` from the same folder. On a `file://` open, the browser blocks that read. The numbers written in `index.html` remain the reading.

## Two clocks

- CPI-U (`CPIAUCSL`) is monthly. The October 2026 observation is 337.476. The next date shown on FRED was December 10, 2026. A new CPI print changes prices. It does not say a household covered the month.
- The survival pair is annual Consumer Expenditure income and spending. It changes when BLS publishes the next annual observation. FRED listed no next release date for the 2025 pair.

## What a job may write

`update.mjs` reads two named FRED series for the survival pair and CPI-U. It writes only values it received. If a response is missing or not a number, the file stays as it was.

GitHub Actions runs that job on the 10th, 11th, and 12th of each month, and whenever you start it by hand. A free FRED API key, stored as `FRED_API_KEY`, makes the read more reliable. The job still tries the public CSV if no key is set.

The live page has to be the GitHub Pages copy, not the file on your computer. A `file://` page cannot read the updated JSON.

The job does not estimate a missing cell. It does not turn the annual survey into a monthly release. It does not change a person's Your month. That check is typed in the browser and is not stored.

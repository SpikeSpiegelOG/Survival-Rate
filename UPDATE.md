# How this page updates

The page is a static file. It cannot receive a webhook.

When it is served over http or https, it reads `readings.json` from the same folder. On a `file://` open, the browser blocks that read. The numbers written in `index.html` remain the reading.

## Two clocks

- CPI-U (`CPIAUCSL`) is monthly. The October 2026 observation is 337.476. The next date shown on FRED was December 10, 2026. A new CPI print changes prices. It does not say a household covered the month.
- The survival pair is annual Consumer Expenditure income and spending. It changes when BLS publishes the next annual observation. FRED listed no next release date for the 2025 pair.

## What a job may write

A scheduled job runs outside this page. It reads a named FRED or BLS series, then replaces `readings.json` with the observation it actually received: series id, observation date, value, and source URL.

It does not estimate a missing cell. It does not turn the annual survey into a monthly release. It does not change a person's Your month. That check is typed in the browser and is not stored.

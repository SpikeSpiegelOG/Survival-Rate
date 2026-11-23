/**
 * Reads named public series and writes readings.json.
 * CPI-U is monthly. The survival pair is annual.
 * A missing or non-numeric response is left unchanged. Nothing is estimated.
 *
 *   node update.mjs
 *   FRED_API_KEY=... node update.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";

const filePath = new URL("./readings.json", import.meta.url);
const current = JSON.parse(readFileSync(filePath, "utf8"));
const key = process.env.FRED_API_KEY || "";

function fredUrl(series) {
  const base = key
    ? `https://api.stlouisfed.org/fred/series/observations?series_id=${series}&api_key=${key}&file_type=json&sort_order=desc&limit=1`
    : `https://fred.stlouisfed.org/graph/fredgraph.csv?id=${series}`;
  return base;
}

async function latest(series) {
  const response = await fetch(fredUrl(series), {
    headers: { "user-agent": "Survival-Rate/1.0 (public indicator; citation requested)" }
  });
  if (!response.ok) throw new Error(series + " " + response.status);
  const text = await response.text();
  if (key) {
    const row = JSON.parse(text).observations?.[0];
    const value = Number(row?.value);
    if (!row || !Number.isFinite(value)) throw new Error(series + " had no numeric observation");
    return { observation: row.date.slice(0, 7), value };
  }
  const rows = text.trim().split(/\r?\n/).slice(1).filter(Boolean);
  const last = rows[rows.length - 1];
  const [date, raw] = last.split(",");
  const value = Number(raw);
  if (!date || !Number.isFinite(value)) throw new Error(series + " had no numeric observation");
  return { observation: date.slice(0, 7), value };
}

const cpi = await latest("CPIAUCSL");
const income = await latest("CXUINCBFTAXLB0101M");
const spending = await latest("CXUTOTALEXPLB0101M");

if (income.observation !== spending.observation) {
  throw new Error("Income and spending observations do not match. File left unchanged.");
}

const next = {
  ...current,
  asOf: new Date().toISOString().slice(0, 10),
  cpi: {
    ...current.cpi,
    series: "CPIAUCSL",
    observation: cpi.observation,
    value: cpi.value,
    updated: new Date().toISOString().slice(0, 10),
    frequency: "Monthly",
    url: "https://fred.stlouisfed.org/series/CPIAUCSL"
  },
  survival: {
    ...current.survival,
    series: ["CXUINCBFTAXLB0101M", "CXUTOTALEXPLB0101M"],
    observation: income.observation.slice(0, 4),
    incomeBeforeTaxes: income.value,
    expenditures: spending.value,
    frequency: "Annual",
    url: "https://www.bls.gov/news.release/cesan.nr0.htm"
  }
};

writeFileSync(filePath, JSON.stringify(next, null, 2) + "\n");
const moved = next.survival.observation !== current.survival.observation;
console.log(
  "CPI " + next.cpi.observation + " " + next.cpi.value +
  "; survival " + next.survival.observation +
  (moved ? " changed" : " unchanged")
);

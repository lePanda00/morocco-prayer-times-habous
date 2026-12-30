#!/usr/bin/env node
// Command-line interface for morocco-prayer-times-habous.
// Zero dependencies; works with `npx morocco-prayer-times-habous`
// once the package is published on npm, or directly from a checkout:
//   node bin/morocco-prayer-times.mjs Casablanca 2026-12-29

import { CITIES, findCity, getPrayerTimes } from '../src/index.js'

const HELP = `morocco-prayer-times — offline Habous prayer times for Morocco

Usage:
  morocco-prayer-times [city] [YYYY-MM-DD] [options]
  morocco-prayer-times --cities
  morocco-prayer-times --help

Arguments:
  city            City name (accent-insensitive, e.g. fes, Fès, Casablanca).
                  Defaults to Casablanca.
  YYYY-MM-DD      Date (defaults to today).

Options:
  --date <date>   Date in YYYY-MM-DD format.
  --json          Print machine-readable JSON.
  --cities        List the ${CITIES.length} supported cities and exit.
  -h, --help      Show this help.

Examples:
  morocco-prayer-times
  morocco-prayer-times Fès 2026-12-29
  morocco-prayer-times --date 2026-12-29 --json Agadir
`

function fail(message, code = 1) {
  console.error(`Error: ${message}`)
  console.error('Run with --help for usage, or --cities to list supported cities.')
  process.exit(code)
}

const args = process.argv.slice(2)
let json = false
let date
const positional = []

for (let i = 0; i < args.length; i++) {
  const arg = args[i]
  if (arg === '-h' || arg === '--help') {
    console.log(HELP)
    process.exit(0)
  } else if (arg === '--cities') {
    for (const city of CITIES) console.log(`${city.name} (${city.region})`)
    console.log(`\n${CITIES.length} cities`)
    process.exit(0)
  } else if (arg === '--json') {
    json = true
  } else if (arg === '--date') {
    date = args[++i]
    if (!date) fail('--date needs a YYYY-MM-DD value', 2)
  } else if (arg.startsWith('--date=')) {
    date = arg.slice('--date='.length)
  } else if (arg.startsWith('-')) {
    fail(`unknown option: ${arg}`, 2)
  } else if (/^\d{4}-\d{2}-\d{2}$/.test(arg) && !date) {
    date = arg
  } else {
    positional.push(arg)
  }
}

if (date !== undefined) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  const parsed = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))
  const valid = parsed &&
    parsed.getUTCFullYear() === +m[1] &&
    parsed.getUTCMonth() === +m[2] - 1 &&
    parsed.getUTCDate() === +m[3]
  if (!valid) fail(`invalid date: ${date} (expected a real YYYY-MM-DD date)`, 2)
}

const cityName = positional.join(' ') || 'Casablanca'
const city = findCity(cityName)
if (!city) fail(`unknown city: ${cityName}`)

const result = getPrayerTimes({ city: city.name, date })
if (!result) fail(`could not compute prayer times for ${city.name}`)

if (json) {
  console.log(JSON.stringify(result, null, 2))
} else {
  const offset = result.utcOffset >= 0
    ? `UTC+${result.utcOffset}`
    : `UTC${result.utcOffset}`
  console.log(`${result.city.name} (${result.city.region}) — ${result.date} (${offset})`)
  console.log(
    `Hijri (arithmetic): ${result.hijri.day} ${result.hijri.monthName} ${result.hijri.year}`,
  )
  for (const t of result.times) {
    console.log(`${t.name.padEnd(9)} ${t.time}  ${t.ar}`)
  }
}

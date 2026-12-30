// Basic usage example. Run from the repository root:
//   node examples/basic/basic.mjs
import { getPrayerTimes, CITIES } from '../../src/index.js'

const result = getPrayerTimes({ date: '2026-12-29', city: 'Casablanca' })

console.log(`${result.city.name} — ${result.date} (UTC+${result.utcOffset})`)
console.log(`Hijri (arithmetic): ${result.hijri.day} ${result.hijri.monthName} ${result.hijri.year}`)
for (const t of result.times) {
  console.log(`${t.name.padEnd(9)} ${t.time}`)
}
console.log(`Cities available: ${CITIES.length}`)

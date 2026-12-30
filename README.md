# Morocco Prayer Times — Habous Method

![License: MIT](https://img.shields.io/badge/license-MIT-green)
![Node >= 18](https://img.shields.io/badge/node-%3E%3D18-brightgreen)
![Dependencies: 0](https://img.shields.io/badge/dependencies-0-blue)
![Tests: 59 passing](https://img.shields.io/badge/tests-59%20passing-brightgreen)

Offline prayer-time calculation for Morocco using the **Habous method**
(Moroccan Ministry of Habous and Islamic Affairs), as a zero-dependency
JavaScript library with **86 Moroccan cities**, plus a complete
**Zepp OS watch app** (Amazfit Bip Max) as a reference implementation.

No network, no API key, no server: the times are computed astronomically
on the device, which makes the library suitable for watches, embedded
devices, offline PWAs, mosque displays and privacy-sensitive apps.

## Why this exists

Most prayer-time libraries implement generic conventions (MWL, ISNA,
Egyptian, Umm al-Qura…). Morocco uses its own convention and precaution
margins, and Moroccan users compare the result with the official Habous
timetable posted in their mosque. This project implements that specific
method, validated in a real watch app used daily, and packages it so
other developers do not have to rediscover the parameters.

## The Habous method implemented here

| Prayer   | Rule                                             | Margin |
|----------|--------------------------------------------------|--------|
| Fajr     | Sun 19° below the horizon                        | 0 min  |
| Chourouk | Sunrise (sun 0.833° below the horizon)           | 0 min  |
| Dhuhr    | Solar noon                                       | +5 min |
| Asr      | Maliki school, shadow factor 1                   | +1 min |
| Maghrib  | Sunset (sun 0.833° below the horizon)            | +4 min |
| Isha     | Sun 17° below the horizon                        | 0 min  |

Margins are the Habous precaution margins, applied after rounding.
Morocco stays on **UTC+1** and moves to **UTC+0 during Ramadan**;
`moroccoUtcOffset()` approximates that switch with the arithmetic
Hijri calendar (see Limitations).

## Installation

The package is not published on npm yet. Until then, install from the
Git repository or vendor the two source files (`src/prayer.js`,
`src/cities.js` have no dependencies at all):

```bash
npm install github:lePanda00/morocco-prayer-times-habous
```

Requires Node ≥ 18, or any modern browser / JS runtime with ES modules.
TypeScript type definitions are included (`src/index.d.ts`, plus
`./cities` and `./prayer` subpath types) with no extra dependency.

## Usage

```js
import { getPrayerTimes, CITIES } from 'morocco-prayer-times-habous'

const result = getPrayerTimes({ date: '2026-12-29', city: 'Casablanca' })

console.log(`${result.city.name} — ${result.date} (UTC+${result.utcOffset})`)
console.log(`Hijri (arithmetic): ${result.hijri.day} ${result.hijri.monthName} ${result.hijri.year}`)
for (const t of result.times) {
  console.log(`${t.name.padEnd(9)} ${t.time}`)
}
console.log(`Cities available: ${CITIES.length}`)
```

Output (verified by running `examples/basic/basic.mjs`):

```text
Casablanca — 2026-12-29 (UTC+1)
Hijri (arithmetic): 19 Rajab 1448
Fajr      07:00
Chourouk  08:34
Dhuhr     13:37
Asr       16:13
Maghrib   18:34
Isha      19:54
Cities available: 86
```

### Command line

```bash
npx morocco-prayer-times-habous Casablanca 2026-12-29
npx morocco-prayer-times-habous --cities
npx morocco-prayer-times-habous --date 2026-12-29 --json Agadir
```

City names are accent-insensitive (`fes` matches Fès); the date defaults
to today and the city to Casablanca. From a checkout, the same CLI runs
as `node bin/morocco-prayer-times.mjs --help`.

### Live demo

`docs/index.html` is a self-contained demo page (no CDN) that imports the
real library from `../src/index.js`. To publish it with GitHub Pages,
enable Pages for branch `main`, folder `/` (repository root) in
Settings → Pages; the demo is then served at
`https://lePanda00.github.io/morocco-prayer-times-habous/docs/`.
Until Pages is enabled, opening the file through any static server from
the repository root works the same way.

### API

- `getPrayerTimes({ date, city, utcOffset, adjustMinutes })` — high-level
  API. `date` is a `Date` or `"YYYY-MM-DD"`; `city` is a city name
  (accent-insensitive, so `"fes"` matches Fès) or a `{ lat, lng }` object.
  Returns `{ city, date, utcOffset, hijri, times }` or `null`.
- `computeDay(year, month, day, lat, lng, utcOffset, adjustMinutes)` —
  low-level calculation returning entries with `minutes` since midnight.
- `CITIES` — 86 cities with `name`, `region`, `lat`, `lng`.
- `findCity(name)`, `cityByName(name)`, `nearestCity(lat, lng)` — lookups.
- `nextPrayer(nowMinutes, today, tomorrow)` — next adhan prayer.
- `hijriDate(year, month, day)` — arithmetic (tabular) Hijri date.
- `moroccoUtcOffset(year, month, day)` — `1`, or `0` during Ramadan
  (approximate, see Limitations).
- `fmtMinutes(minutes)`, `fmtCountdown(diffMin)` — formatting helpers
  (countdown labels are in French, as used by the reference app).
- `cityPages(perPage)`, `cityPageOf(name, perPage)`, `FAVORITE_CITIES` —
  helpers for paginated city pickers on small screens.

## Cities

86 cities across all 12 Moroccan regions (city-centre coordinates; a few
kilometres of offset change the result by less than one minute):

Agadir, Aït Melloul, Aït Ourir, Al Hoceima, Asilah, Azemmour, Azilal,
Azrou, Béni Mellal, Benguerir, Benslimane, Berkane, Berrechid, Biougra,
Bouarfa, Boujdour, Bouznika, Casablanca, Chefchaouen, Chichaoua, Dakhla,
Deroua, Demnate, Driouch, El Hajeb, El Jadida, Errachidia, Essaouira,
Fès, Figuig, Fnideq, Fquih Ben Salah, Guelmim, Guercif, Ifrane,
Imouzzer, Inezgane, Jerada, Kelaat Sraghna, Kénitra, Khenifra,
Khémisset, Khouribga, Ksar El Kébir, Laâyoune, Larache, Marrakech,
M'diq, Meknès, Midelt, Missour, Mohammedia, Moulay Idriss, Nador,
Nouaceur, Ouarzazate, Ouazzane, Oued Zem, Oujda, Oulad Teima, Rabat,
Safi, Salé, Sefrou, Settat, Sidi Bennour, Sidi Kacem, Sidi Slimane,
Skhirat, Smara, Souk El Arbaa, Tan-Tan, Tanger, Taourirt, Tarfaya,
Targuist, Taroudant, Taza, Témara, Tétouan, Tiflet, Tinghir, Tiznit,
Youssoufia, Zagora, Zaio.

Missing your city? Open an issue or a pull request — see
[CONTRIBUTING.md](CONTRIBUTING.md).

## Reference app: Prière Maroc for Amazfit Bip Max

`examples/zepp-os-bip-max/` contains the source of the Zepp OS app this
library was extracted from (v2.3.1): full-screen 432×514 UI, adhan sound,
system notifications, vibration, per-prayer modes, reminders, GPS city
detection and persistent alarms. Binary assets (fonts, images, audio)
are not shipped; its README explains how to obtain or regenerate them.

## Limitations — please read

Method, margins and discrepancy reporting are documented in
[docs/ACCURACY.md](docs/ACCURACY.md).

- **Accuracy ≈ 1–2 minutes** versus the official mosque timetable.
  City-centre coordinates, rounding and local mosque practice all play
  a role. Always confirm with your local mosque; the `adjustMinutes`
  option exists for exactly that.
- **Hijri date is arithmetic** (tabular calendar): within about ±1 day
  of the official announcement.
- **Ramadan clock change is approximated** by the arithmetic Hijri
  month. Morocco announces the exact switch dates each year; around
  Ramadan, pass an explicit `utcOffset` if you need exact control.
- Latitudes beyond ±66° return `null` (not relevant inside Morocco).

## Development

```bash
npm test          # 59 tests (library + reference-app source checks)
npm run example   # run the usage example above
npm run check:app # syntax-check the Zepp OS reference app
```

## Roadmap

Tracked as GitHub issues:

- Publish on npm once the API has been exercised by external users.
- Sourced comparison dataset against official Habous timetables
  (contributions welcome, with sources).
- More cities, and Arabic names for the existing 86 cities.
- PWA / mosque-display example built on the library.
- Zepp OS app: additional Amazfit models, Qibla direction.

## Contributing

Bug reports with a city, a date and the official timetable value are
especially valuable. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © 2026 Mehdi NOIRA

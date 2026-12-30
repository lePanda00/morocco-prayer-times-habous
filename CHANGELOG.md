# Changelog

All notable changes to this project are documented here.
The library follows semantic versioning from 1.0.0; the reference
watch app keeps its own version line (2.3.1 at extraction time).

## [1.1.0] — 2026-12-30 (library)

- TypeScript type definitions for the main entry point and the
  `./cities` / `./prayer` subpaths, wired through `types` and
  `exports` conditions in `package.json` (still zero dependencies).
- Command-line interface (`bin/morocco-prayer-times.mjs`):
  `morocco-prayer-times [city] [YYYY-MM-DD]`, `--cities`, `--json`,
  `--help`, accent-insensitive city names.
- Self-contained live demo page (`docs/index.html`, no CDN) importing
  the real library, ready for GitHub Pages from the repository root.
- Accuracy documentation (`docs/ACCURACY.md`): method, margins,
  limits, and how to report a discrepancy with an official source.
- 59 automated tests (9 new: CLI behaviour, declaration coverage,
  packaging wiring); CI on Node 18, 20 and 22.

## [1.0.0] — 2026-12-30 (library)

First public release of the library, extracted from the Prière Maroc
Zepp OS app:

- Habous-method calculation (Fajr 19°, Isha 17°, Maliki Asr,
  precaution margins Dhuhr +5 / Asr +1 / Maghrib +4).
- 86 Moroccan cities with regions and coordinates.
- High-level `getPrayerTimes()` API, accent-insensitive `findCity()`,
  `nearestCity()`, `nextPrayer()`, arithmetic `hijriDate()`,
  `moroccoUtcOffset()` Ramadan approximation.
- Zepp OS reference app source included under `examples/`
  (binary assets excluded, see its README).
- 50 automated tests; CI on Node 18, 20 and 22.

## Reference app history (Prière Maroc, Amazfit Bip Max)

Developed and iterated on a real device in December 2026.

### [2.3.1] — 2026-12-29
- Fixed settings switches becoming unresponsive after the first tap
  (tap zone is now re-registered after every redraw). 66 checks.

### [2.3.0] — 2026-12-29
- Toggle redraw fix, Deroua added (86 cities), progress bar toward
  the next prayer, Ramadan countdown.

### [2.2.0] — 2026-12-29
- Transparent-corner app icon, larger settings rows with instant
  in-place updates (no screen reload).

### [2.1.0] — 2026-12-29
- Runtime display scaling, vertical swipes consumed, Morocco
  timezone by default (UTC+1, UTC+0 in Ramadan), faster startup
  (deferred alarms/GPS, 12 h alarm cache), redesigned adhan screen.

### [2.0.0] — 2026-12-29
- Complete redesign ("style C": pure black, emerald, vertical
  timeline), strict anti-scroll one-page swiper.

### [1.1.0] — 2026-12-29
- Full-screen layout fixes after on-device feedback (status bar
  hidden, edge-to-edge content, paginated city picker).

### [1.0.0] — 2026-12-29
- First version: offline Habous times for 85 cities, adhan sound,
  notifications, vibration, reminders, per-prayer modes, persistent
  alarms over a 4-day horizon, arithmetic Hijri date.

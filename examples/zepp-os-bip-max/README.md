# Prière Maroc — Zepp OS reference app (Amazfit Bip Max)

Source of the watch app the library in `../../src` was extracted from
(v2.3.1, 432×514, target `pikew`): offline Habous prayer times for
86 Moroccan cities, adhan sound, system notifications, vibration,
reminders, per-prayer modes, GPS city detection, persistent alarms
over a 4-day horizon, arithmetic Hijri date, Morocco timezone by
default (UTC+1, UTC+0 during Ramadan).

The UI text is in French, as shipped to its users.

## What is not in this folder

Binary assets are intentionally **not committed** to this repository:

- `assets/pikew/fonts/` — subsetted Poppins SemiBold, Lato SemiBold
  and Exo 2 Bold. All three families are available under the SIL Open
  Font License from Google Fonts; download the full fonts there and
  subset them to the glyphs you need (for example with
  `fonttools subset`).
- `assets/pikew/images/` and `assets/pikew/icon.png` — generated
  icons and Arabic prayer names, rendered at exact pixel sizes.
  Regenerate equivalents with any image tool (Pillow, Figma…):
  crescent, pin, gear, speaker, check and bell icons, plus the six
  Arabic names (الفجر، الشروق، الظهر، العصر، المغرب، العشاء).
- `assets/pikew/audio/adhan_full.mp3` / `adhan_short.mp3` — the
  original build used the CC0 recording "Beautiful adhan" by
  Adam-synagda from Wikimedia Commons, re-encoded mono 64 kbps.
  Download it from Wikimedia Commons (search the title) or use any
  recording you have the rights to, and place the two files at those
  paths.

## Build

Requires the Zepp OS Zeus CLI (`@zeppos/zeus-cli`, declared in
`package.json`):

```bash
npm install
npx zeus build
```

Note: `app.json` ships with a placeholder `appId` (20892). Replace it
with your own app ID from the Zepp developer console before any store
publication. For developer-mode QR installation, the package must use
`packageInfo.mode: preview`, otherwise Zepp refuses it with
"Only preview packages are supported".

## Layout

- `page/` — home, city picker, settings, prayer modes, alert screen
- `utils/` — prayer calculation, cities, UI helpers, settings store,
  alarm scheduling, adhan playback
- `app-service/reminder.js` — background reminder service

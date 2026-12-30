// Prayer times — local astronomical calculation, no server, no network.
// Morocco method (Ministry of Habous): Fajr with the sun 19 degrees
// below the horizon, Isha at 17 degrees, Maliki Asr (shadow factor 1),
// Dhuhr at solar noon, Maghrib at sunset, Chourouk at sunrise.
// Habous precaution margins, applied after rounding: Fajr 0,
// Dhuhr +5, Asr +1, Maghrib +4, Isha 0 minutes.
// Expected accuracy is about 1-2 minutes versus the official
// mosque timetable; always confirm with your local mosque.

const D2R = Math.PI / 180
const R2D = 180 / Math.PI

function fixAngle(a) { a = a % 360; return a < 0 ? a + 360 : a }
function fixHour(h) { h = h % 24; return h < 0 ? h + 24 : h }
function sinD(d) { return Math.sin(d * D2R) }
function cosD(d) { return Math.cos(d * D2R) }
function tanD(d) { return Math.tan(d * D2R) }
function asinD(x) { return Math.asin(x) * R2D }
function acosD(x) { return Math.acos(x) * R2D }
function atan2D(y, x) { return Math.atan2(y, x) * R2D }
function acotD(x) { return Math.atan(1 / x) * R2D }

function julianDay(year, month, day) {
  if (month <= 2) { year -= 1; month += 12 }
  const a = Math.floor(year / 100)
  const b = 2 - a + Math.floor(a / 4)
  return Math.floor(365.25 * (year + 4716)) +
    Math.floor(30.6001 * (month + 1)) + day + b - 1524.5
}

function sunPosition(jd) {
  const d = jd - 2451545.0
  const g = fixAngle(357.529 + 0.98560028 * d)
  const q = fixAngle(280.459 + 0.98564736 * d)
  const l = fixAngle(q + 1.915 * sinD(g) + 0.02 * sinD(2 * g))
  const e = 23.439 - 0.00000036 * d
  let ra = atan2D(cosD(e) * sinD(l), cosD(l)) / 15
  ra = fixHour(ra)
  const decl = asinD(sinD(e) * sinD(l))
  const eqt = q / 15 - ra
  return { decl, eqt }
}

function hourAngle(angle, lat, decl) {
  const cosH = (-sinD(angle) - sinD(lat) * sinD(decl)) / (cosD(lat) * cosD(decl))
  if (cosH < -1 || cosH > 1) return null
  return acosD(cosH) / 15
}

export const PRAYERS = [
  { key: 'Fajr', name: 'Fajr', ar: 'الفجر', margin: 0, adhan: true },
  { key: 'Chourouk', name: 'Chourouk', ar: 'الشروق', margin: 0, adhan: false },
  { key: 'Dhuhr', name: 'Dhuhr', ar: 'الظهر', margin: 5, adhan: true },
  { key: 'Asr', name: 'Asr', ar: 'العصر', margin: 1, adhan: true },
  { key: 'Maghrib', name: 'Maghrib', ar: 'المغرب', margin: 4, adhan: true },
  { key: 'Isha', name: 'Isha', ar: 'العشاء', margin: 0, adhan: true },
]

// Returns [{key, name, ar, adhan, minutes}] with local minutes since
// midnight, or null when the calculation is impossible at this latitude.
export function computeDay(year, month, day, lat, lng, tzHours, adjustMin) {
  try {
    if (typeof lat !== 'number' || typeof lng !== 'number' ||
        isNaN(lat) || isNaN(lng) || Math.abs(lat) > 66) return null
    const jd = julianDay(year, month, day) - lng / (15 * 24)
    const sun = sunPosition(jd)
    const noon = fixHour(12 - sun.eqt)
    const toLocal = (h) => fixHour(h + tzHours - lng / 15) * 60
    const fajrHa = hourAngle(19, lat, sun.decl)
    const ishaHa = hourAngle(17, lat, sun.decl)
    const sunHa = hourAngle(0.833, lat, sun.decl)
    const asrAngle = -acotD(1 + tanD(Math.abs(lat - sun.decl)))
    const asrHa = hourAngle(asrAngle, lat, sun.decl)
    if (fajrHa === null || ishaHa === null || sunHa === null || asrHa === null) return null
    const raw = [
      toLocal(noon - fajrHa),
      toLocal(noon - sunHa),
      toLocal(noon),
      toLocal(noon + asrHa),
      toLocal(noon + sunHa),
      toLocal(noon + ishaHa),
    ]
    const adj = typeof adjustMin === 'number' ? adjustMin : 0
    return PRAYERS.map((p, i) => ({
      key: p.key, name: p.name, ar: p.ar, adhan: p.adhan,
      minutes: Math.round(raw[i]) + p.margin + adj,
    }))
  } catch (e) {
    return null
  }
}

export function pad2(n) { return n < 10 ? '0' + n : '' + n }

export function fmtMinutes(minutes) {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440
  return pad2(Math.floor(m / 60)) + ':' + pad2(m % 60)
}

// French countdown label: "dans 33 min" / "dans 1 h 05" / "maintenant"
export function fmtCountdown(diffMin) {
  if (diffMin <= 0) return 'maintenant'
  if (diffMin < 60) return 'dans ' + diffMin + ' min'
  return 'dans ' + Math.floor(diffMin / 60) + ' h ' + pad2(diffMin % 60)
}

// Next adhan prayer from today's and tomorrow's entries
// (tomorrow shifted by +1440 minutes).
// Returns {entry, diffMin, dayOffset} or null.
export function nextPrayer(nowMinutes, today, tomorrow) {
  const all = []
  ;(today || []).forEach((e) => { if (e.adhan) all.push({ entry: e, at: e.minutes, dayOffset: 0 }) })
  ;(tomorrow || []).forEach((e) => { if (e.adhan) all.push({ entry: e, at: e.minutes + 1440, dayOffset: 1 }) })
  for (let i = 0; i < all.length; i++) {
    if (all[i].at > nowMinutes) {
      return { entry: all[i].entry, diffMin: Math.ceil(all[i].at - nowMinutes), dayOffset: all[i].dayOffset }
    }
  }
  return null
}

const HIJRI_MONTHS = ['Mouharram', 'Safar', 'Rabi al-awwal', 'Rabi ath-thani',
  'Joumada al-oula', 'Joumada ath-thania', 'Rajab', 'Chaabane', 'Ramadan',
  'Chawwal', 'Dhou al-qiada', 'Dhou al-hijja']

// Arithmetic (tabular) Hijri calendar: within about +/-1 day of the
// official announcement, which is enough for display purposes.
export function hijriDate(year, month, day) {
  const jd = Math.floor(julianDay(year, month, day) + 0.5)
  let l = jd - 1948440 + 10632
  const n = Math.floor((l - 1) / 10631)
  l = l - 10631 * n + 354
  const j = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238)
  l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29
  const m = Math.floor((24 * l) / 709)
  const d = l - Math.floor((709 * m) / 24)
  const y = 30 * n + j - 30
  return { day: d, month: m, monthName: HIJRI_MONTHS[m - 1] || '', year: y }
}

export const DAYS_FR = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
export const MONTHS_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']

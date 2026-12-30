// morocco-prayer-times-habous — public API.
//
// Offline prayer-time calculation for Morocco using the Habous
// method, extracted from the "Prière Maroc" Zepp OS watch app
// (see examples/zepp-os-bip-max). Zero dependencies, no network.

import { computeDay, hijriDate } from './prayer.js'
import { CITIES, cityByName } from './cities.js'

export {
  PRAYERS,
  computeDay,
  fmtMinutes,
  fmtCountdown,
  nextPrayer,
  hijriDate,
  DAYS_FR,
  MONTHS_FR,
} from './prayer.js'

export {
  CITIES,
  FAVORITE_CITIES,
  cityByName,
  nearestCity,
  cityPages,
  cityPageOf,
} from './cities.js'

function normalizeName(name) {
  return String(name)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’]/g, "'")
    .trim()
}

/**
 * Find a city by name, ignoring case and accents
 * (for example "fes", "Fès" and "FES" all match Fès).
 * Returns the city object, or null when there is no match.
 */
export function findCity(name) {
  const wanted = normalizeName(name)
  for (const city of CITIES) {
    if (normalizeName(city.name) === wanted) return city
  }
  return null
}

/**
 * Morocco UTC offset in hours for a Gregorian date.
 * Morocco stays on UTC+1 and moves to UTC+0 during Ramadan.
 * This helper approximates Ramadan with the arithmetic Hijri
 * calendar (month 9), so it can differ by a day or two from the
 * officially announced clock changes. Pass an explicit
 * `utcOffset` to getPrayerTimes when you need exact control.
 */
export function moroccoUtcOffset(year, month, day) {
  try {
    return hijriDate(year, month, day).month === 9 ? 0 : 1
  } catch (e) {
    return 1
  }
}

/**
 * Prayer times for one day.
 *
 * @param {object} options
 * @param {Date|string} [options.date] Date object or "YYYY-MM-DD"
 *   (defaults to today, local time).
 * @param {string|object} [options.city] City name from CITIES
 *   (accent-insensitive) or a {lat, lng} object.
 *   Defaults to Casablanca.
 * @param {number} [options.utcOffset] UTC offset in hours.
 *   Defaults to moroccoUtcOffset() for the date.
 * @param {number} [options.adjustMinutes] Manual adjustment
 *   applied to every prayer, in minutes (default 0).
 * @returns {{city: object, date: string, utcOffset: number,
 *   hijri: object, times: Array} | null}
 *   `times` entries are {key, name, ar, adhan, minutes, time}
 *   where `time` is "HH:MM". Returns null when the calculation
 *   is impossible for the given coordinates.
 */
export function getPrayerTimes(options = {}) {
  let year, month, day
  const date = options.date
  if (typeof date === 'string') {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
    if (!m) return null
    year = Number(m[1]); month = Number(m[2]); day = Number(m[3])
  } else {
    const d = date instanceof Date ? date : new Date()
    year = d.getFullYear(); month = d.getMonth() + 1; day = d.getDate()
  }

  let city
  if (options.city && typeof options.city === 'object') {
    city = options.city
  } else if (typeof options.city === 'string') {
    city = findCity(options.city)
    if (!city) return null
  } else {
    city = cityByName('Casablanca')
  }

  const utcOffset = typeof options.utcOffset === 'number'
    ? options.utcOffset
    : moroccoUtcOffset(year, month, day)
  const adjust = typeof options.adjustMinutes === 'number'
    ? options.adjustMinutes
    : 0

  const entries = computeDay(year, month, day, city.lat, city.lng, utcOffset, adjust)
  if (!entries) return null

  const pad = (n) => (n < 10 ? '0' + n : '' + n)
  return {
    city,
    date: year + '-' + pad(month) + '-' + pad(day),
    utcOffset,
    hijri: hijriDate(year, month, day),
    times: entries.map((e) => ({
      ...e,
      time: pad(Math.floor(((e.minutes % 1440) + 1440) % 1440 / 60)) +
        ':' + pad(((e.minutes % 60) + 60) % 60),
    })),
  }
}

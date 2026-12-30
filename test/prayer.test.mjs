// Library tests, ported and adapted from the original watch-app
// test suite (66 checks, including UI layout checks). UI-specific
// checks live in test/zepp-app.test.mjs.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  CITIES,
  PRAYERS,
  cityByName,
  cityPageOf,
  cityPages,
  computeDay,
  findCity,
  fmtCountdown,
  fmtMinutes,
  getPrayerTimes,
  hijriDate,
  moroccoUtcOffset,
  nearestCity,
  nextPrayer,
  FAVORITE_CITIES,
} from '../src/index.js'

const casa = cityByName('Casablanca')
const day = computeDay(2026, 12, 29, casa.lat, casa.lng, 1, 0)
const byKey = Object.fromEntries(day.map((e) => [e.key, e.minutes]))

test('Casablanca 2026-12-29 computes six entries', () => {
  assert.equal(day.length, 6)
  assert.deepEqual(day.map((e) => e.key),
    ['Fajr', 'Chourouk', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'])
})

test('times are strictly increasing', () => {
  for (let i = 1; i < day.length; i++) {
    assert.ok(day[i].minutes > day[i - 1].minutes)
  }
})

test('Fajr is about 07:00 in Casablanca on 2026-12-29', () => {
  assert.ok(Math.abs(byKey.Fajr - 7 * 60) <= 4, fmtMinutes(byKey.Fajr))
})

test('Maghrib is about 18:33 in Casablanca on 2026-12-29', () => {
  assert.ok(Math.abs(byKey.Maghrib - (18 * 60 + 33)) <= 4, fmtMinutes(byKey.Maghrib))
})

test('Isha is about 19:55 in Casablanca on 2026-12-29', () => {
  assert.ok(Math.abs(byKey.Isha - (19 * 60 + 55)) <= 5, fmtMinutes(byKey.Isha))
})

test('UTC+0 shifts every time by exactly -60 minutes', () => {
  const ramadan = computeDay(2026, 12, 29, casa.lat, casa.lng, 0, 0)
  ramadan.forEach((e, i) => assert.equal(e.minutes, day[i].minutes - 60))
})

test('manual adjustment applies to every prayer', () => {
  const adj = computeDay(2026, 12, 29, casa.lat, casa.lng, 1, 2)
  adj.forEach((e, i) => assert.equal(e.minutes, day[i].minutes + 2))
})

test('Habous margins are part of the method definition', () => {
  assert.deepEqual(PRAYERS.map((p) => p.margin), [0, 0, 5, 1, 4, 0])
})

test('only Chourouk has no adhan', () => {
  assert.deepEqual(PRAYERS.filter((p) => !p.adhan).map((p) => p.key), ['Chourouk'])
})

test('invalid coordinates return null instead of throwing', () => {
  assert.equal(computeDay(2026, 12, 29, NaN, -7.5, 1, 0), null)
  assert.equal(computeDay(2026, 12, 29, 80, -7.5, 1, 0), null)
  assert.equal(computeDay(2026, 12, 29, 'x', -7.5, 1, 0), null)
})

test('86 cities with unique names', () => {
  assert.equal(CITIES.length, 86)
  assert.equal(new Set(CITIES.map((c) => c.name)).size, 86)
})

test('every city has plausible Morocco coordinates', () => {
  for (const c of CITIES) {
    assert.ok(c.lat > 20 && c.lat < 37, c.name + ' lat')
    assert.ok(c.lng > -18 && c.lng < -0.5, c.name + ' lng')
    assert.ok(c.region.length > 0, c.name + ' region')
  }
})

test('all 86 cities compute in summer and winter', () => {
  for (const c of CITIES) {
    assert.ok(computeDay(2026, 6, 21, c.lat, c.lng, 1, 0), c.name + ' summer')
    assert.ok(computeDay(2026, 12, 21, c.lat, c.lng, 1, 0), c.name + ' winter')
  }
})

test('Deroua is present', () => {
  assert.ok(CITIES.some((c) => c.name === 'Deroua'))
})

test('nearestCity finds Casablanca and Agadir', () => {
  assert.equal(nearestCity(33.59, -7.61).name, 'Casablanca')
  assert.equal(nearestCity(30.42, -9.60).name, 'Agadir')
})

test('cityByName falls back to Casablanca', () => {
  assert.equal(cityByName('Nowhere').name, 'Casablanca')
})

test('findCity is case- and accent-insensitive', () => {
  assert.equal(findCity('fes').name, 'Fès')
  assert.equal(findCity('FÈS').name, 'Fès')
  assert.equal(findCity('  rabat ').name, 'Rabat')
  assert.equal(findCity('Nowhere'), null)
})

test('nextPrayer at 15:39 is Asr', () => {
  const tomorrow = computeDay(2026, 12, 30, casa.lat, casa.lng, 1, 0)
  const next = nextPrayer(15 * 60 + 39, day, tomorrow)
  assert.equal(next.entry.key, 'Asr')
  assert.equal(next.dayOffset, 0)
})

test('nextPrayer at 21:00 is tomorrow Fajr', () => {
  const tomorrow = computeDay(2026, 12, 30, casa.lat, casa.lng, 1, 0)
  const next = nextPrayer(21 * 60, day, tomorrow)
  assert.equal(next.entry.key, 'Fajr')
  assert.equal(next.dayOffset, 1)
})

test('nextPrayer skips Chourouk', () => {
  const tomorrow = computeDay(2026, 12, 30, casa.lat, casa.lng, 1, 0)
  const next = nextPrayer(byKey.Fajr + 1, day, tomorrow)
  assert.equal(next.entry.key, 'Dhuhr')
})

test('fmtCountdown French labels', () => {
  assert.equal(fmtCountdown(33), 'dans 33 min')
  assert.equal(fmtCountdown(65), 'dans 1 h 05')
  assert.equal(fmtCountdown(0), 'maintenant')
})

test('fmtMinutes wraps around midnight', () => {
  assert.equal(fmtMinutes(0), '00:00')
  assert.equal(fmtMinutes(1440 + 65), '01:05')
  assert.equal(fmtMinutes(-30), '23:30')
})

test('arithmetic Hijri date for 2026-12-29 is Rajab 1448', () => {
  const h = hijriDate(2026, 12, 29)
  assert.equal(h.monthName, 'Rajab')
  assert.equal(h.year, 1448)
  assert.ok(h.day >= 18 && h.day <= 22)
})

test('moroccoUtcOffset is +1 outside Ramadan', () => {
  assert.equal(moroccoUtcOffset(2026, 12, 29), 1)
})

test('getPrayerTimes matches the low-level calculation', () => {
  const r = getPrayerTimes({ date: '2026-12-29', city: 'Casablanca', utcOffset: 1 })
  assert.equal(r.city.name, 'Casablanca')
  assert.equal(r.date, '2026-12-29')
  assert.deepEqual(r.times.map((t) => t.minutes), day.map((e) => e.minutes))
  assert.equal(r.times[0].time, fmtMinutes(byKey.Fajr))
})

test('getPrayerTimes accepts raw coordinates', () => {
  const r = getPrayerTimes({
    date: '2026-12-29',
    city: { name: 'Custom', lat: casa.lat, lng: casa.lng },
    utcOffset: 1,
  })
  assert.deepEqual(r.times.map((t) => t.minutes), day.map((e) => e.minutes))
})

test('getPrayerTimes rejects unknown city and bad date', () => {
  assert.equal(getPrayerTimes({ date: '2026-12-29', city: 'Nowhere' }), null)
  assert.equal(getPrayerTimes({ date: '29/12/2026', city: 'Rabat' }), null)
})

test('city pages cover all 86 cities, favorites first', () => {
  const pages = cityPages(6)
  assert.equal(pages[0].length, 6)
  assert.equal(pages[0][0].name, 'Casablanca')
  const all = pages.slice(1).flat()
  assert.equal(all.length, 86)
  assert.equal(new Set(all.map((c) => c.name)).size, 86)
  assert.ok(pages.every((pg) => pg.length <= 6))
})

test('cityPageOf and favorites are consistent', () => {
  assert.ok(cityPageOf('Casablanca', 6) >= 1)
  assert.ok(FAVORITE_CITIES.every((n) => cityByName(n).name === n))
})

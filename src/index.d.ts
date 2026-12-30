import type { City } from './cities.js'
import type { HijriDate, PrayerEntry } from './prayer.js'

export * from './cities.js'
export * from './prayer.js'
export type { City } from './cities.js'
export type {
  HijriDate,
  NextPrayerResult,
  PrayerDefinition,
  PrayerEntry,
  PrayerKey,
} from './prayer.js'

export interface Coordinates {
  lat: number
  lng: number
  name?: string
  region?: string
}

export interface PrayerTimeEntry extends PrayerEntry {
  /** Local time formatted as "HH:MM". */
  time: string
}

export interface GetPrayerTimesOptions {
  /** Date object or "YYYY-MM-DD" (defaults to today, local time). */
  date?: Date | string
  /** City name from CITIES (accent-insensitive) or coordinates. Defaults to Casablanca. */
  city?: string | Coordinates
  /** UTC offset in hours. Defaults to moroccoUtcOffset() for the date. */
  utcOffset?: number
  /** Manual adjustment applied to every prayer, in minutes. */
  adjustMinutes?: number
}

export interface PrayerTimesResult {
  city: City | Coordinates
  date: string
  utcOffset: number
  hijri: HijriDate
  times: PrayerTimeEntry[]
}

export declare function findCity(name: string): City | null
export declare function moroccoUtcOffset(
  year: number,
  month: number,
  day: number,
): 0 | 1
export declare function getPrayerTimes(
  options?: GetPrayerTimesOptions,
): PrayerTimesResult | null

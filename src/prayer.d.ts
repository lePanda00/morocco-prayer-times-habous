export type PrayerKey =
  | 'Fajr'
  | 'Chourouk'
  | 'Dhuhr'
  | 'Asr'
  | 'Maghrib'
  | 'Isha'

export interface PrayerDefinition {
  key: PrayerKey
  name: string
  ar: string
  margin: number
  adhan: boolean
}

export interface PrayerEntry {
  key: PrayerKey
  name: string
  ar: string
  adhan: boolean
  /** Local minutes since midnight (may fall outside 0–1439 after adjustments). */
  minutes: number
}

export interface HijriDate {
  day: number
  month: number
  monthName: string
  year: number
}

export interface NextPrayerResult {
  entry: PrayerEntry
  diffMin: number
  dayOffset: 0 | 1
}

export declare const PRAYERS: PrayerDefinition[]
export declare const DAYS_FR: string[]
export declare const MONTHS_FR: string[]

export declare function computeDay(
  year: number,
  month: number,
  day: number,
  lat: number,
  lng: number,
  tzHours: number,
  adjustMin?: number,
): PrayerEntry[] | null

export declare function pad2(n: number): string
export declare function fmtMinutes(minutes: number): string
export declare function fmtCountdown(diffMin: number): string
export declare function nextPrayer(
  nowMinutes: number,
  today: PrayerEntry[],
  tomorrow: PrayerEntry[],
): NextPrayerResult | null
export declare function hijriDate(
  year: number,
  month: number,
  day: number,
): HijriDate

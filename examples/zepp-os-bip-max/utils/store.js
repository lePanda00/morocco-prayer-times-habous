// Réglages persistés sur la montre (localStorage Zepp OS).
import { localStorage } from '@zos/storage'
import { cityByName, nearestCity } from './cities'
import { hijriDate } from './prayer'

const KEY = 'priere_maroc_settings_v1'

export const DEFAULT_SETTINGS = {
  city: 'Casablanca',
  gps: false,
  gpsLat: null,
  gpsLng: null,
  gpsAt: 0,
  adhan: true,        // adhan sonore global
  vibrate: true,      // vibration globale
  notify: true,       // notifications système
  reminderMin: 10,    // rappel avant la prière (0 = aucun)
  duration: 'full',   // 'full' adhan complet / 'short' 35 s
  volume: 80,         // 0..100
  fajrSoft: false,    // Fajr en vibration seule
  adjustMin: 0,       // ajustement manuel global (minutes)
  tzMode: 'maroc',    // 'maroc' (UTC+1, 0 au Ramadan) / 'auto' (montre)
  modes: {            // par prière : adhan / vibration / notification / off
    Fajr: 'adhan', Dhuhr: 'adhan', Asr: 'adhan', Maghrib: 'adhan', Isha: 'adhan',
  },
}

function merge(base, extra) {
  const out = {}
  Object.keys(base).forEach((k) => { out[k] = base[k] })
  if (extra && typeof extra === 'object') {
    Object.keys(extra).forEach((k) => {
      if (k === 'modes' && extra.modes && typeof extra.modes === 'object') {
        out.modes = {}
        Object.keys(base.modes).forEach((m) => {
          out.modes[m] = typeof extra.modes[m] === 'string' ? extra.modes[m] : base.modes[m]
        })
      } else if (k in base) {
        out[k] = extra[k]
      }
    })
  }
  return out
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return merge(DEFAULT_SETTINGS, JSON.parse(raw))
  } catch (e) {}
  return merge(DEFAULT_SETTINGS, null)
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings))
    return true
  } catch (e) {
    return false
  }
}

// Position effective : GPS si activé et fix connu, sinon ville choisie.
export function resolveLocation(settings) {
  if (settings.gps && typeof settings.gpsLat === 'number' &&
      typeof settings.gpsLng === 'number') {
    const near = nearestCity(settings.gpsLat, settings.gpsLng)
    return {
      name: near ? near.name : 'Position GPS',
      region: 'Position GPS',
      lat: settings.gpsLat,
      lng: settings.gpsLng,
      gps: true,
    }
  }
  const c = cityByName(settings.city)
  return { name: c.name, region: c.region, lat: c.lat, lng: c.lng, gps: false }
}

// Décalage fuseau de la montre en heures (Maroc : +1, 0 au Ramadan).
export function tzHours(date) {
  try {
    return -date.getTimezoneOffset() / 60
  } catch (e) {
    return 1
  }
}

// Fuseau effectif des horaires affichés. Par défaut le Maroc
// (UTC+1, UTC+0 pendant le Ramadan) même si la montre est réglée
// sur un autre fuseau (photo v2.0 : montre en GMT, horaires -1 h).
export function effectiveTz(settings, date) {
  if (settings && settings.tzMode === 'auto') return tzHours(date)
  try {
    const h = hijriDate(date.getFullYear(), date.getMonth() + 1, date.getDate())
    return h.month === 9 ? 0 : 1
  } catch (e) {
    return 1
  }
}

// Écart minutes entre l'heure affichée (fuseau effectif) et
// l'horloge de la montre, pour countdown et alarmes exacts.
export function tzShiftMin(settings, date) {
  return Math.round((effectiveTz(settings, date) - tzHours(date)) * 60)
}

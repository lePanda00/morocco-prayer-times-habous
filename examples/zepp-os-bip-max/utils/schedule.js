// Programmation des alarmes persistantes (@zos/alarm, API 3.0).
// - À l'heure de la prière : alarme qui ouvre page/alert (adhan
//   sonore + vibration + notification, bouton Arrêter).
// - Rappel avant : alarme vers app-service/reminder (notification
//   système + vibration, sans ouvrir l'app).
// Horizon 4 jours, reprogrammé à chaque ouverture de l'app, à
// chaque changement de réglage et à chaque alerte : la chaîne se
// prolonge toute seule. store:true = survit au redémarrage.
//
// Deux écritures d'option coexistent selon les sources Zepp :
// le template officiel du CLI utilise {file, date, repeat_type:
// ONCE}, la doc en ligne {url, time, repeat_type: REPEAT_ONCE}.
// On envoie les deux formes dans le même appel ; le firmware lit
// celle qu'il connaît.
import * as alarmMgr from '@zos/alarm'
import { computeDay } from './prayer'
import { resolveLocation, effectiveTz, tzShiftMin } from './store'
import { localStorage } from '@zos/storage'

const HORIZON_DAYS = 4

function setAlarm(target, isPage, whenMs, paramObj) {
  const ts = Math.round(whenMs / 1000)
  const param = JSON.stringify(paramObj)
  const option = {
    url: target,
    file: target,
    time: ts,
    date: ts,
    param,
    store: true,
  }
  if (typeof alarmMgr.ONCE !== 'undefined') option.repeat_type = alarmMgr.ONCE
  else if (typeof alarmMgr.REPEAT_ONCE !== 'undefined') option.repeat_type = alarmMgr.REPEAT_ONCE
  try {
    return alarmMgr.set(option)
  } catch (e) {
    return 0
  }
}

export function cancelAllAlarms() {
  try {
    const ids = alarmMgr.getAllAlarms() || []
    ids.forEach((alarmId) => {
      try { alarmMgr.cancel(alarmId) } catch (e) {}
    })
    return ids.length
  } catch (e) {
    return 0
  }
}

// Mode effectif d'une prière en tenant compte des réglages globaux.
export function effectiveMode(settings, key) {
  let mode = (settings.modes && settings.modes[key]) || 'adhan'
  if (mode === 'off') return 'off'
  if (key === 'Fajr' && settings.fajrSoft && mode === 'adhan') mode = 'vibration'
  if (mode === 'adhan' && !settings.adhan) mode = settings.vibrate ? 'vibration' : 'notification'
  if (mode === 'vibration' && !settings.vibrate) mode = 'notification'
  if (mode === 'notification' && !settings.notify) return 'off'
  return mode
}

// Reprogramme toutes les alarmes. Renvoie le nombre d'alarmes posées.
export function scheduleAll(settings) {
  cancelAllAlarms()
  const loc = resolveLocation(settings)
  const now = new Date()
  const nowMs = now.getTime()
  let count = 0
  for (let d = 0; d < HORIZON_DAYS; d++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d)
    const entries = computeDay(
      date.getFullYear(), date.getMonth() + 1, date.getDate(),
      loc.lat, loc.lng, effectiveTz(settings, date), settings.adjustMin)
    if (!entries) continue
    entries.forEach((e) => {
      if (!e.adhan) return
      const mode = effectiveMode(settings, e.key)
      if (mode === 'off') return
      const at = new Date(date.getFullYear(), date.getMonth(), date.getDate(),
        0, e.minutes - tzShiftMin(settings, date), 0).getTime()
      // Rappel avant la prière (notification seule, en arrière-plan)
      if (settings.notify && settings.reminderMin > 0) {
        const remindAt = at - settings.reminderMin * 60000
        if (remindAt > nowMs + 5000) {
          const rid = setAlarm('app-service/reminder', false, remindAt, {
            type: 'reminder', prayer: e.key, name: e.name, ar: e.ar,
            minutes: e.minutes, city: loc.name, inMin: settings.reminderMin,
          })
          if (rid) count++
        }
      }
      if (at <= nowMs + 5000) return
      if (mode === 'notification') {
        const nid = setAlarm('app-service/reminder', false, at, {
          type: 'prayer-notify', prayer: e.key, name: e.name, ar: e.ar,
          minutes: e.minutes, city: loc.name,
        })
        if (nid) count++
      } else {
        const pid = setAlarm('page/alert', true, at, {
          type: 'prayer', prayer: e.key, name: e.name, ar: e.ar,
          minutes: e.minutes, city: loc.name, mode,
        })
        if (pid) count++
      }
    })
  }
  return count
}

// Alarme de test dans ~65 s : valide toute la chaîne sur la vraie
// montre (réveil de l'app, adhan, vibration, notification).
export function scheduleTest(settings) {
  const loc = resolveLocation(settings)
  const now = new Date()
  const at = now.getTime() + 65000
  const minutes = now.getHours() * 60 + now.getMinutes() + 1
  return setAlarm('page/alert', true, at, {
    type: 'test', prayer: 'Asr', name: 'Asr', ar: 'العصر',
    minutes, city: loc.name, mode: 'adhan',
  })
}

// Ouverture ultra rapide : ne reprogramme les alarmes que si les
// réglages ont changé ou si la dernière programmation date de
// plus de 12 h (horizon 4 jours, chaîne prolongée à chaque alerte).
const SCHED_KEY = 'priere_maroc_sched_v1'
export function scheduleAllCached(settings) {
  try {
    const sig = JSON.stringify([
      settings.city, settings.gps, settings.gpsLat, settings.gpsLng,
      settings.adhan, settings.vibrate, settings.notify,
      settings.reminderMin, settings.fajrSoft, settings.adjustMin,
      settings.tzMode, settings.modes,
    ])
    const raw = localStorage.getItem(SCHED_KEY)
    if (raw) {
      const prev = JSON.parse(raw)
      if (prev.sig === sig && Date.now() - prev.at < 12 * 3600 * 1000) return -1
    }
    const count = scheduleAll(settings)
    localStorage.setItem(SCHED_KEY, JSON.stringify({ sig, at: Date.now() }))
    return count
  } catch (e) {
    return scheduleAll(settings)
  }
}

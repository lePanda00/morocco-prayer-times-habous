// Accueil « Nuit de Fès » : prochaine prière dans l'arche dorée,
// les 6 horaires en tuiles, ville et réglages en haut.
import { createWidget, widget, prop, align } from '@zos/ui'
import { push } from '@zos/router'
import { Time, Geolocation } from '@zos/sensor'
import { C, FONT, safe, background, fullscreen, lockScroll, rect, text, card, image, tapZone } from '../utils/ui'
import { computeDay, nextPrayer, fmtMinutes, fmtCountdown, hijriDate, DAYS_FR, MONTHS_FR } from '../utils/prayer'
import { loadSettings, saveSettings, resolveLocation, effectiveTz, tzShiftMin } from '../utils/store'
import { scheduleAll, scheduleAllCached } from '../utils/schedule'

let settings = null
let refs = {}

function dayEntries(offset) {
  const loc = resolveLocation(settings)
  const now = new Date()
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
  return computeDay(date.getFullYear(), date.getMonth() + 1, date.getDate(),
    loc.lat, loc.lng, effectiveTz(settings, date), settings.adjustMin) || []
}

function refresh() {
  const now = new Date()
  const loc = resolveLocation(settings)
  const today = dayEntries(0)
  const tomorrow = dayEntries(1)
  const nowMin = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60 + tzShiftMin(settings, now)
  const next = nextPrayer(nowMin, today, tomorrow)
  const hijri = hijriDate(now.getFullYear(), now.getMonth() + 1, now.getDate())
  const setText = (w, t) => { if (w) safe(() => w.setProperty(prop.TEXT, t), null) }

  setText(refs.city, loc.name + (loc.gps ? ' · GPS' : ''))
  setText(refs.date, DAYS_FR[now.getDay()] + ' ' + now.getDate() + ' ' +
    MONTHS_FR[now.getMonth()] + ' · ' + hijri.day + ' ' + hijri.monthName + ' ' + hijri.year)
  if (next) {
    setText(refs.nextName, next.entry.name)
    setText(refs.nextTime, fmtMinutes(next.entry.minutes))
    setText(refs.countdown, fmtCountdown(next.diffMin))
    if (refs.nextAr) {
      safe(() => refs.nextAr.setProperty(prop.MORE, {
        src: 'images/ar_' + next.entry.key.toLowerCase() + '.png',
      }), null)
    }
  }
  today.forEach((e, i) => {
    const chip = refs.chips[i]
    if (!chip) return
    setText(chip.time, fmtMinutes(e.minutes))
    const isNext = next && next.dayOffset === 0 && next.entry.key === e.key
    const past = e.minutes <= nowMin
    rect(29, chip.y + 9, 14, 14, isNext ? C.emerald : (past ? C.faint : C.cardLine), 7)
    safe(() => chip.name.setProperty(prop.MORE, {
      color: isNext ? C.emerald : (past ? C.faint : C.white),
    }), null)
    safe(() => chip.time.setProperty(prop.MORE, {
      color: isNext ? C.emerald : (past ? C.faint : C.white),
    }), null)
  })
  // Quick win : progression entre prière précédente et prochaine
  if (next && refs.progress) {
    const prayers = today.filter((e) => e.adhan)
    let prevMin = null
    prayers.forEach((e) => { if (e.minutes <= nowMin) prevMin = e.minutes })
    const nextMin = next.entry.minutes + next.dayOffset * 1440
    if (prevMin === null) prevMin = nextMin - 1440
    const ratio = Math.max(0, Math.min(1, (nowMin - prevMin) / Math.max(1, nextMin - prevMin)))
    rect(20, 292, 392, 6, C.cardLine, 3)
    rect(20, 292, Math.max(6, Math.round(392 * ratio)), 6, C.emerald, 3)
  }
  // Quick win : compte à rebours Ramadan si proche
  let extra = ''
  if (hijri.month < 9) {
    const days = (9 - hijri.month - 1) * 30 + (30 - hijri.day)
    if (days <= 60) extra = ' · Ramadan dans ~' + days + ' j'
  } else if (hijri.month === 9) {
    extra = ' · Ramadan jour ' + hijri.day
  }
  setText(refs.adhanState, (settings.adhan ? 'Adhan activé' : 'Adhan coupé') + extra)
}

// Fix GPS ponctuel si activé et position de plus de 2 h.
function maybeGps() {
  if (!settings.gps) return
  if (settings.gpsAt && Date.now() - settings.gpsAt < 2 * 3600 * 1000) return
  const geo = safe(() => new Geolocation(), null)
  if (!geo) return
  let done = false
  const stop = () => {
    if (done) return
    done = true
    safe(() => geo.offChange && geo.offChange(onChange), null)
    safe(() => geo.stop(), null)
  }
  const onChange = () => {
    if (done) return
    if (safe(() => geo.getStatus(), null) !== 'A') return
    const lat = safe(() => geo.getLatitude({ format: 'DD' }), null)
    const lng = safe(() => geo.getLongitude({ format: 'DD' }), null)
    if (typeof lat !== 'number' || typeof lng !== 'number' ||
        Math.abs(lat) > 66 || Math.abs(lng) > 180 || (lat === 0 && lng === 0)) return
    settings.gpsLat = lat
    settings.gpsLng = lng
    settings.gpsAt = Date.now()
    saveSettings(settings)
    stop()
    scheduleAll(settings)
    refresh()
  }
  try {
    geo.onChange(onChange)
    geo.start()
    if (typeof setTimeout === 'function') setTimeout(stop, 30000)
  } catch (e) {
    stop()
  }
}

Page({
  onInit() {
    fullscreen()
  },
  build() {
    settings = loadSettings()
    refs = { chips: [] }
    background()

    // Style C Émeraude moderne : noir pur, timeline verticale.
    image('images/pin_32.png', 20, 18, 32, 32)
    refs.city = text(58, 12, 290, 44, '', 25, C.white, FONT.poppins, align.LEFT)
    tapZone(10, 6, 330, 56, () => safe(() => push({ url: 'page/cities' }), null))
    image('images/gear_48.png', 366, 10, 48, 48)
    tapZone(354, 2, 78, 60, () => safe(() => push({ url: 'page/settings' }), null))
    refs.date = text(20, 58, 392, 26, '', 16, C.dim, FONT.lato, align.LEFT)
    rect(20, 88, 392, 2, C.cardLine)

    text(20, 96, 392, 24, 'PROCHAINE PRIÈRE', 15, C.emerald, FONT.lato, align.LEFT)
    refs.nextName = text(20, 120, 220, 54, '', 44, C.white, FONT.poppins, align.LEFT)
    refs.nextAr = image('images/ar_asr.png', 262, 124, 128, 48)
    refs.nextTime = text(20, 172, 300, 80, '', 76, C.white, FONT.exo, align.LEFT)
    refs.countdown = text(20, 250, 392, 30, '', 22, C.emerald, FONT.poppins, align.LEFT)
    refs.adhanState = text(20, 276, 392, 22, '', 15, C.faint, FONT.lato, align.LEFT)
    refs.progress = true

    // Timeline des 6 horaires
    rect(35, 316, 2, 160, C.cardLine)
    const names = ['Fajr', 'Chourouk', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']
    names.forEach((name, i) => {
      const y = 306 + i * 32
      const dot = rect(29, y + 9, 14, 14, C.cardLine, 7)
      const nameW = text(60, y, 200, 32, name, 21, C.white, FONT.poppins, align.LEFT)
      const timeW = text(300, y, 112, 32, '', 21, C.white, FONT.exo, align.RIGHT)
      refs.chips.push({ dot, name: nameW, time: timeW, y })
      tapZone(14, y, 404, 32, () => safe(() => push({ url: 'page/prayers' }), null))
    })

    refresh()
    lockScroll()
    // Ouverture ultra rapide : alarmes + GPS après le premier rendu,
    // et seulement si nécessaire (cache dans scheduleAllCached).
    if (typeof setTimeout === 'function') {
      setTimeout(() => { scheduleAllCached(settings); maybeGps() }, 350)
    } else {
      scheduleAllCached(settings); maybeGps()
    }
    const time = safe(() => new Time(), null)
    if (time && time.onPerMinute) {
      safe(() => time.onPerMinute(() => { settings = loadSettings(); refresh() }), null)
    }
  },
  onResume() {
    fullscreen()
    settings = loadSettings()
    refresh()
  },
})

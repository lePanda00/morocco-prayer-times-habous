// Alerte plein écran à l'heure de la prière : adhan sonore,
// vibration, notification, bouton Arrêter. Ouverte par l'alarme
// persistante (ou par le test dans 1 minute des réglages).
import { createWidget, widget, align, prop } from '@zos/ui'
import { back } from '@zos/router'
import { setPageBrightTime, resetPageBrightTime } from '@zos/display'
import { C, FONT, MARGIN, CONTENT_W, safe, background, fullscreen, lockScroll, rect, scX, scY, text, image, button } from '../utils/ui'
import { fmtMinutes } from '../utils/prayer'
import { loadSettings } from '../utils/store'
import { scheduleAll, effectiveMode } from '../utils/schedule'
import { playAdhan, stopAdhan, vibrateStrong, notifyPrayer } from '../utils/adhan'

let player = null
let vibrator = null
let params = {}

function parseParams(p) {
  try {
    if (!p) return {}
    if (typeof p === 'string') return JSON.parse(p)
    return p
  } catch (e) {
    return {}
  }
}

Page({
  onInit(p) {
    fullscreen()
    params = parseParams(p)
  },
  build() {
    const settings = loadSettings()
    const name = params.name || 'Asr'
    const key = params.prayer || name
    const minutes = typeof params.minutes === 'number' ? params.minutes : 0
    const city = params.city || ''
    const mode = params.mode || effectiveMode(settings, key)
    const isTest = params.type === 'test'

    background()
    safe(() => setPageBrightTime({ brightTime: 180000 }), null)

    // Bel écran adhan style C : noir pur, anneaux émeraude,
    // croissant lumineux, nom énorme, ondes sonores.
    ;[196, 164, 132].forEach((d, i) => {
      safe(() => createWidget(widget.ARC, {
        x: scX(216 - d / 2), y: scY(76 - d / 2), w: scX(d), h: scY(d),
        radius: scX(d / 2), start_angle: 0, end_angle: 360,
        line_width: i === 2 ? 3 : 2,
        color: i === 2 ? C.emerald : 0x14532d,
      }), null)
    })
    image('images/crescent_96.png', 168, 28, 96, 96)
    text(36, 132, 360, 26, isTest ? 'TEST · C’EST L’HEURE DE' : 'C’EST L’HEURE DE',
      16, C.emerald, FONT.lato)
    text(16, 158, 400, 62, name, 56, C.white, FONT.poppins)
    image('images/ar_' + key.toLowerCase() + '_big.png', 136, 220, 160, 64)
    text(36, 284, 360, 40, fmtMinutes(minutes) + (city ? ' · ' + city : ''),
      30, C.white, FONT.exo)

    // Ondes sonores émeraude
    const heights = [12, 24, 38, 52, 38, 24, 12]
    heights.forEach((hh, i) => {
      rect(216 + (i - 3) * 24 - 6, 344 - hh / 2, 12, hh, C.emerald, 6)
    })
    const status = text(36, 374, 360, 24, '', 15, C.dim, FONT.lato)
    const setStatus = (t) => safe(() => status.setProperty(prop.TEXT, t), null)

    const stopAll = () => {
      stopAdhan(player); player = null
      if (vibrator) safe(() => vibrator.stop(), null)
      safe(() => resetPageBrightTime(), null)
    }

    button(MARGIN, 404, CONTENT_W, 54, "Arrêter l'adhan", C.red, C.white, 24, () => {
      stopAll()
      safe(() => back(), null)
    })
    button(MARGIN, 466, CONTENT_W, 42, 'Vibration seule', C.card, C.white, 19, () => {
      stopAdhan(player); player = null
      setStatus('Adhan coupé, vibration seule')
    })
    lockScroll()

    // Prolonge la chaîne d'alarmes (horizon 4 jours)
    scheduleAll(settings)

    if (settings.notify) {
      notifyPrayer('C’est l’heure de ' + name,
        fmtMinutes(minutes) + (city ? ' · ' + city : '') + ' · Prière Maroc')
    }
    if (settings.vibrate && mode !== 'notification') {
      vibrator = vibrateStrong()
    }
    if (mode === 'adhan' && settings.adhan) {
      player = playAdhan(settings, () => {
        player = null
        setStatus('Adhan terminé')
        safe(() => resetPageBrightTime(), null)
      })
      setStatus(player ? 'Adhan en cours…' : 'Lecture audio impossible')
    } else if (mode === 'vibration') {
      setStatus('Vibration seule')
    } else {
      setStatus('Notification seule')
    }
  },
  onResume() {
    fullscreen()
  },
  onDestroy() {
    stopAdhan(player); player = null
    if (vibrator) safe(() => vibrator.stop(), null)
    safe(() => resetPageBrightTime(), null)
  },
})

// Mode par prière : Adhan / Vibration / Notification / Silencieux.
// Touche une ligne pour passer au mode suivant.
import { align, prop } from '@zos/ui'
import { C, FONT, MARGIN, CONTENT_W, safe, background, fullscreen, lockScroll, text, card, image, tapZone, header } from '../utils/ui'
import { computeDay, fmtMinutes } from '../utils/prayer'
import { loadSettings, saveSettings, resolveLocation, effectiveTz } from '../utils/store'
import { scheduleAll } from '../utils/schedule'

const MODES = ['adhan', 'vibration', 'notification', 'off']
const MODE_LABEL = {
  adhan: 'Adhan', vibration: 'Vibration', notification: 'Notification', off: 'Silencieux',
}
const MODE_COLOR = {
  adhan: C.emerald, vibration: C.gold, notification: C.dim, off: C.faint,
}

Page({
  onInit() {
    fullscreen()
  },
  build() {
    const settings = loadSettings()
    const loc = resolveLocation(settings)
    const now = new Date()
    const entries = computeDay(now.getFullYear(), now.getMonth() + 1, now.getDate(),
      loc.lat, loc.lng, effectiveTz(settings, now), settings.adjustMin) || []
    background()
    header('Prières actives')
    text(MARGIN, 58, CONTENT_W, 26, 'Touche une prière pour changer son mode', 16, C.dim, FONT.lato)

    let y = 86
    entries.forEach((e) => {
      card(MARGIN, y, CONTENT_W, 66, C.card, C.cardLine)
      text(MARGIN + 24, y + 6, 160, 34, e.name, 25, C.white, FONT.poppins, align.LEFT)
      text(MARGIN + 24, y + 40, 180, 22, fmtMinutes(e.minutes) + ' · ' + loc.name, 14, C.dim, FONT.lato, align.LEFT)
      image('images/ar_' + e.key.toLowerCase() + '.png', 198, y + 9, 128, 48)
      if (!e.adhan) {
        text(312, y + 17, 96, 32, 'Lever', 19, C.faint, FONT.poppins, align.RIGHT)
      } else {
        let mode = settings.modes[e.key] || 'adhan'
        const modeW = text(300, y + 17, 108, 32, MODE_LABEL[mode], 19, MODE_COLOR[mode], FONT.poppins, align.RIGHT)
        tapZone(MARGIN, y, CONTENT_W, 66, () => {
          mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length]
          settings.modes[e.key] = mode
          safe(() => modeW.setProperty(prop.MORE, { text: MODE_LABEL[mode], color: MODE_COLOR[mode] }), null)
          saveSettings(settings)
          if (typeof setTimeout === 'function') setTimeout(() => scheduleAll(settings), 700)
          else scheduleAll(settings)
        })
      }
      y += 70
    })
    lockScroll()
  },
  onResume() {
    fullscreen()
  },
})

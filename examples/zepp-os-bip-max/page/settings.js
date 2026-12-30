// Réglages GROS boutons sans scroll (v2.2) : 4 écrans, 3 lignes
// de 100 px par écran, réponse immédiate en place (aucun reload),
// alarmes reprogrammées en différé regroupé.
import { align, prop } from '@zos/ui'
import { push } from '@zos/router'
import { C, FONT, MARGIN, CONTENT_W, safe, background, fullscreen, lockScroll, text, button, header, toggleRow, valueRow } from '../utils/ui'
import { loadSettings, saveSettings, resolveLocation } from '../utils/store'
import { scheduleAll, scheduleTest } from '../utils/schedule'
import { playAdhan, stopAdhan, vibrateStrong, notifyPrayer } from '../utils/adhan'

let pageIndex = 0
const TITLES = ['Adhan & rappels', 'Rappels', 'Adhan', 'Tests']
const PAGES = 4

function parsePage(p) {
  try {
    if (!p) return 0
    const obj = typeof p === 'string' ? JSON.parse(p) : p
    const n = obj.page | 0
    return n >= 0 && n < PAGES ? n : 0
  } catch (e) {
    return 0
  }
}

Page({
  onInit(p) {
    fullscreen()
    pageIndex = parsePage(p)
  },
  build() {
    const settings = loadSettings()
    let player = null
    const loc = resolveLocation(settings)
    background()
    header(TITLES[pageIndex])

    let schedTimer = null
    const persist = () => {
      saveSettings(settings)
      if (typeof setTimeout === 'function') {
        if (schedTimer && typeof clearTimeout === 'function') clearTimeout(schedTimer)
        schedTimer = setTimeout(() => scheduleAll(settings), 700)
      } else {
        scheduleAll(settings)
      }
    }
    const cycle = (list, value) => list[(list.indexOf(value) + 1) % list.length]
    let y = 70
    const step = () => { const v = y; y += 110; return v }

    if (pageIndex === 0) {
      valueRow(step(), 100, 'Ville', loc.region, loc.name, () =>
        safe(() => push({ url: 'page/cities' }), null))
      const hAdhan = toggleRow(step(), 100, 'Adhan sonore', 'Haut-parleur', settings.adhan, () => {
        settings.adhan = !settings.adhan; hAdhan.setOn(settings.adhan); persist()
      })
      const hVib = toggleRow(step(), 100, 'Vibration', 'À chaque prière', settings.vibrate, () => {
        settings.vibrate = !settings.vibrate; hVib.setOn(settings.vibrate); persist()
      })
    } else if (pageIndex === 1) {
      const hNotif = toggleRow(step(), 100, 'Notifications', 'Centre de notifications', settings.notify, () => {
        settings.notify = !settings.notify; hNotif.setOn(settings.notify); persist()
      })
      const hRappel = valueRow(step(), 100, 'Rappel avant', 'Notification anticipée',
        settings.reminderMin === 0 ? 'Aucun' : settings.reminderMin + ' min', () => {
          settings.reminderMin = cycle([0, 5, 10, 15, 20, 30], settings.reminderMin)
          hRappel.setValue(settings.reminderMin === 0 ? 'Aucun' : settings.reminderMin + ' min')
          persist()
        })
      const active = Object.keys(settings.modes).filter((k) => settings.modes[k] !== 'off').length
      valueRow(step(), 100, 'Prières actives', 'Mode par prière', active + ' / 5', () =>
        safe(() => push({ url: 'page/prayers' }), null))
    } else if (pageIndex === 2) {
      const hDuree = valueRow(step(), 100, "Durée adhan", 'Enregistrement intégré',
        settings.duration === 'full' ? 'Complet' : 'Court 35 s', () => {
          settings.duration = settings.duration === 'full' ? 'short' : 'full'
          hDuree.setValue(settings.duration === 'full' ? 'Complet' : 'Court 35 s'); persist()
        })
      const hVolume = valueRow(step(), 100, 'Volume', "Niveau de l'adhan", settings.volume + ' %', () => {
        settings.volume = cycle([25, 50, 75, 100], settings.volume)
        hVolume.setValue(settings.volume + ' %'); persist()
      })
      const hFajr = toggleRow(step(), 100, 'Fajr douceur', 'Vibration seule la nuit', settings.fajrSoft, () => {
        settings.fajrSoft = !settings.fajrSoft; hFajr.setOn(settings.fajrSoft); persist()
      })
    } else {
      const hAjust = valueRow(step(), 100, 'Ajustement', 'Correction manuelle',
        (settings.adjustMin > 0 ? '+' : '') + settings.adjustMin + ' min', () => {
          settings.adjustMin = cycle([-3, -2, -1, 0, 1, 2, 3], settings.adjustMin)
          hAjust.setValue((settings.adjustMin > 0 ? '+' : '') + settings.adjustMin + ' min'); persist()
        })
      const hTz = valueRow(step(), 100, 'Fuseau', 'Horaires affichés',
        settings.tzMode === 'auto' ? 'Montre' : 'Maroc', () => {
          settings.tzMode = settings.tzMode === 'auto' ? 'maroc' : 'auto'
          hTz.setValue(settings.tzMode === 'auto' ? 'Montre' : 'Maroc'); persist()
        })
      const status = text(MARGIN, 292, CONTENT_W, 28, '', 17, C.emerald, FONT.lato)
      const setStatus = (t) => safe(() => status.setProperty(prop.TEXT, t), null)
      button(MARGIN, 326, 196, 64, "Tester l'adhan", C.emerald, C.emeraldDark, 21, () => {
        if (player) {
          stopAdhan(player); player = null; setStatus('Adhan arrêté')
          return
        }
        if (settings.vibrate) vibrateStrong()
        if (settings.notify) notifyPrayer('Prière Maroc', "Test de l'adhan · " + loc.name)
        player = playAdhan(settings, () => { player = null; setStatus('Test terminé') })
        setStatus(player ? 'Adhan en cours… retouche pour arrêter' : 'Lecture impossible')
      })
      button(222, 326, 196, 64, 'Test dans 1 min', C.card, C.gold, 21, () => {
        scheduleAll(settings)
        const id = scheduleTest(settings)
        setStatus(id ? 'Alerte dans ~1 min, ferme l’app' : 'Alarme refusée par la montre')
      })
    }

    // Navigation gros boutons + indicateur de page
    if (pageIndex > 0) {
      button(MARGIN, 432, 150, 58, '‹ Préc.', C.card, C.white, 22, () =>
        safe(() => push({ url: 'page/settings', params: JSON.stringify({ page: pageIndex - 1 }) }), null))
    }
    text(166, 442, 100, 38, (pageIndex + 1) + ' / ' + PAGES, 20, C.dim, FONT.lato)
    if (pageIndex < PAGES - 1) {
      button(254, 432, 164, 58, 'Suivant ›', C.emerald, C.emeraldDark, 22, () =>
        safe(() => push({ url: 'page/settings', params: JSON.stringify({ page: pageIndex + 1 }) }), null))
    }
    lockScroll()
  },
  onResume() {
    fullscreen()
  },
})

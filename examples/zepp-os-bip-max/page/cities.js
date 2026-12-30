// Choix de la ville SANS scroll (v1.1) : écran plein 432x514,
// pages de 8 villes (grandes villes d'abord, puis A→Z),
// boutons ‹ › en bas. Position GPS automatique en haut.
import { createWidget, widget, align } from '@zos/ui'
import { back, replace } from '@zos/router'
import { C, FONT, MARGIN, CONTENT_W, safe, background, fullscreen, lockScroll, rect, text, card, image, tapZone, header, toggle, button } from '../utils/ui'
import { cityPages, cityPageOf } from '../utils/cities'
import { loadSettings, saveSettings } from '../utils/store'
import { scheduleAll } from '../utils/schedule'

const PER_PAGE = 6
let pageIndex = -1

function parsePage(p) {
  try {
    if (!p) return -1
    const obj = typeof p === 'string' ? JSON.parse(p) : p
    return typeof obj.page === 'number' ? obj.page : -1
  } catch (e) {
    return -1
  }
}

Page({
  onInit(p) {
    fullscreen()
    pageIndex = parsePage(p)
  },
  build() {
    const settings = loadSettings()
    const pages = cityPages(PER_PAGE)
    if (pageIndex < 0) pageIndex = settings.gps ? 0 : cityPageOf(settings.city, PER_PAGE)
    if (pageIndex >= pages.length) pageIndex = pages.length - 1
    const cities = pages[pageIndex]

    background()
    header(pageIndex === 0 ? 'Grandes villes' : 'Ville · A → Z')

    // Position automatique GPS
    card(MARGIN, 60, CONTENT_W, 52, 0x0a4a3c, C.emerald)
    image('images/pin_32.png', MARGIN + 16, 70, 32, 32)
    text(MARGIN + 60, 66, 250, 28, 'Position automatique', 20, C.white, FONT.poppins, align.LEFT)
    text(MARGIN + 60, 92, 250, 20, 'GPS de la montre', 14, C.dim, FONT.lato, align.LEFT)
    toggle(MARGIN + CONTENT_W - 100, 64, settings.gps)
    tapZone(MARGIN, 60, CONTENT_W, 52, () => {
      settings.gps = !settings.gps
      settings.gpsAt = 0
      saveSettings(settings)
      scheduleAll(settings)
      safe(() => back(), null)
    })

    // 6 villes GROSSES lignes, pleine largeur, aucun défilement
    cities.forEach((city, i) => {
      const y = 122 + i * 56
      const selected = !settings.gps && city.name === settings.city
      card(MARGIN, y, CONTENT_W, 50, selected ? C.goldDark : C.card, selected ? C.gold : C.cardLine, 16)
      text(MARGIN + 24, y + 8, 230, 34, city.name, 25, selected ? C.gold : C.white, FONT.poppins, align.LEFT)
      text(MARGIN + 240, y + 13, 118, 26, city.region, 15, C.dim, FONT.lato, align.RIGHT)
      if (selected) {
        rect(MARGIN + CONTENT_W - 46, y + 9, 32, 32, C.gold, 16)
        image('images/check_32.png', MARGIN + CONTENT_W - 46, y + 9, 32, 32)
      }
      tapZone(MARGIN, y, CONTENT_W, 50, () => {
        settings.city = city.name
        settings.gps = false
        saveSettings(settings)
        scheduleAll(settings)
        safe(() => back(), null)
      })
    })

    // Navigation pages
    const navY = 460
    button(MARGIN, navY, 110, 48, '‹ Préc.', pageIndex > 0 ? C.card : C.panel,
      pageIndex > 0 ? C.white : C.faint, 19, () => {
        if (pageIndex > 0) {
          safe(() => replace({ url: 'page/cities', params: JSON.stringify({ page: pageIndex - 1 }) }), null)
        }
      })
    text(134, navY + 4, 164, 32, (pageIndex + 1) + ' / ' + pages.length, 18, C.dim, FONT.lato)
    button(308, navY, 110, 48, 'Suiv. ›', pageIndex < pages.length - 1 ? C.card : C.panel,
      pageIndex < pages.length - 1 ? C.white : C.faint, 19, () => {
        if (pageIndex < pages.length - 1) {
          safe(() => replace({ url: 'page/cities', params: JSON.stringify({ page: pageIndex + 1 }) }), null)
        }
      })
    lockScroll()
  },
  onResume() {
    fullscreen()
  },
})

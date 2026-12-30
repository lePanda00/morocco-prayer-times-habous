// Helpers d'interface — design « Nuit de Fès » v1.1 plein écran.
// Correctifs v1.1 (retour terrain v1.0) :
// - barre de statut système (64 px, écrans carrés) masquée :
//   l'app prend vraiment les 432x514 ;
// - scroll libre sans rebond et aucun contenu au-delà de 514 :
//   aucun défilement sur les écrans fixes ;
// - fond dégradé émeraude riche plein écran (image exacte
//   432x514), plus de fond quasi noir ;
// - contenu bord à bord (marges 14 px), cartes plus lumineuses.
import { createWidget, widget, align, text_style, setStatusBarVisible } from '@zos/ui'
import { setScrollMode, SCROLL_MODE_SWIPER } from '@zos/page'
import { getDeviceInfo } from '@zos/device'
import { onGesture, GESTURE_UP, GESTURE_DOWN } from '@zos/interaction'
import { back } from '@zos/router'

export const SCREEN_W = 432
export const SCREEN_H = 514
// Échelle runtime : le design 432x514 est adapté à la taille
// réelle rapportée par la montre (photo v2.0 : contenu décalé et
// coupé à droite/en bas = viewport différent du design).
const DEV = (() => { try { return getDeviceInfo() } catch (e) { return {} } })()
export const DEVICE_W = DEV.width || SCREEN_W
export const DEVICE_H = DEV.height || SCREEN_H
const SX = DEVICE_W / SCREEN_W
const SY = DEVICE_H / SCREEN_H
export function scX(v) { return Math.round(v * SX) }
export function scY(v) { return Math.round(v * SY) }
export function rect(x, y, w, h, color, radius) {
  return safe(() => createWidget(widget.FILL_RECT, {
    x: scX(x), y: scY(y), w: Math.max(1, scX(w)), h: Math.max(1, scY(h)),
    radius: radius ? scX(radius) : 0, color,
  }), null)
}
export const MARGIN = 14
export const CONTENT_W = SCREEN_W - MARGIN * 2 // 404

export const C = {
  bg: 0x000000,
  panel: 0x0a0f0e,
  card: 0x0a0f0e,
  cardLine: 0x22332e,
  gold: 0x2ee6a8,
  goldDark: 0x06352a,
  emerald: 0x2ee6a8,
  emeraldDark: 0x04352a,
  white: 0xffffff,
  dim: 0x9fb3ad,
  faint: 0x5f726c,
  red: 0xd64545,
  toggleOff: 0x2c3a36,
}

export const FONT = {
  poppins: 'fonts/Poppins-SemiBold.ttf',
  lato: 'fonts/Lato-SemiBold.ttf',
  exo: 'fonts/Exo2-Bold.ttf',
}

export function safe(fn, fallback) {
  try { return fn() } catch (e) { return fallback }
}

// Plein écran réel : pas de barre de statut, pas de rebond scroll.
// À appeler dans build() et onResume() de chaque page.
export function fullscreen() {
  safe(() => setStatusBarVisible(false), null)
  safe(() => setScrollMode({
    mode: SCROLL_MODE_SWIPER,
    options: { height: DEVICE_H, count: 1 },
  }), null)
  // Consomme les swipes verticaux : aucun scroll, même en forçant.
  safe(() => onGesture({
    callback: (event) => event === GESTURE_UP || event === GESTURE_DOWN,
  }), null)
}
export function lockScroll() { fullscreen() }

// Fond plein écran 432x514 (dégradé + halo + motif), bord à bord.
export function background() {
  fullscreen()
  createWidget(widget.FILL_RECT, { x: 0, y: 0, w: DEVICE_W, h: DEVICE_H, color: C.bg })
}

export function text(x, y, w, h, str, size, color, font, alignH) {
  return safe(() => createWidget(widget.TEXT, {
    x: scX(x), y: scY(y), w: scX(w), h: scY(h),
    color: color === undefined ? C.white : color,
    text_size: scX(size),
    font: font || FONT.poppins,
    align_h: alignH === undefined ? align.CENTER_H : alignH,
    align_v: align.CENTER_V,
    text_style: text_style.NONE,
    text: str,
  }), null)
}

export function card(x, y, w, h, fill, line, radius) {
  const r = radius === undefined ? 18 : radius
  if (line !== undefined && line !== null) {
    rect(x, y, w, h, line, r)
    rect(x + 2, y + 2, w - 4, h - 4, fill, r - 2)
  } else {
    rect(x, y, w, h, fill, r)
  }
}

export function image(src, x, y, w, h) {
  return safe(() => createWidget(widget.IMG, { x: scX(x), y: scY(y), w: scX(w), h: scY(h), src }), null)
}

// Zone de tap transparente (par-dessus cartes et textes).
export function tapZone(x, y, w, h, onTap) {
  return safe(() => createWidget(widget.BUTTON, {
    x: scX(x), y: scY(y), w: scX(w), h: scY(h),
    text: '',
    normal_src: 'images/transparent.png',
    press_src: 'images/transparent.png',
    click_func: onTap,
  }), null)
}

export function button(x, y, w, h, label, bg, fg, size, onTap) {
  return safe(() => createWidget(widget.BUTTON, {
    x: scX(x), y: scY(y), w: scX(w), h: scY(h),
    radius: scX(Math.min(30, h / 2)),
    normal_color: bg,
    press_color: bg,
    text: label,
    text_size: scX(size || 22),
    color: fg,
    font: FONT.poppins,
    click_func: onTap,
  }), null)
}

// En-tête plein écran : retour (‹) à gauche, titre centré, hauteur 56.
export function header(title) {
  text(64, 6, 304, 50, title, 27, C.white, FONT.poppins)
  text(4, 6, 56, 50, '‹', 42, C.gold, FONT.poppins)
  tapZone(0, 0, 76, 62, () => safe(() => back(), null))
}

// Interrupteur dessiné (pilule + curseur), mise à jour en place
// sans recharger l'écran (retour utilisateur v2.1 : trop lent).
export function toggle(x, y, on) {
  const draw = (v) => {
    rect(x, y, 76, 44, v ? C.emerald : C.toggleOff, 22)
    rect(v ? x + 37 : x + 5, y + 5, 34, 34, C.white, 17)
  }
  draw(on)
  return { setOn: draw }
}

// Ligne de réglage pleine largeur (404) avec interrupteur.
export function toggleRow(y, h, title, sub, on, onTap) {
  card(MARGIN, y, CONTENT_W, h, C.card, C.cardLine)
  text(MARGIN + 24, y + 10, 290, 36, title, 27, C.white, FONT.poppins, align.LEFT)
  if (sub) text(MARGIN + 24, y + h - 36, 290, 26, sub, 18, C.dim, FONT.lato, align.LEFT)
  const handle = toggle(MARGIN + CONTENT_W - 100, y + (h - 44) / 2, on)
  // Le redessin de l'interrupteur passe au-dessus de la zone de
  // tap : on ré-enregistre la zone après chaque tap, sinon la
  // ligne devient non cliquable (retour v2.3).
  const register = () => tapZone(MARGIN, y, CONTENT_W, h, () => {
    onTap()
    register()
  })
  register()
  return handle
}

// Ligne de réglage pleine largeur avec valeur (tap = suivant/ouvrir).
export function valueRow(y, h, title, sub, value, onTap) {
  card(MARGIN, y, CONTENT_W, h, C.card, C.cardLine)
  text(MARGIN + 24, y + 10, 230, 36, title, 27, C.white, FONT.poppins, align.LEFT)
  if (sub) text(MARGIN + 24, y + h - 36, 230, 26, sub, 18, C.dim, FONT.lato, align.LEFT)
  const valueW = text(MARGIN + CONTENT_W - 176, y + (h - 44) / 2, 140, 44, value, 25, C.gold, FONT.poppins, align.RIGHT)
  text(MARGIN + CONTENT_W - 36, y + (h - 44) / 2, 28, 44, '›', 34, C.dim, FONT.poppins)
  tapZone(MARGIN, y, CONTENT_W, h, onTap)
  return {
    setValue(v) { safe(() => valueW.setProperty(prop.TEXT, v), null) },
  }
}

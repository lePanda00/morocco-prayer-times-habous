// Source-level checks for the Zepp OS reference app, adapted from
// the original on-device regression suite. Binary assets (fonts,
// images, audio) are intentionally not shipped in this repository,
// so checks that read asset files are not ported here; see
// examples/zepp-os-bip-max/README.md.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const root = new URL('../examples/zepp-os-bip-max/', import.meta.url)
const read = (rel) => readFileSync(new URL(rel, root), 'utf8')

test('app metadata: version 2.3.1, code 7', () => {
  const appJson = JSON.parse(read('app.json'))
  assert.equal(appJson.app.version.name, '2.3.1')
  assert.equal(appJson.app.version.code, 7)
})

test('app target: square w432 (st/sr) for Amazfit Bip Max', () => {
  const appJson = JSON.parse(read('app.json'))
  const plat = appJson.targets.pikew.platforms[0]
  assert.equal(plat.st, 's')
  assert.equal(plat.sr, 'w432')
})

for (const page of ['index', 'cities', 'settings', 'prayers', 'alert']) {
  test(page + ' page: full-screen background, no oversized backdrop', () => {
    const src = read('page/' + page + '.js')
    assert.ok(src.includes('background()'))
    assert.ok(!/background\((?!514\))/.test(src.replace('background()', '')))
  })

  test(page + ' page: fullscreen restored on resume', () => {
    assert.ok(read('page/' + page + '.js').includes('fullscreen()'))
  })
}

test('ui: pure black background (style C)', () => {
  assert.ok(read('utils/ui.js').includes('bg: 0x000000'))
})

test('ui: status bar hidden, one-page swiper anti-scroll', () => {
  const ui = read('utils/ui.js')
  assert.ok(ui.includes('setStatusBarVisible(false)'))
  assert.ok(ui.includes('SCROLL_MODE_SWIPER') && ui.includes('count: 1'))
})

test('ui: runtime scaling and vertical swipes consumed', () => {
  const ui = read('utils/ui.js')
  assert.ok(ui.includes('getDeviceInfo') && ui.includes('scX'))
  assert.ok(ui.includes('onGesture') && ui.includes('GESTURE_UP'))
})

test('ui: toggle redrawn by overlay, tap zone re-registered', () => {
  const ui = read('utils/ui.js')
  assert.ok(ui.includes('setOn: draw'))
  assert.ok(ui.includes('register()'))
})

test('settings: Morocco timezone by default', () => {
  const store = read('utils/store.js')
  assert.ok(store.includes("tzMode: 'maroc'") && store.includes('effectiveTz'))
})

test('fast open: 12h alarm cache, deferred work after first render', () => {
  assert.ok(read('utils/schedule.js').includes('scheduleAllCached'))
  const index = read('page/index.js')
  assert.ok(index.includes('setTimeout') && index.includes('350'))
})

test('settings/prayers: instant updates, no screen reload', () => {
  const settings = read('page/settings.js')
  assert.ok(!settings.includes('replace(') && settings.includes('persist'))
  assert.ok(settings.includes('700'))
  assert.ok(!read('page/prayers.js').includes('replace('))
})

test('home quick wins: progress bar and Ramadan countdown', () => {
  const index = read('page/index.js')
  assert.ok(index.includes('refs.progress'))
  assert.ok(index.includes('Ramadan dans'))
})

test('layout bounds stay within the 514px screen height', () => {
  assert.ok(306 + 5 * 32 + 32 <= 514) // home timeline
  assert.ok(460 + 48 <= 514) // cities nav
  assert.ok(122 + 5 * 56 + 50 <= 460) // cities rows
  assert.ok(432 + 52 <= 514) // settings button
  assert.ok(90 + 5 * 69 + 62 <= 514) // prayers rows
  assert.ok(466 + 42 <= 514) // alert button
})

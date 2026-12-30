// CLI and packaging checks for v1.1.0 (TypeScript types + bin).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { promisify } from 'node:util'
import * as lib from '../src/index.js'

const run = promisify(execFile)
const cli = new URL('../bin/morocco-prayer-times.mjs', import.meta.url).pathname
const root = new URL('../', import.meta.url)

async function cliRun(args) {
  try {
    const { stdout, stderr } = await run(process.execPath, [cli, ...args])
    return { code: 0, stdout, stderr }
  } catch (e) {
    return { code: e.code, stdout: e.stdout || '', stderr: e.stderr || '' }
  }
}

test('CLI --help prints usage', async () => {
  const r = await cliRun(['--help'])
  assert.equal(r.code, 0)
  assert.match(r.stdout, /Usage:/)
  assert.match(r.stdout, /--cities/)
})

test('CLI --cities lists 86 cities including Casablanca', async () => {
  const r = await cliRun(['--cities'])
  assert.equal(r.code, 0)
  assert.match(r.stdout, /Casablanca \(Casablanca-Settat\)/)
  assert.match(r.stdout, /86 cities/)
})

test('CLI prints readable times for a city and date', async () => {
  const r = await cliRun(['Casablanca', '2026-12-29'])
  assert.equal(r.code, 0)
  assert.match(r.stdout, /Casablanca .*2026-12-29 \(UTC\+1\)/)
  assert.match(r.stdout, /Fajr\s+07:00/)
  assert.match(r.stdout, /Maghrib\s+18:34/)
})

test('CLI accepts accent-insensitive city names', async () => {
  const r = await cliRun(['fes', '2026-12-29'])
  assert.equal(r.code, 0)
  assert.match(r.stdout, /Fès/)
})

test('CLI --json prints the structured result', async () => {
  const r = await cliRun(['--date', '2026-12-29', '--json', 'Agadir'])
  assert.equal(r.code, 0)
  const parsed = JSON.parse(r.stdout)
  assert.equal(parsed.city.name, 'Agadir')
  assert.equal(parsed.date, '2026-12-29')
  assert.equal(parsed.times.length, 6)
  assert.match(parsed.times[0].time, /^\d{2}:\d{2}$/)
})

test('CLI rejects an unknown city', async () => {
  const r = await cliRun(['Atlantis', '2026-12-29'])
  assert.equal(r.code, 1)
  assert.match(r.stderr, /unknown city/)
})

test('CLI rejects an invalid date', async () => {
  const r = await cliRun(['Casablanca', '--date', '2026-02-30'])
  assert.equal(r.code, 2)
  assert.match(r.stderr, /invalid date/)
})

test('TypeScript declarations cover every runtime export', () => {
  const declarations = ['src/index.d.ts', 'src/cities.d.ts', 'src/prayer.d.ts']
    .map((p) => readFileSync(new URL(p, root), 'utf8'))
    .join('\n')
  for (const name of Object.keys(lib)) {
    assert.match(
      declarations,
      new RegExp(`\\b${name}\\b`),
      `${name} is exported at runtime but missing from the .d.ts files`,
    )
  }
})

test('package.json wires types, bin and files for v1.1.0', () => {
  const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'))
  assert.equal(pkg.version, '1.1.0')
  assert.equal(pkg.types, './src/index.d.ts')
  assert.equal(pkg.exports['.'].types, './src/index.d.ts')
  assert.equal(pkg.exports['./cities'].types, './src/cities.d.ts')
  assert.equal(pkg.exports['./prayer'].types, './src/prayer.d.ts')
  assert.equal(pkg.bin['morocco-prayer-times'], './bin/morocco-prayer-times.mjs')
  assert.ok(pkg.files.includes('bin'))
  for (const p of [
    'src/index.d.ts', 'src/cities.d.ts', 'src/prayer.d.ts',
    'bin/morocco-prayer-times.mjs', 'docs/index.html', 'docs/ACCURACY.md',
  ]) {
    assert.ok(existsSync(new URL(p, root)), `${p} should exist`)
  }
})

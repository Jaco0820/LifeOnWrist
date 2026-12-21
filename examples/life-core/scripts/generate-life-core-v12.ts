/**
 * NOTE: This script is archived here for reference. To run it, place a copy at
 * <band10-toolkit>/scripts/generate-life-core-v12.ts and execute from the
 * toolkit root: `npx tsx scripts/generate-life-core-v12.ts`.
 *
 * Life Core V1.2 asset generator — AWARE centered-life layout (Issue #7).
 *
 * Writes ONLY into <repo>/examples/life-core/states/aware-v12/.
 * The original locked states/aware and states/calm are NEVER touched.
 *
 * Layout (docs/VISUAL_DIRECTION_V1_2.md):
 *  - Active: top battery/time/date+weekday, enlarged life core in the visual
 *    center, bottom calories/steps/heart rate (all real reverse-engineered
 *    data sources, no fabricated live-data claim).
 *  - AOD: static black, top battery, two-line large time (hours over minutes),
 *    date+weekday below. No animation, no health data.
 *
 * The central life core keeps the exact Aware identity/palette from V1.0
 * (glow/core/rim/particle) but is enlarged for the new centered composition.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const toolkitRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const repoRoot = path.join(toolkitRoot, '..', 'repo')
const stateRoot = path.join(repoRoot, 'examples', 'life-core', 'states', 'aware-v12')

const AWARE = {
  glow: '#123f45', core: '#38c9c0', rim: '#8ff3e6', particle: '#7fe8dd',
  frames: 16, intervalMs: 200, baseRadius: 42, breathe: 6,
  ripples: 2, particles: 3, coreOpacity: 0.8,
}

const FRAME_W = 192
const FRAME_H = 192
const CX = FRAME_W / 2
const CY = FRAME_H / 2

function svgDoc(w: number, h: number, body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`
}

function coreFrame(frame: number): string {
  const t = frame / AWARE.frames
  const phase = t * Math.PI * 2
  const r = AWARE.baseRadius + Math.sin(phase) * AWARE.breathe
  const deform = 1 + 0.045 * Math.sin(phase * 2)
  const ry = r * deform
  const parts: string[] = []

  parts.push(`<defs>`)
  parts.push(`<radialGradient id="g" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="${AWARE.core}" stop-opacity="${Math.min(1, AWARE.coreOpacity + 0.05)}"/>
    <stop offset="42%" stop-color="${AWARE.core}" stop-opacity="${(AWARE.coreOpacity * 0.55).toFixed(3)}"/>
    <stop offset="72%" stop-color="${AWARE.glow}" stop-opacity="${(AWARE.coreOpacity * 0.35).toFixed(3)}"/>
    <stop offset="100%" stop-color="${AWARE.glow}" stop-opacity="0"/>
  </radialGradient>`)
  parts.push(`<filter id="s" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7"/></filter>`)
  parts.push(`</defs>`)

  parts.push(`<ellipse cx="${CX}" cy="${CY}" rx="${(r * 1.9).toFixed(1)}" ry="${(ry * 1.9).toFixed(1)}" fill="url(#g)" opacity="0.55"/>`)

  for (let i = 0; i < AWARE.ripples; i++) {
    const p = (t + i / AWARE.ripples) % 1
    const rr = r * (1.15 + p * 1.35)
    const op = (1 - p) * 0.28
    parts.push(`<ellipse cx="${CX}" cy="${CY}" rx="${rr.toFixed(1)}" ry="${(rr * 0.92).toFixed(1)}" fill="none" stroke="${AWARE.rim}" stroke-width="1.4" opacity="${op.toFixed(3)}"/>`)
  }

  parts.push(`<ellipse cx="${CX}" cy="${CY}" rx="${r.toFixed(1)}" ry="${ry.toFixed(1)}" fill="url(#g)" opacity="${AWARE.coreOpacity}"/>`)
  parts.push(`<ellipse cx="${CX}" cy="${CY}" rx="${(r * 0.92).toFixed(1)}" ry="${(ry * 0.92).toFixed(1)}" fill="none" stroke="${AWARE.rim}" stroke-width="1.7" opacity="0.65"/>`)

  const nucleus = Math.max(6, r * 0.32 * (1 + 0.12 * Math.sin(phase)))
  parts.push(`<circle cx="${CX}" cy="${CY}" r="${nucleus.toFixed(1)}" fill="#ffffff" opacity="${(AWARE.coreOpacity * 0.9).toFixed(3)}" filter="url(#s)"/>`)
  parts.push(`<circle cx="${CX}" cy="${CY}" r="${(nucleus * 0.55).toFixed(1)}" fill="#ffffff" opacity="${AWARE.coreOpacity}"/>`)

  for (let i = 0; i < AWARE.particles; i++) {
    const a = (i / AWARE.particles) * Math.PI * 2 + phase * 0.5
    const dist = r * (1.45 + 0.25 * Math.sin(phase + i))
    const px = CX + Math.cos(a) * dist
    const py = CY + Math.sin(a) * dist * 0.9
    const pr = 1.6 + (i % 2) * 1.0
    parts.push(`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${pr}" fill="${AWARE.particle}" opacity="0.72"/>`)
  }
  return svgDoc(FRAME_W, FRAME_H, parts.join(''))
}

function sevenSegment(w: number, h: number, color: string, glyph: string): string {
  const t = Math.max(2, Math.round(w * 0.2))
  const half = h / 2
  const seg: Record<string, string> = {
    a: `<rect x="${t}" y="0" width="${w - 2 * t}" height="${t}" rx="${t / 2}"/>`,
    g: `<rect x="${t}" y="${half - t / 2}" width="${w - 2 * t}" height="${t}" rx="${t / 2}"/>`,
    d: `<rect x="${t}" y="${h - t}" width="${w - 2 * t}" height="${t}" rx="${t / 2}"/>`,
    f: `<rect x="0" y="${t}" width="${t}" height="${half - t}" rx="${t / 2}"/>`,
    b: `<rect x="${w - t}" y="${t}" width="${t}" height="${half - t}" rx="${t / 2}"/>`,
    e: `<rect x="0" y="${half + t / 2}" width="${t}" height="${half - t}" rx="${t / 2}"/>`,
    c: `<rect x="${w - t}" y="${half + t / 2}" width="${t}" height="${half - t}" rx="${t / 2}"/>`,
  }
  const map: Record<string, string[]> = {
    '0': ['a', 'b', 'c', 'd', 'e', 'f'], '1': ['b', 'c'], '2': ['a', 'b', 'g', 'e', 'd'],
    '3': ['a', 'b', 'g', 'c', 'd'], '4': ['f', 'g', 'b', 'c'], '5': ['a', 'f', 'g', 'c', 'd'],
    '6': ['a', 'f', 'g', 'e', 'c', 'd'], '7': ['a', 'b', 'c'],
    '8': ['a', 'b', 'c', 'd', 'e', 'f', 'g'], '9': ['a', 'b', 'c', 'd', 'f', 'g'], minus: ['g'],
  }
  const body = (map[glyph] || []).map((k) => seg[k]).join('')
  return svgDoc(w, h, `<g fill="${color}">${body}</g>`)
}

function batterySvg(): string {
  return svgDoc(26, 14, `<g fill="none" stroke="#7fe8dd" stroke-width="1.4"><rect x="1" y="2" width="21" height="10" rx="2"/><rect x="23" y="5" width="2" height="4"/></g>`)
}
function colonSvg(): string {
  return svgDoc(12, 58, `<g fill="#eaf6f8"><circle cx="6" cy="18" r="3"/><circle cx="6" cy="40" r="3"/></g>`)
}
function dividerSvg(): string {
  return svgDoc(140, 2, `<rect x="0" y="0" width="140" height="1" fill="#2b4a52"/>`)
}
function weekdaySvg(text: string): string {
  return svgDoc(42, 26, `<text x="21" y="19" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="13" letter-spacing="1" fill="#eaf6f8">${text}</text>`)
}
function calIconSvg(): string {
  return svgDoc(16, 16, `<path d="M8 1 C 5 5, 4 8, 5 11 C 6 14, 10 14, 11 11 C 12 8, 11 6, 9 4 C 9 6, 8 7, 7 7 C 8 5, 8 3, 8 1 Z" fill="#7fe8dd"/>`)
}
function stepsIconSvg(): string {
  return svgDoc(16, 16, `<g fill="#7fe8dd"><ellipse cx="6" cy="5" rx="3" ry="4"/><ellipse cx="11.5" cy="11" rx="2.5" ry="3"/></g>`)
}
function hrIconSvg(): string {
  return svgDoc(16, 16, `<path d="M8 14 C 3 10, 1 7, 4 4 C 6 2, 8 4, 8 5 C 8 4, 10 2, 12 4 C 15 7, 13 10, 8 14 Z" fill="#7fe8dd"/>`)
}

function digitSet(folder: string, prefix = '') {
  return {
    digits: Array.from({ length: 10 }, (_, i) => `assets/${folder}/${prefix}${i}.svg`),
    minus: `assets/${folder}/${prefix}minus.svg`,
  }
}

const manifest = {
  $schema: '../../schemas/manifest.schema.json',
  formatVersion: 1,
  id: '261201102',
  name: 'Life Core · Aware V1.2',
  author: 'Life on Wrist',
  version: '1.2.0',
  description: 'Aware state, V1.2 centered-life layout (top battery/time/date, enlarged core, bottom calories/steps/heart rate; static AOD) for Xiaomi Smart Band 10 (212x520).',
  license: 'MIT',
  device: 'xiaomi-smart-band-10',
  preview: 'generated',
  output: 'life-core-aware-v12',
  compiler: { target: 'native', imageCompression: true },
}

const weekdayItems = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((label, value) => ({
  value, label, asset: `assets/decor/weekday-${value}.svg`,
}))

const frames = Array.from({ length: AWARE.frames }, (_, i) => `assets/core/frame-${String(i).padStart(2, '0')}.png`)

const layout = {
  $schema: '../../schemas/layout.schema.json',
  formatVersion: 1,
  canvas: { width: 212, height: 520, clip: 'pill' },
  assets: {
    digitSets: {
      clock: digitSet('digits'),
      small: digitSet('digits', 's-'),
      aod: digitSet('digits'),
    },
  },
  normal: {
    background: '#000000',
    widgets: [
      { id: 'battery-icon', label: 'Battery', type: 'image', asset: 'assets/decor/battery.svg', x: 69, y: 40, z: 6, locked: true },
      { id: 'battery-value', label: 'Battery %', type: 'number', source: 'battery', digitSet: 'small', digits: 3, align: 'left', spacing: 1, leadingZero: false, x: 99, y: 36, z: 6 },
      { id: 'hours', label: 'Hours', type: 'number', source: 'hour', digitSet: 'clock', digits: 2, align: 'left', spacing: 2, leadingZero: true, x: 42, y: 74, z: 6 },
      { id: 'colon', label: 'Separator', type: 'image', asset: 'assets/decor/colon.svg', x: 104, y: 74, z: 6, locked: true },
      { id: 'minutes', label: 'Minutes', type: 'number', source: 'minute', digitSet: 'clock', digits: 2, align: 'left', spacing: 2, leadingZero: true, x: 120, y: 74, z: 6 },
      { id: 'day', label: 'Date', type: 'number', source: 'day', digitSet: 'small', digits: 2, align: 'left', spacing: 1, leadingZero: true, x: 67, y: 140, z: 5 },
      { id: 'weekday', label: 'Weekday', type: 'image-list', source: 'weekday', items: weekdayItems, fallback: 'exact', x: 102, y: 138, z: 5 },
      { id: 'core', label: 'Enlarged life core', type: 'animation', frames, intervalMs: AWARE.intervalMs, repeat: 0, x: 10, y: 174, z: 4 },
      { id: 'divider', label: 'Divider', type: 'image', asset: 'assets/decor/divider.svg', x: 36, y: 372, z: 2, locked: true },
      { id: 'cal-icon', label: 'Calories icon', type: 'image', asset: 'assets/decor/cal-icon.svg', x: 5, y: 386, z: 3, locked: true },
      { id: 'cal-value', label: 'Calories', type: 'number', source: 'calories', digitSet: 'small', digits: 3, align: 'left', spacing: 1, leadingZero: false, x: 24, y: 384, z: 3 },
      { id: 'steps-icon', label: 'Steps icon', type: 'image', asset: 'assets/decor/steps-icon.svg', x: 74, y: 386, z: 3, locked: true },
      { id: 'steps-value', label: 'Steps', type: 'number', source: 'steps', digitSet: 'small', digits: 4, align: 'left', spacing: 1, leadingZero: false, x: 93, y: 384, z: 3 },
      { id: 'hr-icon', label: 'Heart rate icon', type: 'image', asset: 'assets/decor/hr-icon.svg', x: 158, y: 386, z: 3, locked: true },
      { id: 'hr-value', label: 'Heart rate', type: 'number', source: 'heartRate', digitSet: 'small', digits: 2, align: 'left', spacing: 1, leadingZero: false, x: 177, y: 384, z: 3 },
    ],
  },
  aod: {
    enabled: true,
    background: '#000000',
    widgets: [
      { id: 'aod-battery-icon', label: 'Battery', type: 'image', asset: 'assets/decor/battery.svg', x: 69, y: 40, z: 6, locked: true, opacity: 0.5 },
      { id: 'aod-battery-value', label: 'Battery %', type: 'number', source: 'battery', digitSet: 'small', digits: 3, align: 'left', spacing: 1, leadingZero: false, x: 99, y: 36, z: 6, opacity: 0.5 },
      { id: 'aod-hours', label: 'AOD hours', type: 'number', source: 'hour', digitSet: 'aod', digits: 2, align: 'left', spacing: 2, leadingZero: true, x: 77, y: 150, z: 1, opacity: 0.55 },
      { id: 'aod-minutes', label: 'AOD minutes', type: 'number', source: 'minute', digitSet: 'aod', digits: 2, align: 'left', spacing: 2, leadingZero: true, x: 77, y: 214, z: 1, opacity: 0.55 },
      { id: 'aod-day', label: 'AOD date', type: 'number', source: 'day', digitSet: 'small', digits: 2, align: 'left', spacing: 1, leadingZero: true, x: 67, y: 300, z: 2, opacity: 0.5 },
      { id: 'aod-weekday', label: 'AOD weekday', type: 'image-list', source: 'weekday', items: weekdayItems, fallback: 'exact', x: 102, y: 298, z: 2, opacity: 0.5 },
    ],
  },
}

async function writeText(file: string, text: string): Promise<void> {
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, text)
}
async function renderPng(svg: string, file: string): Promise<void> {
  await mkdir(path.dirname(file), { recursive: true })
  await sharp(Buffer.from(svg)).flatten({ background: '#000000' })
    .png({ compressionLevel: 9, palette: true, colours: 192, dither: 0.4 }).toFile(file)
}

async function main(): Promise<void> {
  console.log('Generating Life Core V1.2 Aware (centered) into', stateRoot)
  await mkdir(stateRoot, { recursive: true })

  const digits = path.join(stateRoot, 'assets', 'digits')
  await mkdir(digits, { recursive: true })
  for (const glyph of ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'minus']) {
    await writeFile(path.join(digits, glyph + '.svg'), sevenSegment(28, 58, '#eaf6f8', glyph))
    await writeFile(path.join(digits, 's-' + glyph + '.svg'), sevenSegment(14, 26, '#7fe8dd', glyph))
  }

  for (let i = 0; i < AWARE.frames; i++) {
    await renderPng(coreFrame(i), path.join(stateRoot, 'assets', 'core', `frame-${String(i).padStart(2, '0')}.png`))
  }
  await writeText(path.join(stateRoot, 'assets', 'core', 'static.svg'), coreFrame(0))

  await writeText(path.join(stateRoot, 'assets', 'decor', 'battery.svg'), batterySvg())
  await writeText(path.join(stateRoot, 'assets', 'decor', 'colon.svg'), colonSvg())
  await writeText(path.join(stateRoot, 'assets', 'decor', 'divider.svg'), dividerSvg())
  await writeText(path.join(stateRoot, 'assets', 'decor', 'cal-icon.svg'), calIconSvg())
  await writeText(path.join(stateRoot, 'assets', 'decor', 'steps-icon.svg'), stepsIconSvg())
  await writeText(path.join(stateRoot, 'assets', 'decor', 'hr-icon.svg'), hrIconSvg())
  for (let i = 0; i < 7; i++) {
    await writeText(path.join(stateRoot, 'assets', 'decor', `weekday-${i}.svg`), weekdaySvg(['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][i]!))
  }

  await writeText(path.join(stateRoot, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n')
  await writeText(path.join(stateRoot, 'layout.json'), JSON.stringify(layout, null, 2) + '\n')
  console.log('Done. Only aware-v12 was written; original aware/calm untouched.')
}

main().catch((e) => { console.error(e); process.exitCode = 1 })

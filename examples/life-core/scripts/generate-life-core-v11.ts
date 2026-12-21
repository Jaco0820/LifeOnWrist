/**
 * NOTE: This script is archived here for reference. To run it, place a copy at
 * <band10-toolkit>/scripts/generate-life-core-v11.ts and execute from the
 * toolkit root. Path helpers assume the toolkit root is the parent of scripts/.
 *
 * Life Core V1.1 asset generator — refines ONLY Dormant & Active.
 *
 * Run from the Band 10 Toolkit root:
 *   npx tsx scripts/generate-life-core-v11.ts
 *
 * Writes into <repo>/examples/life-core/states/{dormant,active}/.
 * Aware and Calm directories are NEVER written by this script (V1.1 lock).
 *
 * Design (docs/VISUAL_DIRECTION_V1_1.md):
 *  - Dormant (凝聚态): compact, inward-gathered translucent ellipse, faint
 *    cyan nucleus, low-frequency breathing, one very subtle internal light
 *    flow. No particles, no ripples, no fast rotation.
 *  - Active  (舒展态): same core identity, a few soft arcs stretching /
 *    retracting slowly around it, brighter (but not harsh) nucleus. Purple
 *    and silver only as local highlights. No explosion / high-speed particles.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const toolkitRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const repoRoot = path.join(toolkitRoot, '..', 'repo')
const outRoot = path.join(repoRoot, 'examples', 'life-core', 'states')

type RefineKey = 'dormant' | 'active'

interface RefineSpec {
  key: RefineKey
  name: string
  id: string
  glow: string
  core: string
  rim: string
  frames: number
  intervalMs: number
  rx: number
  ry: number
  breathe: number
  coreOpacity: number
  mode: 'gather' | 'expand'
}

/** Only these two states are regenerated. Aware/Calm are intentionally absent. */
const REFINED: RefineSpec[] = [
  {
    key: 'dormant', name: 'Life Core · Dormant', id: '261201001',
    glow: '#16333a', core: '#3a8f8a', rim: '#9fc9c9',
    frames: 12, intervalMs: 340, rx: 24, ry: 30, breathe: 1.8,
    coreOpacity: 0.5, mode: 'gather',
  },
  {
    key: 'active', name: 'Life Core · Active', id: '261201003',
    glow: '#1a2e4a', core: '#48e0d0', rim: '#b9a4ff',
    frames: 16, intervalMs: 210, rx: 27, ry: 31, breathe: 2.5,
    coreOpacity: 0.82, mode: 'expand',
  },
]

const FRAME_W = 172
const FRAME_H = 176
const CX = FRAME_W / 2
const CY = FRAME_H / 2

function svgDoc(w: number, h: number, body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`
}

/** Organic translucent life core, V1.1 gathered / expanded forms. */
function coreFrame(spec: RefineSpec, frame: number): string {
  const t = frame / spec.frames
  const phase = t * Math.PI * 2
  const b = Math.sin(phase) * spec.breathe
  const rx = spec.rx + b * 0.8
  const ry = spec.ry + b
  const parts: string[] = []

  parts.push(`<defs>`)
  parts.push(`<radialGradient id="g" cx="50%" cy="48%" r="55%">
    <stop offset="0%" stop-color="${spec.core}" stop-opacity="${spec.coreOpacity}"/>
    <stop offset="38%" stop-color="${spec.core}" stop-opacity="${(spec.coreOpacity * 0.5).toFixed(3)}"/>
    <stop offset="72%" stop-color="${spec.glow}" stop-opacity="${(spec.coreOpacity * 0.3).toFixed(3)}"/>
    <stop offset="100%" stop-color="${spec.glow}" stop-opacity="0"/>
  </radialGradient>`)
  parts.push(`<filter id="s" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>`)
  parts.push(`</defs>`)

  // ACTIVE: soft arcs stretching / retracting slowly, gentle orbit. Behind the core.
  if (spec.mode === 'expand') {
    const count = 4
    for (let i = 0; i < count; i++) {
      const a0 = (i / count) * Math.PI * 2 + phase * 0.12
      const stretch = 0.5 + 0.5 * Math.sin(phase - i * 0.7)
      const inner = Math.max(rx, ry) * 0.92
      const outer = Math.max(rx, ry) * (1.45 + stretch * 0.85)
      const dx = Math.cos(a0), dy = Math.sin(a0) * 0.92
      const x1 = CX + dx * inner, y1 = CY + dy * inner
      const x2 = CX + dx * outer, y2 = CY + dy * outer
      const bend = (i % 2 ? 1 : -1) * (7 + stretch * 9)
      const px = -Math.sin(a0), py = Math.cos(a0)
      const cx = (x1 + x2) / 2 + px * bend
      const cy = (y1 + y2) / 2 + py * bend
      const op = (0.18 + stretch * 0.3).toFixed(3)
      const col = i === 1 ? spec.rim : spec.core // one purple arc as local highlight
      parts.push(`<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(1.6 + stretch * 0.8).toFixed(1)}" stroke-linecap="round" opacity="${op}"/>`)
      parts.push(`<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="${(1.1 + stretch * 0.9).toFixed(1)}" fill="${spec.rim}" opacity="${(0.25 + stretch * 0.35).toFixed(3)}"/>`)
    }
  }

  // outer halo
  parts.push(`<ellipse cx="${CX}" cy="${CY}" rx="${(rx * 1.85).toFixed(1)}" ry="${(ry * 1.85).toFixed(1)}" fill="url(#g)" opacity="0.5"/>`)

  // DORMANT: one very subtle internal light flow sweeping slowly, very low opacity.
  if (spec.mode === 'gather') {
    const sweep = t % 1
    const a = -0.6 + sweep * 1.2
    const rr = ry * 0.72
    const x1 = CX - Math.cos(a) * rr, y1 = CY - Math.sin(a) * rr * 0.5
    const x2 = CX + Math.cos(a) * rr, y2 = CY + Math.sin(a) * rr * 0.5
    parts.push(`<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${CX} ${(CY - rr * 0.55).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${spec.rim}" stroke-width="1" stroke-linecap="round" opacity="0.14"/>`)
  }

  // main translucent body
  parts.push(`<ellipse cx="${CX}" cy="${CY}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="url(#g)" opacity="${spec.coreOpacity}"/>`)
  // thin soft membrane rim
  parts.push(`<ellipse cx="${CX}" cy="${CY}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="none" stroke="${spec.rim}" stroke-width="1" opacity="${spec.mode === 'gather' ? '0.4' : '0.5'}"/>`)
  // inner rim
  parts.push(`<ellipse cx="${CX}" cy="${CY}" rx="${(rx * 0.74).toFixed(1)}" ry="${(ry * 0.74).toFixed(1)}" fill="none" stroke="${spec.core}" stroke-width="1" opacity="0.3"/>`)
  // nucleus
  const nucleus = Math.max(4, Math.min(rx, ry) * 0.3 * (1 + 0.08 * Math.sin(phase)))
  parts.push(`<circle cx="${CX}" cy="${CY}" r="${nucleus.toFixed(1)}" fill="${spec.core}" opacity="${(spec.coreOpacity * 0.85).toFixed(3)}" filter="url(#s)"/>`)
  parts.push(`<circle cx="${CX}" cy="${CY}" r="${(nucleus * 0.5).toFixed(1)}" fill="#eafcf8" opacity="${(spec.coreOpacity * 0.9).toFixed(3)}"/>`)

  return svgDoc(FRAME_W, FRAME_H, parts.join(''))
}

function aodCore(spec: RefineSpec): string {
  const r = Math.min(spec.rx, spec.ry) * 0.92
  return svgDoc(FRAME_W, FRAME_H,
    `<ellipse cx="${CX}" cy="${CY}" rx="${r.toFixed(1)}" ry="${(r * 1.15).toFixed(1)}" fill="none" stroke="${spec.rim}" stroke-width="1.2" opacity="0.5"/>` +
    `<circle cx="${CX}" cy="${CY}" r="${(r * 0.28).toFixed(1)}" fill="${spec.core}" opacity="0.35"/>`
  )
}

function colonSvg(): string {
  return svgDoc(12, 58, `<g fill="#eaf6f8"><circle cx="6" cy="18" r="3"/><circle cx="6" cy="40" r="3"/></g>`)
}
function labelSvg(text: string, color: string, w: number, h: number): string {
  return svgDoc(w, h, `<text x="0" y="${h - 4}" font-family="Helvetica,Arial,sans-serif" font-size="14" letter-spacing="2" fill="${color}">${text}</text>`)
}
function dividerSvg(): string {
  return svgDoc(140, 2, `<rect x="0" y="0" width="140" height="1" fill="#2b4a52"/>`)
}
function batteryOutlineSvg(): string {
  return svgDoc(26, 14, `<g fill="none" stroke="#7fe8dd" stroke-width="1.4"><rect x="1" y="2" width="21" height="10" rx="2"/><rect x="23" y="5" width="2" height="4"/></g>`)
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

async function copyDigits(dest: string): Promise<void> {
  await mkdir(dest, { recursive: true })
  for (const glyph of ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'minus']) {
    await writeFile(path.join(dest, glyph + '.svg'), sevenSegment(28, 58, '#eaf6f8', glyph))
    await writeFile(path.join(dest, 's-' + glyph + '.svg'), sevenSegment(14, 26, '#7fe8dd', glyph))
  }
}

function manifest(spec: RefineSpec) {
  return {
    $schema: '../../schemas/manifest.schema.json',
    formatVersion: 1,
    id: spec.id,
    name: spec.name,
    author: 'Life on Wrist',
    version: '1.1.0',
    description: `${spec.key} state (V1.1 ${spec.mode === 'gather' ? '凝聚态' : '舒展态'}) of the Life Core digital-life prototype for Xiaomi Smart Band 10 (212x520).`,
    license: 'MIT',
    device: 'xiaomi-smart-band-10',
    preview: 'generated',
    output: `life-core-${spec.key}`,
    compiler: { target: 'native', imageCompression: true },
  }
}

function digitSet(folder: string, prefix = '') {
  return {
    digits: Array.from({ length: 10 }, (_, i) => `assets/${folder}/${prefix}${i}.svg`),
    minus: `assets/${folder}/${prefix}minus.svg`,
  }
}

function layout(spec: RefineSpec) {
  const frames = Array.from({ length: spec.frames }, (_, i) => `assets/core/frame-${String(i).padStart(2, '0')}.png`)
  return {
    $schema: '../../schemas/layout.schema.json',
    formatVersion: 1,
    canvas: { width: 212, height: 520, clip: 'pill' },
    assets: {
      digitSets: { clock: digitSet('digits'), small: digitSet('digits', 's-'), aod: digitSet('digits') },
    },
    normal: {
      background: '#000000',
      widgets: [
        { id: 'hours', label: 'Hours', type: 'number', source: 'hour', digitSet: 'clock', digits: 2, align: 'left', spacing: 2, leadingZero: true, x: 42, y: 54, z: 6 },
        { id: 'colon', label: 'Separator', type: 'image', asset: 'assets/decor/colon.svg', x: 104, y: 54, z: 6, locked: true },
        { id: 'minutes', label: 'Minutes', type: 'number', source: 'minute', digitSet: 'clock', digits: 2, align: 'left', spacing: 2, leadingZero: true, x: 120, y: 54, z: 6 },
        { id: 'state-label', label: 'State name', type: 'image', asset: 'assets/decor/label.svg', x: 46, y: 126, z: 2, locked: true },
        { id: 'divider', label: 'Divider', type: 'image', asset: 'assets/decor/divider.svg', x: 36, y: 152, z: 2, locked: true },
        { id: 'core', label: 'Animated life core', type: 'animation', frames, intervalMs: spec.intervalMs, repeat: 0, x: 20, y: 172, z: 4 },
        { id: 'battery-icon', label: 'Battery', type: 'image', asset: 'assets/decor/battery.svg', x: 34, y: 466, z: 3, locked: true },
        { id: 'battery-value', label: 'Battery %', type: 'number', source: 'battery', digitSet: 'small', digits: 3, align: 'left', spacing: 1, leadingZero: false, x: 66, y: 468, z: 3 },
      ],
    },
    aod: {
      enabled: true,
      background: '#000000',
      widgets: [
        { id: 'aod-hours', label: 'AOD hours', type: 'number', source: 'hour', digitSet: 'aod', digits: 2, align: 'left', spacing: 2, leadingZero: true, x: 42, y: 214, z: 1, opacity: 0.55 },
        { id: 'aod-colon', label: 'AOD separator', type: 'image', asset: 'assets/decor/colon.svg', x: 104, y: 214, z: 1, locked: true, opacity: 0.45 },
        { id: 'aod-minutes', label: 'AOD minutes', type: 'number', source: 'minute', digitSet: 'aod', digits: 2, align: 'left', spacing: 2, leadingZero: true, x: 120, y: 214, z: 1, opacity: 0.55 },
        { id: 'aod-core', label: 'AOD core outline', type: 'image', asset: 'assets/aod/core.svg', x: 20, y: 300, z: 2, locked: true },
      ],
    },
  }
}

async function writeText(file: string, text: string): Promise<void> {
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, text)
}
async function renderPng(svg: string, file: string): Promise<void> {
  await mkdir(path.dirname(file), { recursive: true })
  await sharp(Buffer.from(svg))
    .flatten({ background: '#000000' })
    .png({ compressionLevel: 9, palette: true, colours: 192, dither: 0.4 })
    .toFile(file)
}

async function main(): Promise<void> {
  console.log('V1.1 refinement — regenerating ONLY: dormant, active')
  console.log('Output root:', outRoot)
  for (const spec of REFINED) {
    const base = path.join(outRoot, spec.key)
    console.log(' -', spec.key, `(${spec.mode}, ${spec.frames} frames)`)
    await copyDigits(path.join(base, 'assets', 'digits'))
    for (let i = 0; i < spec.frames; i++) {
      await renderPng(coreFrame(spec, i), path.join(base, 'assets', 'core', `frame-${String(i).padStart(2, '0')}.png`))
    }
    // remove any stale frames from the original state beyond the new frame count
    for (let i = spec.frames; i < 24; i++) {
      const f = path.join(base, 'assets', 'core', `frame-${String(i).padStart(2, '0')}.png`)
      try { await (await import('node:fs/promises')).unlink(f) } catch { /* absent */ }
    }
    await writeText(path.join(base, 'assets', 'core', 'static.svg'), coreFrame(spec, 0))
    await writeText(path.join(base, 'assets', 'aod', 'core.svg'), aodCore(spec))
    await writeText(path.join(base, 'assets', 'decor', 'colon.svg'), colonSvg())
    await writeText(path.join(base, 'assets', 'decor', 'label.svg'), labelSvg(spec.key.toUpperCase(), spec.rim, 140, 20))
    await writeText(path.join(base, 'assets', 'decor', 'divider.svg'), dividerSvg())
    await writeText(path.join(base, 'assets', 'decor', 'battery.svg'), batteryOutlineSvg())
    await writeText(path.join(base, 'manifest.json'), JSON.stringify(manifest(spec), null, 2) + '\n')
    await writeText(path.join(base, 'layout.json'), JSON.stringify(layout(spec), null, 2) + '\n')
  }
  console.log('Done. Aware/Calm were NOT touched.')
}

main().catch((e) => { console.error(e); process.exitCode = 1 })

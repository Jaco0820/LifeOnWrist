/**
 * NOTE: This script is archived here for reference. To run it, place a copy at
 * <band10-toolkit>/scripts/generate-life-core-assets.ts and execute from the
 * toolkit root: `npx tsx scripts/generate-life-core-assets.ts`. Path helpers
 * below assume the toolkit root is the parent of the scripts/ directory.
 *
 * Life Core asset generator — Life on Wrist V1.0
 * Generates the four digital-life states (Dormant / Aware / Active / Calm)
 * into the LifeOnWrist main repository at examples/life-core/states/<state>/.
 *
 * The visual core is designed here (not copied from upstream). Digit glyph
 * structure is derived from the upstream MIT-licensed minimal-amoled example
 * and recoloured. Run with: npx tsx scripts/generate-life-core-assets.ts
 */
import { mkdir, writeFile, readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const toolkitRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const repoRoot = path.join(toolkitRoot, '..', 'repo')
const outRoot = path.join(repoRoot, 'examples', 'life-core', 'states')
const upstreamDigits = path.join(toolkitRoot, 'examples', 'minimal-amoled', 'assets', 'digits-large')

type StateKey = 'dormant' | 'aware' | 'active' | 'calm'

interface StateSpec {
  key: StateKey
  name: string
  id: string
  // core palette
  glow: string
  core: string
  rim: string
  particle: string
  // dynamics
  frames: number
  intervalMs: number
  baseRadius: number      // core radius at rest (px)
  breathe: number         // radius oscillation amplitude (px)
  ripples: number         // count of outward sense ripples
  particles: number       // count of energy particles
  coreOpacity: number
}

const STATES: StateSpec[] = [
  {
    key: 'dormant', name: 'Life Core · Dormant', id: '261201001',
    glow: '#2b4a57', core: '#5f8592', rim: '#8fb3bd', particle: '#6d98a3',
    frames: 16, intervalMs: 220, baseRadius: 30, breathe: 2.5,
    ripples: 0, particles: 0, coreOpacity: 0.55,
  },
  {
    key: 'aware', name: 'Life Core · Aware', id: '261201002',
    glow: '#123f45', core: '#38c9c0', rim: '#8ff3e6', particle: '#7fe8dd',
    frames: 16, intervalMs: 200, baseRadius: 34, breathe: 5,
    ripples: 2, particles: 3, coreOpacity: 0.8,
  },
  {
    key: 'active', name: 'Life Core · Active', id: '261201003',
    glow: '#2a1d52', core: '#4cffe1', rim: '#b79bff', particle: '#8f7bff',
    frames: 20, intervalMs: 160, baseRadius: 38, breathe: 9,
    ripples: 3, particles: 7, coreOpacity: 0.95,
  },
  {
    key: 'calm', name: 'Life Core · Calm', id: '261201004',
    glow: '#133b40', core: '#7fe8dd', rim: '#eaf6f8', particle: '#9fd8d6',
    frames: 16, intervalMs: 260, baseRadius: 36, breathe: 4,
    ripples: 1, particles: 2, coreOpacity: 0.78,
  },
]

const FRAME_W = 172
const FRAME_H = 176
const CX = FRAME_W / 2
const CY = FRAME_H / 2

function svgDoc(w: number, h: number, body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`
}

/** A soft organic life core: layered translucent glow, nucleus, ripple rings and particles. */
function coreFrame(spec: StateSpec, frame: number): string {
  const t = frame / spec.frames
  const phase = t * Math.PI * 2
  const r = spec.baseRadius + Math.sin(phase) * spec.breathe
  // gentle squash/stretch gives an organic breathing cell, larger in Active
  const deform = 1 + (spec.key === 'active' ? 0.10 : 0.045) * Math.sin(phase * 2)
  const ry = r * deform
  const parts: string[] = []

  parts.push(`<defs>`)
  parts.push(`<radialGradient id="g" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="${spec.core}" stop-opacity="${Math.min(1, spec.coreOpacity + 0.05)}"/>
    <stop offset="42%" stop-color="${spec.core}" stop-opacity="${(spec.coreOpacity * 0.55).toFixed(3)}"/>
    <stop offset="72%" stop-color="${spec.glow}" stop-opacity="${(spec.coreOpacity * 0.35).toFixed(3)}"/>
    <stop offset="100%" stop-color="${spec.glow}" stop-opacity="0"/>
  </radialGradient>`)
  parts.push(`<filter id="s" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>`)
  parts.push(`</defs>`)

  // outer halo
  parts.push(`<ellipse cx="${CX}" cy="${CY}" rx="${(r * 1.9).toFixed(1)}" ry="${(ry * 1.9).toFixed(1)}" fill="url(#g)" opacity="0.55"/>`)

  // sense ripples (expanding thin rings)
  for (let i = 0; i < spec.ripples; i++) {
    const p = (t + i / spec.ripples) % 1
    const rr = r * (1.15 + p * 1.35)
    const op = (1 - p) * 0.28
    parts.push(`<ellipse cx="${CX}" cy="${CY}" rx="${rr.toFixed(1)}" ry="${(rr * 0.92).toFixed(1)}" fill="none" stroke="${spec.rim}" stroke-width="1.4" opacity="${op.toFixed(3)}"/>`)
  }

  // main translucent body
  parts.push(`<ellipse cx="${CX}" cy="${CY}" rx="${r.toFixed(1)}" ry="${ry.toFixed(1)}" fill="url(#g)" opacity="${spec.coreOpacity}"/>`)
  // bright rim
  parts.push(`<ellipse cx="${CX}" cy="${CY}" rx="${(r * 0.92).toFixed(1)}" ry="${(ry * 0.92).toFixed(1)}" fill="none" stroke="${spec.rim}" stroke-width="1.6" opacity="0.65"/>`)
  // nucleus
  const nucleus = Math.max(5, r * 0.32 * (1 + 0.12 * Math.sin(phase)))
  parts.push(`<circle cx="${CX}" cy="${CY}" r="${nucleus.toFixed(1)}" fill="#ffffff" opacity="${(spec.coreOpacity * 0.9).toFixed(3)}" filter="url(#s)"/>`)
  parts.push(`<circle cx="${CX}" cy="${CY}" r="${(nucleus * 0.55).toFixed(1)}" fill="#ffffff" opacity="${spec.coreOpacity}"/>`)

  // energy particles
  for (let i = 0; i < spec.particles; i++) {
    const a = (i / spec.particles) * Math.PI * 2 + phase * 0.5
    const dist = r * (1.45 + 0.25 * Math.sin(phase + i))
    const px = CX + Math.cos(a) * dist
    const py = CY + Math.sin(a) * dist * 0.9
    const pr = 1.4 + (i % 2) * 0.9
    parts.push(`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${pr}" fill="${spec.particle}" opacity="0.72"/>`)
  }
  return svgDoc(FRAME_W, FRAME_H, parts.join(''))
}

/** Static core image (first/quiescent frame) used as the always-on image widget. */
function staticCore(spec: StateSpec): string {
  return coreFrame(spec, 0)
}

/** Dim minimal core outline for AOD. */
function aodCore(spec: StateSpec): string {
  const r = spec.baseRadius * 0.9
  return svgDoc(FRAME_W, FRAME_H,
    `<ellipse cx="${CX}" cy="${CY}" rx="${r.toFixed(1)}" ry="${(r * 0.95).toFixed(1)}" fill="none" stroke="${spec.rim}" stroke-width="1.2" opacity="0.5"/>` +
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

/** Seven-segment glyph, self-drawn for exact 28x58 / 10x20 sizing. */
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
  // clock digits: 28x58 silver-white (legible); small: 14x26 cyan (restrained)
  for (const glyph of ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'minus']) {
    await writeFile(path.join(dest, glyph + '.svg'), sevenSegment(28, 58, '#eaf6f8', glyph))
    await writeFile(path.join(dest, 's-' + glyph + '.svg'), sevenSegment(14, 26, '#7fe8dd', glyph))
  }
}

function manifest(spec: StateSpec) {
  return {
    $schema: '../../schemas/manifest.schema.json',
    formatVersion: 1,
    id: spec.id,
    name: spec.name,
    author: 'Life on Wrist',
    version: '1.0.0',
    description: `${spec.key} state of the Life Core digital-life prototype for Xiaomi Smart Band 10 (212x520).`,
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

function layout(spec: StateSpec) {
  const frames = Array.from({ length: spec.frames }, (_, i) => `assets/core/frame-${String(i).padStart(2, '0')}.png`)
  return {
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
        // Time — top, first-read priority. 28px digits: HH(28+2+28)=58, colon 12, MM 58 => 128px, centered in 212 => x=42
        { id: 'hours', label: 'Hours', type: 'number', source: 'hour', digitSet: 'clock', digits: 2, align: 'left', spacing: 2, leadingZero: true, x: 42, y: 54, z: 6 },
        { id: 'colon', label: 'Separator', type: 'image', asset: 'assets/decor/colon.svg', x: 104, y: 54, z: 6, locked: true },
        { id: 'minutes', label: 'Minutes', type: 'number', source: 'minute', digitSet: 'clock', digits: 2, align: 'left', spacing: 2, leadingZero: true, x: 120, y: 54, z: 6 },
        // State label (small, restrained) + divider
        { id: 'state-label', label: 'State name', type: 'image', asset: 'assets/decor/label.svg', x: 46, y: 126, z: 2, locked: true },
        { id: 'divider', label: 'Divider', type: 'image', asset: 'assets/decor/divider.svg', x: 36, y: 152, z: 2, locked: true },
        // Life core — visual subject, animated frames (172x176 centered: x=20)
        { id: 'core', label: 'Animated life core', type: 'animation', frames, intervalMs: spec.intervalMs, repeat: 0, x: 20, y: 172, z: 4 },
        // Minimal bottom info: battery outline + small percentage (kept in separate lane)
        { id: 'battery-icon', label: 'Battery', type: 'image', asset: 'assets/decor/battery.svg', x: 34, y: 466, z: 3, locked: true },
        { id: 'battery-value', label: 'Battery %', type: 'number', source: 'battery', digitSet: 'small', digits: 3, align: 'left', spacing: 1, leadingZero: false, x: 66, y: 468, z: 3 },
      ],
    },
    aod: {
      enabled: true,
      background: '#000000',
      widgets: [
        // AOD: low brightness time only + very restrained core outline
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
  console.log('Generating Life Core assets into', outRoot)
  for (const spec of STATES) {
    const base = path.join(outRoot, spec.key)
    console.log(' -', spec.key)
    await copyDigits(path.join(base, 'assets', 'digits'))
    // core animation frames
    for (let i = 0; i < spec.frames; i++) {
      await renderPng(coreFrame(spec, i), path.join(base, 'assets', 'core', `frame-${String(i).padStart(2, '0')}.png`))
    }
    // static core + aod
    await writeText(path.join(base, 'assets', 'core', 'static.svg'), staticCore(spec))
    await writeText(path.join(base, 'assets', 'aod', 'core.svg'), aodCore(spec))
    // decor
    await writeText(path.join(base, 'assets', 'decor', 'colon.svg'), colonSvg())
    await writeText(path.join(base, 'assets', 'decor', 'label.svg'), labelSvg(spec.key.toUpperCase(), spec.rim, 140, 20))
    await writeText(path.join(base, 'assets', 'decor', 'divider.svg'), dividerSvg())
    await writeText(path.join(base, 'assets', 'decor', 'battery.svg'), batteryOutlineSvg())
    // manifest + layout
    await writeText(path.join(base, 'manifest.json'), JSON.stringify(manifest(spec), null, 2) + '\n')
    await writeText(path.join(base, 'layout.json'), JSON.stringify(layout(spec), null, 2) + '\n')
  }
  console.log('Done.')
}

main().catch((e) => { console.error(e); process.exitCode = 1 })

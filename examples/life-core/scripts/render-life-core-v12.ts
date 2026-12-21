/**
 * Render V1.2 Aware previews and layout-check images.
 *
 * Run from the Band 10 Toolkit root:
 *   npx tsx scripts/render-life-core-v12.ts
 */
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { buildProject, renderPreviewPng } from '../builder/index.ts'
import { DEFAULT_SIMULATION } from '../core/index.ts'

const toolkitRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const repoRoot = path.join(toolkitRoot, '..', 'repo')
const projectDir = path.join(repoRoot, 'examples', 'life-core', 'states', 'aware-v12')
const previewRoot = path.join(repoRoot, 'examples', 'life-core', 'previews')

function guides(): Buffer {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="212" height="520">
    <g fill="none" stroke="#ff6b6b" stroke-width="1" opacity="0.8" stroke-dasharray="4 4">
      <rect x="12" y="48" width="188" height="424"/>
    </g>
    <g font-family="Helvetica,Arial,sans-serif" font-size="9" fill="#ff9d9d" opacity="0.9">
      <text x="14" y="44">SAFE x=12..200</text>
      <text x="14" y="480">SAFE y=48..472</text>
    </g>
  </svg>`
  return Buffer.from(svg)
}

async function main(): Promise<void> {
  await mkdir(previewRoot, { recursive: true })
  const build = await buildProject(projectDir)
  if (!build.project.layout.aod?.enabled) throw new Error('V1.2 AOD is not enabled')
  const activePath = path.join(previewRoot, 'aware-v12-active.png')
  const aodPath = path.join(previewRoot, 'aware-v12-aod.png')
  await renderPreviewPng(build.project, build.project.layout.normal, build.normalAssets, activePath, DEFAULT_SIMULATION)
  await renderPreviewPng(build.project, build.project.layout.aod, build.aodAssets, aodPath, DEFAULT_SIMULATION)

  const active = await sharp(activePath).png().toBuffer()
  const aod = await sharp(aodPath).png().toBuffer()
  await sharp({
    create: { width: 424, height: 520, channels: 4, background: '#000000' },
  })
    .composite([
      { input: active, left: 0, top: 0 },
      { input: aod, left: 212, top: 0 },
    ])
    .png({ compressionLevel: 9 })
    .toFile(path.join(previewRoot, 'aware-v12-side-by-side.png'))

  const overlay = guides()
  await sharp(activePath)
    .composite([{ input: overlay, left: 0, top: 0 }])
    .png({ compressionLevel: 9 })
    .toFile(path.join(previewRoot, 'aware-v12-safe-margin-active.png'))
  await sharp(aodPath)
    .composite([{ input: overlay, left: 0, top: 0 }])
    .png({ compressionLevel: 9 })
    .toFile(path.join(previewRoot, 'aware-v12-safe-margin-aod.png'))
  await sharp({
    create: { width: 424, height: 520, channels: 4, background: '#000000' },
  })
    .composite([
      { input: await sharp(activePath).composite([{ input: overlay, left: 0, top: 0 }]).png().toBuffer(), left: 0, top: 0 },
      { input: await sharp(aodPath).composite([{ input: overlay, left: 0, top: 0 }]).png().toBuffer(), left: 212, top: 0 },
    ])
    .png({ compressionLevel: 9 })
    .toFile(path.join(previewRoot, 'aware-v12-safe-margin.png'))

  console.log('Rendered aware-v12: active, aod, side-by-side, safe-margin (active/aod/combined)')
}

main().catch((error) => { console.error(error); process.exitCode = 1 })

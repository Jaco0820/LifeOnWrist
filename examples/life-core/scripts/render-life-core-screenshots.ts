/**
 * NOTE: This script is archived here for reference. To run it, place a copy at
 * <band10-toolkit>/scripts/render-life-core-screenshots.ts and execute from the
 * toolkit root: `npx tsx scripts/render-life-core-screenshots.ts`.
 *
 * Render 212x520 preview screenshots for the four Life Core states.
 * Outputs previews/<state>-active.png and <state>-aod.png into the main repo.
 * Run with: npx tsx scripts/render-life-core-screenshots.ts
 */
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { buildProject, renderPreviewPng } from '../builder/index.ts'
import { DEFAULT_SIMULATION } from '../core/index.ts'

const toolkitRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const repoRoot = path.join(toolkitRoot, '..', 'repo')
const stateRoot = path.join(repoRoot, 'examples', 'life-core', 'states')
const previewRoot = path.join(repoRoot, 'examples', 'life-core', 'previews')

const states = ['dormant', 'aware', 'active', 'calm']

async function main(): Promise<void> {
  await mkdir(previewRoot, { recursive: true })
  for (const state of states) {
    const dir = path.join(stateRoot, state)
    const build = await buildProject(dir)
    // active preview (deterministic default simulation)
    await renderPreviewPng(
      build.project, build.project.layout.normal, build.normalAssets,
      path.join(previewRoot, `${state}-active.png`), DEFAULT_SIMULATION,
    )
    // AOD preview
    if (!build.project.layout.aod?.enabled) throw new Error(`${state}: AOD not enabled`)
    await renderPreviewPng(
      build.project, build.project.layout.aod, build.aodAssets,
      path.join(previewRoot, `${state}-aod.png`), DEFAULT_SIMULATION,
    )
    console.log(`Rendered ${state}: active + aod`)
  }
  console.log('Screenshots written to', previewRoot)
}

main().catch((e) => { console.error(e); process.exitCode = 1 })

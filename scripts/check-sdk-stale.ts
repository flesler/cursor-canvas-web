/**
 * Fails when the IDE's canvas SDK differs from the one last vendored by
 * `npm run sync:sdk`, by comparing its tree hash to manifest.json `sourceHash`.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { hashCanvasSdkTree } from './hash-canvas-sdk-tree.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifestPath = path.join(root, 'src/vendor/canvas-sdk/manifest.json')
const live = process.env.CURSOR_SDK_DIR ?? path.join(os.homedir(), '.cursor/skills-cursor/canvas/sdk')

if (!fs.existsSync(live)) {
  console.error(`check-sdk-stale: no IDE SDK at ${live}`)
  process.exit(1)
}
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as { sourceHash?: string; syncedAt?: string }
const liveHash = hashCanvasSdkTree(live)
if (!manifest.sourceHash) {
  console.error('check-sdk-stale: manifest.json has no sourceHash; run npm run sync:sdk once to record it')
  process.exit(1)
}
if (manifest.sourceHash !== liveHash) {
  console.error(`check-sdk-stale: the IDE SDK at ${live} changed since the ${manifest.syncedAt ?? 'last'} sync; run npm run sync:sdk`)
  process.exit(1)
}
console.log(`check-sdk-stale: vendored SDK matches ${live}`)

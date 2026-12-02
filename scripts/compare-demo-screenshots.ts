/**
 * Compare demo PNG pairs (baseline vs candidate), ignoring antialiasing.
 * Exit 0 when they match, 1 when they differ (writes `<name>.diff.png` into
 * the candidate dir), 2 when a pair cannot be compared.
 *
 * Usage:
 *   tsx scripts/compare-demo-screenshots.ts <baseline-dir> <candidate-dir>
 *   tsx scripts/compare-demo-screenshots.ts --record <baseline-dir>
 *
 * `--record` writes the render environment next to the baselines. Fonts
 * differ between OS versions and shift layout, so a mismatch is reported to
 * tell environment drift apart from shim drift.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import pixelmatch from 'pixelmatch'
import { PNG } from 'pngjs'

const PAIRS = ['demo-light.png', 'demo-dark.png']
const ENV_FILE = 'demo-screenshots.env.json'
const MAX_DIFF_RATIO = 0.0005

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const openCanvas = process.env.OPEN_CANVAS_ROOT ?? path.join(repo, '../open-canvas')

function renderEnv(): Record<string, string> {
  const pkg = path.join(openCanvas, 'node_modules/playwright-core/package.json')
  const playwright = fs.existsSync(pkg)
    ? (JSON.parse(fs.readFileSync(pkg, 'utf8')) as { version: string }).version
    : 'unknown'
  return { os: `${os.platform()} ${os.release()}`, playwright }
}

function readPng(file: string): PNG {
  return PNG.sync.read(fs.readFileSync(file))
}

function crop(png: PNG, width: number, height: number): Buffer {
  return png.data.subarray(0, width * height * 4)
}

/** First row pixelmatch painted with its diff color, or -1. */
function firstDiffRow(diff: Buffer, width: number, height: number): number {
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4
      if (diff[i] === 255 && diff[i + 1] === 0 && diff[i + 2] === 0) {
        return y
      }
    }
  }
  return -1
}

function compare(baselineDir: string, candidateDir: string): number {
  const recorded = path.join(baselineDir, ENV_FILE)
  if (fs.existsSync(recorded)) {
    const base = JSON.parse(fs.readFileSync(recorded, 'utf8')) as Record<string, string>
    const here = renderEnv()
    const changed = Object.keys(here).filter(k => base[k] !== here[k])
    if (changed.length > 0) {
      console.log(`note: baselines were rendered on ${changed.map(k => `${k} ${base[k]}`).join(', ')}; this machine has ${changed.map(k => `${k} ${here[k]}`).join(', ')}. Font rendering can differ, so a diff may be environment drift.`)
    }
  }

  let status = 0
  for (const name of PAIRS) {
    const basePath = path.join(baselineDir, name)
    const candPath = path.join(candidateDir, name)
    for (const p of [basePath, candPath]) {
      if (!fs.existsSync(p)) {
        console.error(`${name}: missing ${p}`)
        return 2
      }
    }
    const a = readPng(basePath)
    const b = readPng(candPath)
    const width = Math.min(a.width, b.width)
    const height = Math.min(a.height, b.height)
    const diff = new PNG({ width, height })
    const sameSize = a.width === b.width && a.height === b.height
    const pixels = sameSize
      ? pixelmatch(a.data, b.data, diff.data, width, height, { threshold: 0.1 })
      : pixelmatch(crop(a, width, height), crop(b, width, height), diff.data, width, height, { threshold: 0.1 })
    if (sameSize && pixels / (width * height) <= MAX_DIFF_RATIO) {
      console.log(`${name}: matches${pixels > 0 ? ` (${pixels} px within tolerance)` : ''}`)
      continue
    }
    status = 1
    const diffPath = path.join(candidateDir, name.replace(/\.png$/, '.diff.png'))
    fs.writeFileSync(diffPath, PNG.sync.write(diff))
    const size = sameSize ? '' : `size ${a.width}×${a.height} vs ${b.width}×${b.height} (Δh=${b.height - a.height >= 0 ? '+' : ''}${b.height - a.height}px), `
    const row = firstDiffRow(diff.data, width, height)
    console.log(`${name}: differs (${size}${(pixels / (width * height) * 100).toFixed(2)}% pixels, first at y=${row}); diff image ${diffPath}`)
  }
  return status
}

const args = process.argv.slice(2)
if (args[0] === '--record' && args[1]) {
  fs.writeFileSync(path.join(args[1], ENV_FILE), `${JSON.stringify(renderEnv(), null, 2)}\n`)
  process.exit(0)
}
if (args.length !== 2) {
  console.error('usage: compare-demo-screenshots.ts <baseline-dir> <candidate-dir> | --record <baseline-dir>')
  process.exit(2)
}
process.exit(compare(path.resolve(args[0]), path.resolve(args[1])))

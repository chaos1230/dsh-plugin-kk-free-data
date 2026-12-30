#!/usr/bin/env node
/**
 * Build docs/index.json for the GitHub Pages plugin index and validate it with
 * the official DSH market index format parser.
 *
 * Usage:
 *   node scripts/build-index.mjs                 # git source at the current HEAD (default)
 *   node scripts/build-index.mjs --source npm    # install the published npm package instead
 *   node scripts/build-index.mjs --commit <40-hex> --git-url <https repo URL>
 *   node scripts/build-index.mjs --timestamp 1790000000
 *
 * The default git source uses `package.json`'s repository URL (without `.git`)
 * and the current `HEAD` commit. Commit code changes before rebuilding the
 * index, then commit the generated docs/index.json afterwards.
 */

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseMarketIndex } from '@deepseek-ai/dsh-plugin-market-index'

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)))
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))

function arg(name, fallback) {
  const index = process.argv.indexOf(name)
  return index >= 0 && index + 1 < process.argv.length ? process.argv[index + 1] : fallback
}

function isPlaceholder(value) {
  return typeof value === 'string' && /YOUR_GITHUB_USER/i.test(value)
}

function gitHead() {
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim()
  } catch {
    throw new Error('Cannot read the current git HEAD. Pass --commit <40-hex> or run --source npm.')
  }
}

const sourceType = arg('--source', 'git')
const timestamp = Number(arg('--timestamp', Math.floor(Date.now() / 1000)))
if (!Number.isInteger(timestamp) || timestamp < 0 || timestamp >= 1e11) {
  throw new Error('--timestamp must be an integer Unix time in seconds below 10^11')
}

let source
if (sourceType === 'npm') {
  const registry = arg('--registry', '')
  source = registry === '' ? { type: 'npm' } : { type: 'npm', registry }
} else if (sourceType === 'git') {
  const url = arg('--git-url', String(pkg.repository?.url ?? '').replace(/\.git$/, ''))
  const commit = arg('--commit', gitHead())
  const gitPath = arg('--git-path', '')
  if (!/^https:\/\//.test(url)) {
    throw new Error('Git source needs an absolute https repository URL: pass --git-url or set package.json repository.url')
  }
  if (!/^[0-9a-f]{40}$/.test(commit)) {
    throw new Error('--commit must be a full lowercase 40-hex commit SHA')
  }
  source = { type: 'git', url, commit, ...(gitPath === '' ? {} : { path: gitPath }) }
} else {
  throw new Error('--source must be npm or git')
}

const homepage = isPlaceholder(pkg.homepage) ? undefined : pkg.homepage
const repositoryUrl = pkg.repository?.url
const repository = isPlaceholder(repositoryUrl)
  ? undefined
  : { url: repositoryUrl, ...(pkg.repository?.directory ? { directory: pkg.repository.directory } : {}) }

const plugin = {
  name: pkg.name,
  title: { en: 'KK Free Data', zh: 'KK Free Data' },
  description: {
    en: 'Open the local KK Free Data 0.1f experimental app from DSH — local visualization of U.S. inpatient surgery trends, 2016–2023. Opens in the system browser or DSH\'s right sidebar and starts or reuses the local Streamlit service; the app and its Python environment are installed separately.',
    zh: '在 DSH 中一键打开本地 KK Free Data 0.1f 实验版，本地可视化 2016–2023 美国住院手术量趋势。支持系统浏览器或 DSH 右侧栏，自动启动或复用本地 Streamlit 服务；需另行安装应用及其 Python 环境。',
  },
  icon: 'icons/kk-free-data.svg',
  author: typeof pkg.author === 'string' ? pkg.author : undefined,
  ...(homepage === undefined ? {} : { homepage }),
  ...(repository === undefined ? {} : { repository }),
  metadata: {
    keywords: ['kk-free-data', 'streamlit', 'medical-data', 'surgery-trends', 'launcher'],
  },
  versions: [
    {
      version: pkg.version,
      publishTimestamp: timestamp,
      source,
      engines: { dsh: pkg.engines?.dsh ?? '^0.4.0-rc.1' },
    },
  ],
}

const index = {
  format: 1,
  title: { en: 'Jiakai\'s DSH plugins', zh: 'Jiakai 的 DSH 插件' },
  description: {
    en: 'Local-first tools for DeepSeek Harness.',
    zh: '为 DeepSeek Harness 提供的本地优先工具。',
  },
  plugins: [plugin],
}

// The parser resolves a relative icon against the index URL; use a placeholder
// origin for validation. The written index keeps the relative icon path.
const validated = parseMarketIndex(index, 'https://example.invalid/index.json')
if (validated.plugins.length !== 1 || validated.plugins[0].versions.length !== 1) {
  throw new Error('unexpected validated index shape')
}

const outDir = path.join(root, 'docs')
const iconsDir = path.join(outDir, 'icons')
fs.mkdirSync(iconsDir, { recursive: true })
fs.copyFileSync(path.join(root, 'icon.svg'), path.join(iconsDir, 'kk-free-data.svg'))
fs.writeFileSync(path.join(outDir, 'index.json'), `${JSON.stringify(index, null, 2)}\n`, 'utf8')
fs.writeFileSync(path.join(outDir, '.nojekyll'), '', 'utf8')

console.log(`wrote ${path.relative(root, path.join(outDir, 'index.json'))}`)
console.log(`plugin: ${pkg.name}@${pkg.version} (${sourceType})`)
console.log(`engines.dsh: ${plugin.versions[0].engines.dsh}`)
if (sourceType === 'git') console.log(`git source: ${source.url} @ ${source.commit}`)
console.log('official @deepseek-ai/dsh-plugin-market-index parser: OK')
console.log('after pushing to GitHub (Pages workflow, or Settings -> Pages -> /docs):')
console.log('  https://chaos1230.github.io/dsh-plugin-kk-free-data/index.json')

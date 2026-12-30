#!/usr/bin/env node
/** Refuse an npm publish while release placeholders are still present. */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)))
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
const problems = []

if (pkg.private === true) problems.push('package.json still has "private": true')
if (typeof pkg.name !== 'string' || pkg.name.startsWith('@local/')) {
  problems.push('package.json still uses a local package name')
}
for (const [label, value] of [
  ['homepage', pkg.homepage],
  ['repository.url', pkg.repository?.url],
  ['bugs.url', pkg.bugs?.url],
]) {
  if (typeof value !== 'string' || value.trim() === '') problems.push(`${label} is missing`)
  else if (/YOUR_GITHUB_USER/i.test(value)) problems.push(`${label} still contains YOUR_GITHUB_USER`)
}
if (typeof pkg.license !== 'string' || pkg.license.trim() === '' || pkg.license === 'UNLICENSED') {
  problems.push('license is missing or UNLICENSED (set a SPDX license and include LICENSE)')
}
if (!fs.existsSync(path.join(root, 'LICENSE'))) problems.push('LICENSE file is missing')
if (typeof pkg.author !== 'string' || pkg.author.trim() === '') problems.push('author is missing')

if (problems.length > 0) {
  console.error('Refusing to publish; fix these first (see PUBLISHING.md):')
  for (const problem of problems) console.error(`  - ${problem}`)
  process.exit(1)
}
console.log(`publish checks passed for ${pkg.name}@${pkg.version}`)

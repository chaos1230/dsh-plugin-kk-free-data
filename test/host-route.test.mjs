/**
 * Standalone integration test for the KK Free Data Host half.
 *
 * Run with a Node 20+ runtime (the DSH Desktop Electron runtime works):
 *   ELECTRON_RUN_AS_NODE=1 "$DSH_NODE_EXECUTABLE" test/host-route.test.mjs
 *
 * It starts the real Streamlit app on a free loopback port, checks the ensure
 * route and commands, verifies cleanup, then checks the foreign-server and
 * missing-directory error codes. No files are modified.
 */

import assert from 'node:assert/strict'
import http from 'node:http'
import net from 'node:net'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const pluginUrl = new URL('../index.js', import.meta.url).href
const appDir = path.resolve(fileURLToPath(new URL('../../../', import.meta.url)))
const mod = await import(pluginUrl)

// The exported Config schema validates profile overrides and supplies defaults.
assert.deepEqual(mod.Config({}), {
  appDir: '',
  appFile: 'app21.py',
  port: 8501,
  autoStart: true,
  startTimeoutMs: 30_000,
  stopTimeoutMs: 5_000,
  python: '',
})
assert.throws(() => mod.Config({ port: 0 }), /port/)
assert.throws(() => mod.Config({ appFile: 7 }), /appFile/)

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer()
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      server.close(() => resolve(port))
    })
  })
}

function makeHarness() {
  const commands = new Map()
  const routes = []
  const cleanups = []
  const ctx = {
    commands: {
      register(definition) {
        if (commands.has(definition.name)) throw new Error(`duplicate command: ${definition.name}`)
        commands.set(definition.name, definition)
        return () => { commands.delete(definition.name) }
      },
    },
    webServer: {
      register(route) {
        routes.push(route)
        return () => {
          const index = routes.indexOf(route)
          if (index >= 0) routes.splice(index, 1)
        }
      },
    },
    effect(fn) {
      cleanups.push(fn())
    },
  }
  return { ctx, commands, routes, cleanups }
}

async function dispose(harness) {
  for (const cleanup of harness.cleanups.reverse()) {
    if (typeof cleanup === 'function') await cleanup()
  }
}

async function callEnsure(route, { peer, method = 'POST' } = {}) {
  const res = {
    statusCode: 0,
    headers: {},
    body: '',
    setHeader(name, value) { this.headers[name.toLowerCase()] = value },
    end(chunk) { this.body += chunk === undefined ? '' : String(chunk) },
  }
  const owner = peer ?? { principal: { kind: 'owner' } }
  await route.handler({ method, url: route.path, headers: {}, resume() {} }, res, owner)
  let json = null
  try { json = JSON.parse(res.body) } catch { /* not JSON */ }
  return { status: res.statusCode, headers: res.headers, json }
}

async function health(port) {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/_stcore/health`, {
      signal: AbortSignal.timeout(1200),
    })
    return response.ok && (await response.text()).trim() === 'ok'
  } catch {
    return false
  }
}

const port = await freePort()
const harness = makeHarness()
let dummy = null

try {
  mod.apply(harness.ctx, {
    appDir,
    appFile: 'app21.py',
    port,
    autoStart: false,
    startTimeoutMs: 60_000,
  })

  assert.deepEqual([...harness.commands.keys()].sort(), ['kk', 'kk-free-data'])
  assert.equal(harness.routes.length, 1)
  const route = harness.routes[0]
  assert.equal(route.kind, 'exact')
  assert.equal(route.auth, 'required')
  assert.equal(route.path, '/kk-free-data/ensure')

  const forbidden = await callEnsure(route, { peer: { principal: { kind: 'guest' } } })
  assert.equal(forbidden.status, 403)
  assert.equal(forbidden.json.code, 'forbidden')

  const wrongMethod = await callEnsure(route, { method: 'GET' })
  assert.equal(wrongMethod.status, 405)
  assert.equal(wrongMethod.headers.allow, 'POST')

  const first = await callEnsure(route)
  assert.equal(first.status, 200)
  assert.equal(first.json.ok, true)
  assert.equal(first.json.started, true)
  assert.equal(first.json.url, `http://127.0.0.1:${port}/`)
  assert.equal(await health(port), true)

  const second = await callEnsure(route)
  assert.equal(second.json.ok, true)
  assert.equal(second.json.started, false)

  const command = await harness.commands.get('kk-free-data').handler({})
  assert.equal(command.kind, 'success')
  assert.match(command.text, /已在运行/)

  await dispose(harness)
  await new Promise((resolve) => setTimeout(resolve, 600))
  assert.equal(await health(port), false, 'cleanup should stop the Streamlit process')

  // A healthy server that is not this project's app must not be reused.
  dummy = http.createServer((req, res) => {
    if (req.url === '/_stcore/health') {
      res.statusCode = 200
      res.end('ok')
    } else {
      res.statusCode = 404
      res.end('not found')
    }
  })
  await new Promise((resolve) => dummy.listen(port, '127.0.0.1', resolve))
  const foreign = await callEnsure(route)
  assert.equal(foreign.status, 200)
  assert.equal(foreign.json.ok, false)
  assert.equal(foreign.json.code, 'port-foreign')
  await new Promise((resolve) => dummy.close(resolve))
  dummy = null

  const missing = makeHarness()
  const missingPort = await freePort()
  mod.apply(missing.ctx, {
    appDir: '/tmp/kkf-no-such-directory',
    appFile: 'app21.py',
    port: missingPort,
    autoStart: false,
  })
  const missingResult = await callEnsure(missing.routes[0])
  assert.equal(missingResult.json.ok, false)
  assert.equal(missingResult.json.code, 'app-dir-missing')
  await dispose(missing)

  // An empty appDir with KK_FREE_DATA_DIR set uses auto-detection.
  const previousEnv = process.env.KK_FREE_DATA_DIR
  process.env.KK_FREE_DATA_DIR = appDir
  const detected = makeHarness()
  const detectedPort = await freePort()
  mod.apply(detected.ctx, {
    appDir: '',
    appFile: 'app21.py',
    port: detectedPort,
    autoStart: false,
    startTimeoutMs: 60_000,
  })
  const detectedResult = await callEnsure(detected.routes[0])
  assert.equal(detectedResult.json.ok, true)
  assert.equal(detectedResult.json.started, true)
  assert.equal(detectedResult.json.url, `http://127.0.0.1:${detectedPort}/`)
  await dispose(detected)
  await new Promise((resolve) => setTimeout(resolve, 600))
  assert.equal(await health(detectedPort), false, 'auto-detected server should stop on cleanup')
  if (previousEnv === undefined) delete process.env.KK_FREE_DATA_DIR
  else process.env.KK_FREE_DATA_DIR = previousEnv

  console.log('host route tests passed:', {
    port,
    commands: ['kk', 'kk-free-data'],
    errors: ['forbidden', 'method-not-allowed', 'port-foreign', 'app-dir-missing'],
    configSchema: true,
    autoDetect: 'KK_FREE_DATA_DIR',
  })
} finally {
  if (dummy !== null) await new Promise((resolve) => dummy.close(resolve))
  await dispose(harness).catch(() => {})
}

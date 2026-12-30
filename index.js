/**
 * KK Free Data 0.1f 实验版 — DSH Host launcher.
 *
 * Starts the local Streamlit app on demand (and once at activation when
 * `autoStart` is on), exposes `POST /kk-free-data/ensure` for the Client
 * launcher, and registers the `/kk-free-data` and `/kk` human commands.
 * It stops only the process this plugin started itself. A server that was
 * already running on the configured port is reused only after its command
 * line confirms it is this project's app.
 */

import { execFile, spawn } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import path from 'node:path'
import http from 'node:http'
import net from 'node:net'
import { promisify } from 'node:util'
import z from '@deepseek-ai/schemastery'

const execFileAsync = promisify(execFile)

export const name = 'kk-free-data'
export const inject = ['commands', 'webServer']

/**
 * Profile configuration. `appDir: ''` means "auto-detect": the plugin looks in
 * `KK_FREE_DATA_DIR` and a few common folders for `appFile`. Leave the values
 * empty to use these defaults; override them in the profile's
 * `cordis.patch.yml` when the app lives elsewhere.
 */
export const Config = z.object({
  appDir: z.string().default(''),
  appFile: z.string().default('app21.py'),
  port: z.number().step(1).min(1).max(65_535).default(8501),
  autoStart: z.boolean().default(true),
  startTimeoutMs: z.number().step(1).min(1_000).max(600_000).default(30_000),
  stopTimeoutMs: z.number().step(1).min(1_000).max(60_000).default(5_000),
  python: z.string().default(''),
})

const DEFAULTS = {
  appDir: '',
  appFile: 'app21.py',
  port: 8501,
  autoStart: true,
  startTimeoutMs: 30_000,
  stopTimeoutMs: 5_000,
  python: '',
}

const ENSURE_PATH = '/kk-free-data/ensure'

/** Candidate folders for an unconfigured `appDir`, in priority order. */
function candidateAppDirs() {
  const home = homedir()
  const fromEnv = typeof process.env.KK_FREE_DATA_DIR === 'string'
    ? process.env.KK_FREE_DATA_DIR.trim()
    : ''
  return [
    ...(fromEnv === '' ? [] : [fromEnv]),
    path.join(home, 'KK Free Data'),
    path.join(home, 'Desktop', 'KK Free Data'),
    path.join(home, 'Documents', 'KK Free Data'),
    path.join(home, 'Desktop', 'KK Free Data 0.1f 实验版'),
    path.join(home, 'Desktop', 'KK_Free_Data_0.1f_实验版'),
    path.join(home, 'Desktop', 'KK_Free_Data_0.1f_实验版_Windows'),
  ]
}

/** Desktop, Downloads, and Documents are scanned one level deep as a fallback. */
function searchRoots() {
  const home = homedir()
  return [
    path.join(home, 'Desktop'),
    path.join(home, 'Downloads'),
    path.join(home, 'Documents'),
  ]
}

function looksLikeAppDir(dir, appFile) {
  return existsSync(path.join(dir, appFile))
    && (existsSync(path.join(dir, 'app21_fast_bundle.pkl'))
      || existsSync(path.join(dir, 'app21_docs.json')))
}

/** Prefer folders that already have a .venv and whose name mentions KK Free Data. */
function discoverAppDirs(appFile) {
  const found = []
  for (const root of searchRoots()) {
    let entries
    try {
      entries = readdirSync(root, { withFileTypes: true })
    } catch {
      continue
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue
      const dir = path.join(root, entry.name)
      if (looksLikeAppDir(dir, appFile)) found.push(dir)
    }
  }
  const score = (dir) => (existsSync(path.join(dir, '.venv')) ? 0 : 2)
    + (/KK[\s_-]*Free[\s_-]*Data/i.test(path.basename(dir)) ? 0 : 1)
  return found.sort((left, right) => score(left) - score(right) || left.localeCompare(right))
}

function searchLocations() {
  return [...candidateAppDirs(), ...searchRoots().map((root) => `${root}/*`)]
}

/** An expected startup failure with a stable code for the Client and a safe technical detail. */
class KkFreeDataError extends Error {
  constructor(code, message, detail = '') {
    super(message)
    this.name = 'KkFreeDataError'
    this.code = code
    this.detail = detail
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** True only for a live Streamlit health endpoint answering "ok". */
function checkHealth(port, timeoutMs = 1_500) {
  return new Promise((resolve) => {
    const request = http.get(
      { host: '127.0.0.1', port, path: '/_stcore/health', timeout: timeoutMs },
      (response) => {
        let body = ''
        response.setEncoding('utf8')
        response.on('data', (chunk) => {
          if (body.length < 256) body += chunk
        })
        response.on('end', () => {
          response.resume()
          resolve(response.statusCode === 200 && body.trim() === 'ok')
        })
      },
    )
    request.on('timeout', () => {
      request.destroy()
      resolve(false)
    })
    request.on('error', () => resolve(false))
  })
}

/** Whether anything is already listening on the loopback port. */
function isPortListening(port) {
  return new Promise((resolve) => {
    const socket = net.connect({ host: '127.0.0.1', port })
    const finish = (value) => {
      socket.removeAllListeners()
      socket.destroy()
      resolve(value)
    }
    socket.setTimeout(700)
    socket.once('connect', () => finish(true))
    socket.once('timeout', () => finish(false))
    socket.once('error', () => finish(false))
  })
}

function sendJson(res, status, body) {
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(body))
}

/** PIDs listening on a loopback port, or null when the platform cannot be inspected. */
async function listeningPids(port) {
  if (process.platform === 'win32') return null
  const lsof = existsSync('/usr/sbin/lsof') ? '/usr/sbin/lsof' : 'lsof'
  try {
    const { stdout } = await execFileAsync(
      lsof,
      ['-nP', `-iTCP:${port}`, '-sTCP:LISTEN', '-Fp'],
      { timeout: 1_500 },
    )
    return stdout
      .split('\n')
      .filter((line) => line.startsWith('p'))
      .map((line) => line.slice(1).trim())
      .filter((pid) => pid !== '')
  } catch {
    return null
  }
}

/** The full command line of one process, or '' when it cannot be read. */
async function processCommandOf(pid) {
  const ps = existsSync('/bin/ps') ? '/bin/ps' : 'ps'
  try {
    const { stdout } = await execFileAsync(ps, ['-p', pid, '-o', 'command='], { timeout: 1_500 })
    return stdout.trim()
  } catch {
    return ''
  }
}

/** The working directory of one process, or null when it cannot be read. */
async function processCwdOf(pid) {
  if (process.platform === 'win32') return null
  const lsof = existsSync('/usr/sbin/lsof') ? '/usr/sbin/lsof' : 'lsof'
  try {
    const { stdout } = await execFileAsync(
      lsof,
      ['-a', '-p', pid, '-d', 'cwd', '-Fn'],
      { timeout: 1_500 },
    )
    const line = stdout.split('\n').find((entry) => entry.startsWith('n'))
    return line === undefined ? null : line.slice(1)
  } catch {
    return null
  }
}

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {Record<string, unknown>} [rawConfig]
 */
export function apply(ctx, rawConfig = {}) {
  const given = rawConfig !== null && typeof rawConfig === 'object' ? rawConfig : {}
  const config = { ...DEFAULTS, ...given }
  const appFile = String(config.appFile)
  const configuredAppDir = config.appDir === undefined || config.appDir === null
    ? ''
    : String(config.appDir).trim()
  let appDir = configuredAppDir === '' ? '' : path.resolve(configuredAppDir)
  if (appDir === '') {
    for (const candidate of candidateAppDirs()) {
      const resolved = path.resolve(candidate)
      if (existsSync(path.join(resolved, appFile))) {
        appDir = resolved
        break
      }
    }
    if (appDir === '') {
      for (const candidate of discoverAppDirs(appFile)) {
        const resolved = path.resolve(candidate)
        if (existsSync(path.join(resolved, appFile))) {
          appDir = resolved
          break
        }
      }
    }
  }
  const parsedPort = Number(config.port)
  const port = Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort < 65_536
    ? parsedPort
    : DEFAULTS.port
  const startTimeoutMs = Number(config.startTimeoutMs) > 0
    ? Number(config.startTimeoutMs)
    : DEFAULTS.startTimeoutMs
  const stopTimeoutMs = Number(config.stopTimeoutMs) > 0
    ? Number(config.stopTimeoutMs)
    : DEFAULTS.stopTimeoutMs
  const url = `http://127.0.0.1:${port}/`

  /** The Streamlit process this plugin started; null when reusing an existing server. */
  let child = null
  /** Shared promise while a start attempt is in flight. */
  let starting = null
  let active = true
  let stopping = false
  let outputTail = ''

  function resolvePython() {
    if (typeof config.python === 'string' && config.python.trim() !== '') {
      const configured = config.python.trim()
      return path.isAbsolute(configured) ? configured : path.join(appDir, configured)
    }
    return process.platform === 'win32'
      ? path.join(appDir, '.venv', 'Scripts', 'python.exe')
      : path.join(appDir, '.venv', 'bin', 'python')
  }

  function appendOutput(chunk) {
    outputTail = (outputTail + chunk.toString()).slice(-4_000)
  }

  function diagnostics() {
    return outputTail.trim().slice(-1_500)
  }

  function spawnServer(python) {
    const appPath = path.join(appDir, appFile)
    const args = [
      '-m', 'streamlit', 'run', appPath,
      '--server.headless=true',
      '--server.port', String(port),
      '--server.address', '127.0.0.1',
      '--browser.gatherUsageStats=false',
    ]
    const env = { ...process.env, PYTHONUNBUFFERED: '1' }
    if (env.HOME === undefined || env.HOME === '') env.HOME = homedir()
    outputTail = ''
    const proc = spawn(python, args, {
      cwd: appDir,
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    child = proc
    proc.stdout?.on('data', appendOutput)
    proc.stderr?.on('data', appendOutput)
    proc.once('error', (error) => {
      appendOutput(`\n启动失败：${error.message}`)
      if (child === proc) child = null
    })
    proc.once('exit', (code, signal) => {
      if (child === proc) child = null
      if (active && !stopping && code !== 0 && signal === null) {
        appendOutput(`\n进程退出（code ${code}）。`)
      }
    })
    return proc
  }

  async function stopServer() {
    const proc = child
    child = null
    if (proc === null || proc.exitCode !== null) return
    stopping = true
    try {
      await new Promise((resolve) => {
        let settled = false
        const finish = () => {
          if (settled) return
          settled = true
          resolve()
        }
        proc.once('exit', finish)
        try {
          proc.kill('SIGTERM')
        } catch {
          finish()
          return
        }
        const timer = setTimeout(() => {
          try {
            proc.kill('SIGKILL')
          } catch {
            // The process already exited between the timeout and this call.
          }
          finish()
        }, stopTimeoutMs)
        timer.unref?.()
      })
    } finally {
      stopping = false
    }
  }

  /**
   * Confirm an already-running server is this project's app, not another
   * Streamlit app. Returns null when the process cannot be inspected; callers
   * fail closed instead of guessing.
   */
  async function isOurServer() {
    if (process.platform === 'win32') return null
    const pids = await listeningPids(port)
    if (pids === null || pids.length === 0) return null
    const appPath = path.join(appDir, appFile)
    for (const pid of pids) {
      const command = await processCommandOf(pid)
      if (command === '') continue
      if (command.includes(appPath)) return true
      if (command.includes(appFile)) {
        const cwd = await processCwdOf(pid)
        if (cwd !== null && path.resolve(cwd) === appDir) return true
      }
    }
    return false
  }

  async function checkExistingServer() {
    if (!(await checkHealth(port))) return false
    if (child === null) {
      const identified = await isOurServer()
      if (identified === null) {
        throw new KkFreeDataError(
          'identity-unverified',
          `无法确认端口 ${port} 上运行的是否为 KK Free Data。请关闭该端口上的服务后重试，或修改插件配置 port。`,
          `127.0.0.1:${port}`,
        )
      }
      if (identified === false) {
        throw new KkFreeDataError(
          'port-foreign',
          `端口 ${port} 上运行的不是 KK Free Data。请关闭它，或修改插件配置 port。`,
          `127.0.0.1:${port}`,
        )
      }
    }
    return true
  }

  /**
   * Resolve once the configured port answers as a healthy KK Free Data server,
   * starting the app when it is not already running.
   */
  async function ensureReady() {
    if (appDir === '') {
      throw new KkFreeDataError(
        'app-dir-unset',
        '未找到 KK Free Data 项目目录。请在插件配置中设置 appDir，或把 KK Free Data 放到 ~/KK Free Data（也可设置环境变量 KK_FREE_DATA_DIR；插件还会检查 Desktop/Downloads/Documents 下的文件夹）。',
        searchLocations().join('\n'),
      )
    }
    if (await checkExistingServer()) return { started: false }
    if (starting !== null) return starting
    starting = (async () => {
      if (!existsSync(appDir)) {
        throw new KkFreeDataError(
          'app-dir-missing',
          `找不到项目目录：${appDir}。请在插件配置中修改 appDir。`,
          appDir,
        )
      }
      const appPath = path.join(appDir, appFile)
      if (!existsSync(appPath)) {
        throw new KkFreeDataError(
          'app-file-missing',
          `找不到入口文件：${appPath}。请在插件配置中检查 appFile。`,
          appPath,
        )
      }
      const python = resolvePython()
      if (!existsSync(python)) {
        throw new KkFreeDataError(
          'python-missing',
          `找不到 Python 运行环境：${python}。请先创建 .venv 并安装依赖，或在插件配置中设置 python。`,
          python,
        )
      }
      if (child === null && await isPortListening(port)) {
        throw new KkFreeDataError(
          'port-in-use',
          `端口 ${port} 已被其他程序占用，无法启动 KK Free Data。请释放端口或修改插件配置 port。`,
          `127.0.0.1:${port}`,
        )
      }
      if (child === null) spawnServer(python)
      const deadline = Date.now() + startTimeoutMs
      while (Date.now() < deadline) {
        if (await checkHealth(port)) {
          outputTail = ''
          return { started: true }
        }
        if (child === null) {
          throw new KkFreeDataError(
            'start-failed',
            '本地服务启动失败，进程提前退出。',
            diagnostics(),
          )
        }
        await sleep(300)
      }
      await stopServer()
      throw new KkFreeDataError(
        'timeout',
        `本地服务在 ${Math.round(startTimeoutMs / 1_000)} 秒内没有就绪。`,
        diagnostics(),
      )
    })().finally(() => {
      starting = null
    })
    return starting
  }

  const runCommand = async () => {
    try {
      const { started } = await ensureReady()
      return {
        kind: 'success',
        text: started
          ? `KK Free Data 0.1f 实验版本地服务已启动：${url}`
          : `KK Free Data 0.1f 实验版本地服务已在运行：${url}`,
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      const detail = error instanceof KkFreeDataError ? error.detail : ''
      const suffix = detail === '' ? '' : `\n技术详情：${detail}`
      return { kind: 'error', text: `无法启动 KK Free Data：${message}${suffix}` }
    }
  }

  // Session-independent entry point for the Client launcher. Desktop forwards
  // same-origin `dsh-app://app/...` requests here with its private cookie; the
  // Web client reaches it with its ordinary same-origin cookies.
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    auth: 'required',
    path: ENSURE_PATH,
    handler: async (req, res, peer) => {
      if (peer?.principal.kind !== 'owner') {
        sendJson(res, 403, {
          ok: false,
          code: 'forbidden',
          message: 'owner access required',
          detail: '',
        })
        return
      }
      if (req.method !== 'POST') {
        res.setHeader('allow', 'POST')
        sendJson(res, 405, {
          ok: false,
          code: 'method-not-allowed',
          message: 'POST required',
          detail: '',
        })
        return
      }
      req.resume()
      try {
        const { started } = await ensureReady()
        sendJson(res, 200, { ok: true, url, started })
      } catch (error) {
        sendJson(res, 200, {
          ok: false,
          code: error instanceof KkFreeDataError ? error.code : 'unknown',
          message: error instanceof Error ? error.message : String(error),
          detail: error instanceof KkFreeDataError ? error.detail : '',
        })
      }
    },
  }), `kk-free-data: POST ${ENSURE_PATH}`)

  ctx.effect(() => {
    const disposeMain = ctx.commands.register({
      name: 'kk-free-data',
      description: '启动或复用 KK Free Data 0.1f 实验版本地服务',
      handler: runCommand,
    })
    let disposeAlias = () => {}
    try {
      disposeAlias = ctx.commands.register({
        name: 'kk',
        description: '启动或复用 KK Free Data 本地服务（kk-free-data 的简写）',
        handler: runCommand,
      })
    } catch (error) {
      // The short alias is optional; another plugin may already own `/kk`.
      console.warn('[kk-free-data] 未能注册 /kk 简写命令：'
        + (error instanceof Error ? error.message : String(error)))
    }
    const onProcessExit = () => {
      if (child !== null) {
        try {
          child.kill('SIGKILL')
        } catch {
          // Nothing left to clean up.
        }
      }
    }
    process.once('exit', onProcessExit)
    if (config.autoStart !== false) {
      ensureReady().catch((error) => {
        const detail = error instanceof Error ? error.message : String(error)
        console.warn(`[kk-free-data] 自动启动失败：${detail}`)
      })
    }
    return async () => {
      active = false
      process.removeListener('exit', onProcessExit)
      disposeAlias()
      disposeMain()
      await stopServer()
    }
  }, 'kk-free-data lifecycle')
}

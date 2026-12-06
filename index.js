/**
 * dsh-video-to-doc · Host half (publish edition)
 *
 * A self-contained local workbench:
 *   - owns a data directory (default ~/.dsh-video-to-doc)
 *   - creates a private Python venv and installs the bundled engine's deps
 *   - downloads the selected ASR model on first use
 *   - runs the bundled engine for Bilibili / Toutiao / Douyin / Xiaohongshu / local files
 *
 * Security notes:
 *   - routes accept only same-origin authenticated DSH page requests
 *   - commands are fixed argv arrays; no shell, no client-provided executable
 *   - the data directory comes from plugin Config, never from request bodies
 *   - file reads are restricted to the output directory
 */
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

export const name = 'dsh-video-to-doc'
export const inject = ['webServer']

const BASE = '/dsh-video-to-doc'
const ENGINE = fileURLToPath(new URL('./engine/', import.meta.url))
const MAX_BODY = 64 * 1024
const MAX_LINES = 800
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36'

const STAGE_RE = /^(?:→\s*)?(下载音频|转换音频|语音转写|生成文档)[：:]\s*(.*)$/
const PLATFORM_PREFIX = { bilibili: 'B站', douyin: '抖音', xiaohongshu: '小红书', toutiao: '头条', youtube: 'YouTube', web: '网页', local: '本地' }

let job = null
let jobSeq = 0
let pythonCache = { data: '', at: 0, base: null }
let statusCache = { data: '', at: 0, value: null }

function fail(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

function sendJson(res, status, body) {
  if (res.headersSent) return res.end()
  const text = JSON.stringify(body)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(text),
  })
  res.end(text)
}

function authorized(ctx, req) {
  const connection = ctx.get('connection')
  if (connection && typeof connection.requestRejection === 'function') {
    try {
      return !connection.requestRejection({ headers: req.headers })
    } catch {
      return false
    }
  }
  const origin = req.headers.origin
  if (!origin) return true
  try {
    return new URL(origin).host === req.headers.host
  } catch {
    return false
  }
}

function readJson(req, limit = MAX_BODY) {
  return new Promise((resolveBody, reject) => {
    if (req.method !== 'POST') return reject(fail(405, '只接受 POST'))
    if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) {
      return reject(fail(415, '请求必须是 application/json'))
    }
    let size = 0
    const chunks = []
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > limit) {
        req.destroy()
        reject(fail(413, '请求体过大'))
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      try {
        resolveBody(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'))
      } catch {
        reject(fail(400, 'JSON 解析失败'))
      }
    })
    req.on('error', reject)
  })
}

function isFile(path) {
  try {
    return statSync(path).isFile()
  } catch {
    return false
  }
}

function isDir(path) {
  try {
    return statSync(path).isDirectory()
  } catch {
    return false
  }
}

function runCapture(argv, cwd, env, timeoutMs = 18000) {
  return new Promise((resolve) => {
    let child
    try {
      child = spawn(argv[0], argv.slice(1), { cwd, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
    } catch {
      return resolve('')
    }
    let out = ''
    const timer = setTimeout(() => {
      try { child.kill() } catch { /* ignore */ }
      resolve(out)
    }, timeoutMs)
    child.stdout.on('data', (chunk) => { out += chunk.toString('utf8') })
    child.on('error', () => { clearTimeout(timer); resolve('') })
    child.on('close', () => { clearTimeout(timer); resolve(out) })
  })
}

function parseDouyinTitle(out) {
  const lines = String(out || '').split(/\r?\n/).reverse()
  for (const line of lines) {
    const start = line.indexOf('{')
    if (start < 0) continue
    try {
      const data = JSON.parse(line.slice(start))
      const raw = data.og || data.title || data.h1 || ''
      const text = cleanPlatformTitle(raw, 'douyin')
      if (text) return text
    } catch { /* not json */ }
  }
  return ''
}

function readMeta(file) {
  try {
    const head = readFileSync(file, 'utf8').slice(0, 4096)
    const get = (key) => {
      const match = new RegExp(`^${key}:\\s*"?(.*?)"?\\s*$`, 'm').exec(head)
      return match ? match[1].trim() : ''
    }
    return {
      title: get('title'),
      duration: get('duration'),
      sentences: Number(get('sentences')) || 0,
      engine: get('engine'),
    }
  } catch {
    return null
  }
}

function readJsonFile(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch {
    return null
  }
}

function listOutputs(data) {
  const dir = join(data, 'output')
  if (!isDir(dir)) return []
  return readdirSync(dir)
    .filter((name) => /\.md$/i.test(name))
    .map((name) => {
      const path = join(dir, name)
      const stat = statSync(path)
      return { name, size: stat.size, mtime: stat.mtimeMs, meta: readMeta(path) }
    })
    .sort((a, b) => b.mtime - a.mtime)
    .slice(0, 80)
}

function dataDirOf(config) {
  return resolve(config.dataDir || process.env.VTD_DATA_DIR || join(homedir(), '.dsh-video-to-doc'))
}

function venvPythonOf(data) {
  return process.platform === 'win32'
    ? join(data, 'venv', 'Scripts', 'python.exe')
    : join(data, 'venv', 'bin', 'python')
}

function ensureDirs(data) {
  for (const name of ['work', 'work/tmp', 'output', 'logs', 'models', 'cookies']) {
    mkdirSync(join(data, name), { recursive: true })
  }
}

function baseEnv(data) {
  const tmp = join(data, 'work', 'tmp')
  return {
    ...process.env,
    VTD_DATA_DIR: data,
    PYTHONUTF8: '1',
    PYTHONIOENCODING: 'utf-8',
    PYTHONUNBUFFERED: '1',
    PYTHONDONTWRITEBYTECODE: '1',
    TMP: tmp,
    TEMP: tmp,
    TMPDIR: tmp,
  }
}

/** Find a usable system Python (3.11+) without trusting the request body. */
function detectPython(data, config) {
  const now = Date.now()
  if (pythonCache.data === data && pythonCache.base && now - pythonCache.at < 60_000) return pythonCache.base

  const candidates = []
  if (config.pythonPath) candidates.push({ cmd: config.pythonPath, args: [] })
  candidates.push({ cmd: 'py', args: ['-3'] })
  candidates.push({ cmd: 'python', args: [] })
  candidates.push({ cmd: 'python3', args: [] })

  let found = null
  for (const candidate of candidates) {
    const result = spawnSync(
      candidate.cmd,
      [...candidate.args, '-c', 'import sys; print(sys.version_info[0], sys.version_info[1])'],
      { timeout: 15_000, windowsHide: true, env: baseEnv(data) },
    )
    if (result.status !== 0) continue
    const match = /^(\d+)\s+(\d+)/.exec(String(result.stdout || '').trim())
    if (!match) continue
    const major = Number(match[1])
    const minor = Number(match[2])
    if (major > 3 || (major === 3 && minor >= 11)) {
      found = candidate
      break
    }
  }
  pythonCache = { data, at: now, base: found }
  return found
}

function findSenseVoiceModel(data) {
  const root = join(data, 'models', 'sv')
  if (!isDir(root)) return ''
  if (existsSync(join(root, 'tokens.txt'))) return root
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const path = join(root, entry.name)
    if (entry.isDirectory() && existsSync(join(path, 'tokens.txt'))) return path
  }
  return ''
}

function computeStatus(data, config) {
  const now = Date.now()
  if (statusCache.data === data && now - statusCache.at < 15_000) return statusCache.value

  const python = detectPython(data, config)
  const venvPython = venvPythonOf(data)
  const venv = isFile(venvPython)
  const senseModel = findSenseVoiceModel(data)
  let deps = false
  let depsDetail = ''
  if (venv) {
    const imports = 'import faster_whisper, yt_dlp, playwright, imageio_ffmpeg, numpy' + (senseModel ? ', sherpa_onnx' : '')
    const result = spawnSync(
      venvPython,
      ['-c', `${imports}; print("ok")`],
      { timeout: 30_000, windowsHide: true, env: baseEnv(data) },
    )
    deps = result.status === 0
    if (!deps) depsDetail = String(result.stderr || '').trim().split('\n').slice(-1)[0].slice(0, 240)
  }
  const whisper = isFile(join(data, 'models', 'whisper-turbo', 'model.bin'))
  const sensevoice = Boolean(senseModel)
  const ready = Boolean(python && venv && deps && (whisper || sensevoice))
  const value = {
    dataDir: data,
    engineDir: ENGINE,
    platform: process.platform,
    python: python ? python.cmd : '',
    venv,
    deps,
    depsDetail,
    whisper,
    sensevoice,
    ready,
    checks: [
      { id: 'python', ok: Boolean(python) },
      { id: 'venv', ok: venv },
      { id: 'deps', ok: deps, detail: depsDetail },
      { id: 'whisper', ok: whisper },
      { id: 'sensevoice', ok: sensevoice },
      { id: 'douyinCookie', ok: isFile(join(data, 'cookies', 'douyin.json')) },
      { id: 'xhsCookie', ok: isFile(join(data, 'cookies', 'xhs.txt')) },
    ],
    outputs: listOutputs(data),
    running: Boolean(job && job.state === 'running'),
    jobKind: job ? job.kind : '',
  }
  statusCache = { data, at: now, value }
  return value
}

function snapshot() {
  if (!job) return { job: null }
  return {
    job: {
      id: job.id,
      kind: job.kind,
      state: job.state,
      stage: job.stage,
      source: job.source || '',
      title: job.title || '',
      platform: job.platform || '',
      startedAt: job.startedAt,
      endedAt: job.endedAt,
      error: job.error || '',
      warning: job.warning || '',
      output: job.output || '',
      outputName: job.outputName || '',
      meta: job.meta || null,
      lines: job.lines.slice(-MAX_LINES),
    },
  }
}

function appendLine(line) {
  if (!job || line === undefined || line === null) return
  const text = String(line).replace(/\r$/, '')
  if (!text) return
  job.lines.push(text)
  if (job.lines.length > MAX_LINES) job.lines.splice(0, job.lines.length - MAX_LINES)
  const stage = STAGE_RE.exec(text)
  if (stage) job.stage = stage[1]
  const done = /^DONE -> (.+)$/.exec(text.trim())
  if (done) job.output = done[1].trim()
}

function runProcess(data, argv, options = {}) {
  return new Promise((resolveRun, reject) => {
    if (!job || job.state === 'cancelled') return reject(fail(499, '已取消'))
    let child
    try {
      child = spawn(argv[0], argv.slice(1), {
        cwd: data,
        env: baseEnv(data),
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe'],
      })
    } catch (error) {
      return reject(fail(500, `无法启动进程：${error.message}`))
    }
    job.child = child
    let buffer = ''
    const onData = (chunk) => {
      buffer += chunk.toString('utf8')
      const parts = buffer.split(/\r?\n/)
      buffer = parts.pop()
      for (const part of parts) appendLine(part)
    }
    child.stdout.on('data', onData)
    child.stderr.on('data', onData)
    child.on('error', (error) => {
      job.child = null
      reject(fail(500, `无法启动进程：${error.message}`))
    })
    child.on('close', (code) => {
      if (buffer) appendLine(buffer)
      job.child = null
      if (job.state === 'cancelled') return reject(fail(499, '已取消'))
      if (code === 0) return resolveRun()
      reject(fail(500, options.stage ? `${options.stage}失败（退出码 ${code}）` : `命令退出码 ${code}`))
    })
  })
}

function childKill(child) {
  if (!child || child.killed) return
  if (process.platform === 'win32') {
    spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' })
  } else {
    child.kill('SIGTERM')
  }
}

function newJob(kind, fields = {}) {
  job = {
    id: `vtd-${Date.now()}-${++jobSeq}`,
    kind,
    state: 'running',
    stage: '准备',
    startedAt: Date.now(),
    endedAt: null,
    error: '',
    warning: '',
    output: '',
    outputName: '',
    meta: null,
    lines: [],
    child: null,
    ...fields,
  }
  return job
}

function extractUrl(text) {
  const match = /(https?:\/\/[^\s"'<>]+)/i.exec(String(text || ''))
  if (!match) return ''
  return match[1].replace(/[)\]】》，。！？、；;'"”’]+$/, '')
}

function detectPlatform(source) {
  const text = String(source || '').trim()
  if (!/^https?:\/\//i.test(text)) return 'local'
  let host = ''
  try {
    host = new URL(text).hostname.toLowerCase()
  } catch {
    return 'web'
  }
  const on = (domain) => host === domain || host.endsWith(`.${domain}`)
  if (on('bilibili.com') || on('b23.tv')) return 'bilibili'
  if (on('douyin.com') || on('v.douyin.com')) return 'douyin'
  if (on('xiaohongshu.com') || on('xhslink.com')) return 'xiaohongshu'
  if (on('toutiao.com') || on('ixigua.com')) return 'toutiao'
  if (on('youtube.com') || host === 'youtu.be') return 'youtube'
  return 'web'
}

const TITLE_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'

function decodeEntities(text) {
  return String(text || '')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      try { return String.fromCodePoint(parseInt(hex, 16)) } catch { return '' }
    })
    .replace(/&#(\d+);/g, (_, num) => {
      try { return String.fromCodePoint(Number(num)) } catch { return '' }
    })
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
}

function htmlTitle(html) {
  const meta = /<meta[^>]+(?:property|name)=["'](?:og:title|twitter:title)["'][^>]+content=["']([^"']+)["']/i.exec(html)
    || /<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:title|twitter:title)["']/i.exec(html)
  const title = meta ? meta[1] : ((/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html) || [])[1] || '')
  return decodeEntities(title)
}

function cleanPlatformTitle(value, platform) {
  let text = decodeEntities(value)
  text = text.replace(/\s*[-_|]\s*(小红书|抖音|今日头条|西瓜视频|哔哩哔哩|bilibili|B站)\s*$/i, '')
  if (/记录美好生活|^抖音$|^小红书$|^今日头条$|^哔哩哔哩$|^bilibili$/i.test(text)) return ''
  if (!text || text.length > 200) return ''
  return text
}

function netscapeCookie(file, domainPart) {
  try {
    if (!file || !isFile(file)) return ''
    const pairs = []
    for (let line of readFileSync(file, 'utf8').split(/\r?\n/)) {
      if (line.startsWith('#HttpOnly_')) line = line.slice('#HttpOnly_'.length)
      else if (!line || line.startsWith('#')) continue
      const parts = line.split('\t')
      if (parts.length < 7 || !parts[0].includes(domainPart)) continue
      pairs.push(`${parts[5]}=${parts[6]}`)
    }
    return pairs.join('; ')
  } catch {
    return ''
  }
}

async function fetchTitlePage(url, headers = {}) {
  const response = await fetch(url, {
    redirect: 'follow',
    headers: { 'User-Agent': TITLE_UA, ...headers },
    signal: AbortSignal.timeout(6000),
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return { text: await response.text(), url: response.url }
}

/** 尽力从链接读出标题；失败返回空串，绝不阻塞主流程。 */
async function resolveTitle(source, cookieFile = '') {
  const url = String(source || '').trim()
  const platform = detectPlatform(url)
  if (platform === 'bilibili') {
    let bv = (/BV[0-9A-Za-z]{10}/.exec(url) || [])[0]
    if (!bv) {
      const page = await fetch(url, {
        redirect: 'follow',
        headers: { 'User-Agent': TITLE_UA },
        signal: AbortSignal.timeout(6000),
      })
      bv = (/BV[0-9A-Za-z]{10}/.exec(page.url) || [])[0]
      if (page.body) { try { await page.body.cancel() } catch { /* ignore */ } }
    }
    if (!bv) return ''
    const response = await fetch(`https://api.bilibili.com/x/web-interface/view?bvid=${bv}`, {
      headers: { 'User-Agent': TITLE_UA, Referer: 'https://www.bilibili.com/' },
      signal: AbortSignal.timeout(6000),
    })
    if (!response.ok) return ''
    const data = await response.json().catch(() => null)
    return cleanPlatformTitle((data && data.data && data.data.title) || '', platform)
  }
  if (platform === 'youtube') {
    const response = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`, {
      signal: AbortSignal.timeout(6000),
    })
    if (!response.ok) return ''
    const data = await response.json().catch(() => null)
    return cleanPlatformTitle((data && data.title) || '', platform)
  }
  if (platform === 'xiaohongshu') {
    const cookie = netscapeCookie(cookieFile, 'xiaohongshu.com')
    const page = await fetchTitlePage(url, cookie
      ? { Cookie: cookie, Referer: 'https://www.xiaohongshu.com/' }
      : { Referer: 'https://www.xiaohongshu.com/' })
    return cleanPlatformTitle(htmlTitle(page.text), platform)
  }
  if (platform === 'douyin') {
    const page = await fetchTitlePage(url, { Referer: 'https://www.douyin.com/' })
    return cleanPlatformTitle(htmlTitle(page.text), platform)
  }
  if (platform === 'toutiao') {
    const page = await fetchTitlePage(url, { Referer: 'https://www.toutiao.com/' })
    return cleanPlatformTitle(htmlTitle(page.text), platform)
  }
  return ''
}

function withPrefix(title, platform) {
  const text = String(title || '').trim()
  if (!text) return ''
  if (platform === 'local') {
    if (/^(本地|Local)-/.test(text)) return text
    return `本地-${text}`
  }
  const prefix = PLATFORM_PREFIX[platform] || ''
  if (!prefix || text.startsWith(`${prefix}-`)) return text
  return `${prefix}-${text}`
}

async function finalUrl(url, timeout = 15_000) {
  const response = await fetch(url, {
    redirect: 'follow',
    headers: { 'user-agent': UA, 'accept-language': 'zh-CN,zh;q=0.9' },
    signal: AbortSignal.timeout(timeout),
  })
  const text = await response.text().catch(() => '')
  return { url: response.url, text }
}

async function resolveDouyinId(source) {
  const direct = /\/video\/(\d+)/.exec(source)
  if (direct) return direct[1]
  const { url, text } = await finalUrl(source)
  const fromUrl = /\/video\/(\d+)/.exec(url)
  if (fromUrl) return fromUrl[1]
  const fromHtml = /"aweme_id"\s*:\s*"(\d+)"/.exec(text) || /\/video\/(\d+)/.exec(text)
  if (fromHtml) return fromHtml[1]
  throw fail(400, '没能从抖音链接里解析出视频 ID，请换完整链接再试')
}

async function resolveBilibili(source) {
  if (/BV[0-9A-Za-z]{10}/.test(source)) return source
  if (/b23\.tv/i.test(source)) {
    const { url } = await finalUrl(source)
    if (/BV[0-9A-Za-z]{10}/.test(url)) return url
  }
  return source
}

async function runSetup(data, config, model) {
  try {
    ensureDirs(data)
    const python = detectPython(data, config)
    if (!python) {
      throw fail(400, '没有找到 Python 3.11+。请先安装 Python（python.org），或在本插件配置里填写 pythonPath。')
    }
    const venvPython = venvPythonOf(data)
    if (!isFile(venvPython)) {
      job.stage = '虚拟环境'
      appendLine('→ 虚拟环境：创建独立 Python 环境（不动系统 Python）')
      await runProcess(data, [python.cmd, ...python.args, '-m', 'venv', join(data, 'venv')])
    } else {
      appendLine('→ 虚拟环境：已存在，跳过')
    }

    job.stage = '依赖'
    appendLine('→ 依赖：安装 faster-whisper、yt-dlp、playwright、imageio-ffmpeg、sherpa-onnx')
    const pip = [venvPython, '-m', 'pip', 'install', '--disable-pip-version-check', '--no-input', '--progress-bar', 'off', '-r', join(ENGINE, model === 'whisper' ? 'requirements.txt' : 'requirements-sensevoice.txt')]
    if (config.pipIndex) pip.push('-i', config.pipIndex)
    await runProcess(data, pip)

    job.stage = '模型'
    const kinds = model === 'both' ? ['whisper', 'sensevoice'] : [model]
    for (const kind of kinds) {
      appendLine(`→ 模型：下载 ${kind === 'whisper' ? 'Whisper（约 1.5GB）' : 'SenseVoice（约 230MB）'}`)
      const dest = kind === 'whisper' ? join(data, 'models', 'whisper-turbo') : join(data, 'models', 'sv')
      await runProcess(data, [
        venvPython, join(ENGINE, 'fetch_model.py'),
        '--kind', kind,
        '--dest', dest,
        '--endpoint', config.hfEndpoint || 'https://hf-mirror.com',
      ])
    }

    job.stage = '校验'
    const verify = model === 'whisper'
      ? 'import faster_whisper, yt_dlp, playwright, imageio_ffmpeg, numpy; print("engine ok")'
      : 'import faster_whisper, yt_dlp, playwright, imageio_ffmpeg, numpy, sherpa_onnx; print("engine ok")'
    await runProcess(data, [venvPython, '-c', verify])
    job.state = 'done'
    job.stage = '完成'
    job.endedAt = Date.now()
    statusCache = { data: '', at: 0, value: null }
    pythonCache = { data: '', at: 0, base: null }
  } catch (error) {
    if (job.state === 'cancelled') {
      job.endedAt = Date.now()
      return
    }
    job.state = 'failed'
    job.error = error.message
    job.endedAt = Date.now()
    appendLine(`✗ 失败：${job.error}`)
  }
}

function startSetup(data, config, body) {
  if (process.platform !== 'win32') throw fail(400, '首版只支持 Windows 10/11')
  if (job && job.state === 'running') throw fail(409, '已有任务在运行，请等它结束或先取消')
  const model = ['whisper', 'sensevoice', 'both'].includes(body.model) ? body.model : 'whisper'
  newJob('setup', { stage: '准备', model })
  appendLine(`→ 准备：数据目录 ${data}`)
  appendLine(`→ 准备：模型 ${model}`)
  void runSetup(data, config, model)
  return snapshot()
}

function cleanupDownloadedMedia(data, platform, media) {
  try {
    if (platform === 'local') {
      const source = resolve(String(media))
      const wav = source.replace(/\.[^.]+$/, '') + '.wav'
      if (wav !== source && isFile(wav) && statSync(wav).mtimeMs >= job.startedAt - 2_000) {
        rmSync(wav, { force: true })
      }
      return
    }
    if (platform === 'toutiao') {
      rmSync(join(data, 'work', 'dl'), { recursive: true, force: true })
      return
    }
    if (!media || !isFile(media)) return
    const work = resolve(join(data, 'work'))
    const file = resolve(media)
    if (!file.startsWith(work + sep)) return
    const dir = dirname(file)
    if (dir.startsWith(work + sep)) rmSync(dir, { recursive: true, force: true })
    else rmSync(file, { force: true })
  } catch { /* best-effort cleanup */ }
}

async function runPipeline(data, config, fields) {  try {
    ensureDirs(data)
    const venvPython = venvPythonOf(data)
    let media = fields.source
    let title = fields.title
    let sourceUrl = /^https?:\/\//i.test(fields.source) ? fields.source : ''
    const platform = fields.platform

    if (platform === 'bilibili') {
      media = await resolveBilibili(fields.source)
      sourceUrl = /^https?:\/\//i.test(media) ? media : sourceUrl
      if (!title) {
        const bv = (/BV[0-9A-Za-z]{10}/.exec(media) || [])[0]
        if (bv) title = withPrefix(`${bv}${fields.page > 1 ? `-p${String(fields.page).padStart(2, '0')}` : ''}`, 'bilibili')
      }
    } else if (platform === 'douyin') {
      job.stage = '取视频'
      const id = await resolveDouyinId(fields.source)
      const outdir = join(data, 'work', 'dy', id)
      appendLine(`→ 取视频：用本机 Edge 抓取抖音 ${id} 的音视频流`)
      await runProcess(data, [
        venvPython, join(ENGINE, 'douyin_browser.py'),
        id, join(data, 'cookies', 'douyin.json'), outdir,
      ], { stage: '取视频' })
      media = join(outdir, 'douyin.mp4')
      if (!isFile(media)) throw fail(500, '抖音视频没有落盘，请查看上方日志')
      if (!title) {
        const meta = readJsonFile(join(outdir, 'meta.json'))
        const rawMeta = meta && (meta.og || meta.title || meta.h1)
        const metaTitle = rawMeta ? cleanPlatformTitle(rawMeta, 'douyin') : ''
        title = withPrefix(metaTitle || id, 'douyin')
      }
    } else if (platform === 'xiaohongshu') {
      job.stage = '取视频'
      const stamp = Buffer.from(fields.source).toString('base64url').slice(-24)
      const outdir = join(data, 'work', 'xhs', stamp)
      appendLine('→ 取视频：用 cookie 解析小红书笔记里的视频地址')
      await runProcess(data, [
        venvPython, join(ENGINE, 'xhs_fetch.py'),
        fields.source, outdir, '--cookies-file', join(data, 'cookies', 'xhs.txt'),
      ], { stage: '取视频' })
      media = join(outdir, 'xhs.mp4')
      if (!isFile(media)) throw fail(500, '小红书视频没有落盘，请查看上方日志')
      const meta = readJsonFile(join(outdir, 'meta.json'))
      if (!title && meta && meta.title) title = withPrefix(meta.title, 'xiaohongshu')
      if (!title) {
        const noteId = (/\/item\/([0-9a-zA-Z]+)/.exec(fields.source) || [])[1] || ''
        title = withPrefix(noteId ? noteId.slice(-8) : 'video', 'xiaohongshu')
      }
    } else if (platform === 'toutiao' && !title) {
      const id = (/\/video\/(\d+)/.exec(fields.source) || [])[1] || ''
      if (id) title = withPrefix(id, 'toutiao')
    }

    if (platform === 'local' && !title) {
      title = withPrefix(basename(media).replace(/\.[^.]+$/, ''), 'local')
    }

    job.stage = '转写'
    const argv = [venvPython, join(ENGINE, 'video2doc.py'), media, '--format', 'md', '--engine', fields.engine]
    if (title) argv.push('--title', title)
    if (fields.lang) argv.push('--lang', fields.lang)
    if (platform === 'bilibili' && fields.page > 1) argv.push('--page', String(fields.page))
    if (sourceUrl) argv.push('--url', sourceUrl)
    argv.push('--platform', platform)
    appendLine(`→ 准备：${platform} · 引擎 ${fields.engine}${title ? ` · ${title}` : ''}`)
    await runProcess(data, argv)

    if (!job.output) {
      const outputs = listOutputs(data).filter((item) => item.mtime >= job.startedAt - 2_000)
      if (outputs.length) job.output = join(data, 'output', outputs[0].name)
    }
    if (job.output && isFile(job.output)) {
      job.outputName = basename(job.output)
      job.meta = readMeta(job.output)
      if (job.meta && job.meta.sentences === 0) job.warning = 'no-speech'
      cleanupDownloadedMedia(data, platform, media)
    }
    job.state = 'done'
    job.stage = '完成'
    job.endedAt = Date.now()
    statusCache = { data: '', at: 0, value: null }
  } catch (error) {
    if (job.state === 'cancelled') {
      job.endedAt = Date.now()
      return
    }
    job.state = 'failed'
    job.error = error.status === 400 ? error.message : `${error.message}（完整日志在 ${join(data, 'logs')}）`
    job.endedAt = Date.now()
    appendLine(`✗ 失败：${job.error}`)
  }
}

function startRun(data, config, body) {
  if (process.platform !== 'win32') throw fail(400, '首版只支持 Windows 10/11')
  if (job && job.state === 'running') throw fail(409, '已有任务在运行，请等它结束或先取消')
  const status = computeStatus(data, config)
  if (!status.ready) throw fail(400, '引擎还没准备好：请先在面板里完成一次「准备引擎」')
  const rawSource = String(body.source || '').trim()
  const source = extractUrl(rawSource) || rawSource
  if (!source) throw fail(400, '请先填写视频链接或本地文件路径')
  const platform = detectPlatform(source)
  if (!['bilibili', 'douyin', 'xiaohongshu', 'toutiao', 'local'].includes(platform)) {
    throw fail(400, '公开版只支持 B站、抖音、小红书、今日头条和本地文件；其他链接请先下载为本地文件')
  }
  if (platform === 'local') {
    if (!/^[A-Za-z]:[\\/]/.test(source) && !source.startsWith('/') && !source.startsWith('\\\\')) {
      throw fail(400, '本地文件请填写完整路径')
    }
    if (!isFile(source)) throw fail(400, `文件不存在：${source}`)
  } else if (!/^https?:\/\//i.test(source)) {
    throw fail(400, '没有找到链接：请粘贴视频链接或整段分享文案')
  }
  if (platform === 'douyin' && !isFile(join(data, 'cookies', 'douyin.json'))) {
    throw fail(400, '抖音需要 cookies/douyin.json：请用浏览器扩展导出一次（见使用说明）')
  }
  if (platform === 'xiaohongshu' && !isFile(join(data, 'cookies', 'xhs.txt'))) {
    throw fail(400, '小红书需要 cookies/xhs.txt：请先导出 cookie 并转成 Netscape 格式')
  }

  const engine = ['auto', 'whisper', 'sensevoice'].includes(body.engine) ? body.engine : 'auto'
  const lang = body.lang === 'zh' || body.lang === 'en' ? body.lang : ''
  const page = Math.max(1, Math.min(200, Number(body.page) || 1))
  const title = withPrefix(String(body.title || '').trim().slice(0, 120), platform)

  newJob('run', { stage: '准备', source, title, platform })
  appendLine(`→ 准备：数据目录 ${data}`)
  void runPipeline(data, config, { source, platform, title, engine, lang, page })
  return snapshot()
}

export function apply(ctx, config = {}) {
  const data = dataDirOf(config)

  ctx.effect(() =>
    ctx.webServer.register({
      kind: 'prefix',
      path: BASE,
      handler: async (req, res) => {
        try {
          if (!authorized(ctx, req)) return sendJson(res, 403, { error: '未授权的请求' })
          const url = new URL(req.url || '/', 'http://local')
          const path = url.pathname.slice(BASE.length) || '/'
          const method = req.method || 'GET'

          if (path === '/api/status' && method === 'GET') {
            return sendJson(res, 200, computeStatus(data, config))
          }

          if (path === '/api/job' && method === 'GET') {
            return sendJson(res, 200, snapshot())
          }

          if (path === '/api/setup' && method === 'POST') {
            const body = await readJson(req)
            return sendJson(res, 200, startSetup(data, config, body))
          }

          if (path === '/api/title' && method === 'GET') {
            const source = String(url.searchParams.get('source') || '').slice(0, 2048)
            if (!/^https?:\/\//i.test(source)) return sendJson(res, 200, { title: '' })
            let title = await resolveTitle(source, join(data, 'cookies', 'xhs.txt')).catch(() => '')
            if (!title && detectPlatform(source) === 'douyin') {
              const python = venvPythonOf(data)
              if (isFile(python)) {
                const out = await runCapture([
                  python,
                  join(ENGINE, 'douyin_browser.py'),
                  source,
                  join(data, 'cookies', 'douyin.json'),
                  join(data, 'work', 'tmp', `title-${Date.now()}`),
                  '--title-only',
                ], data, baseEnv(data), 18000)
                title = parseDouyinTitle(out)
              }
            }
            return sendJson(res, 200, { title })
          }

          if (path === '/api/run' && method === 'POST') {
            const body = await readJson(req)
            return sendJson(res, 200, startRun(data, config, body))
          }

          if (path === '/api/cancel' && method === 'POST') {
            if (!job || job.state !== 'running') return sendJson(res, 200, { ok: false, reason: '没有正在运行的任务' })
            job.state = 'cancelled'
            appendLine('→ 已取消：正在结束本机进程')
            childKill(job.child)
            return sendJson(res, 200, { ok: true })
          }

          if (path === '/api/file' && method === 'GET') {
            const name = String(url.searchParams.get('name') || '')
            if (!/^[^\\/:*?"<>|]+\.md$/i.test(name)) return sendJson(res, 400, { error: '文件名不合法' })
            const file = join(data, 'output', name)
            if (!isFile(file)) return sendJson(res, 404, { error: '文件不存在' })
            const text = readFileSync(file, 'utf8').slice(0, 512 * 1024)
            return sendJson(res, 200, { name, text, meta: readMeta(file) })
          }

          if (path === '/api/open-folder' && method === 'POST') {
            if (process.platform !== 'win32') {
              return sendJson(res, 400, { error: '首版只支持 Windows' })
            }
            const body = await readJson(req)
            const which = ['output', 'data', 'cookies', 'logs'].includes(body.which) ? body.which : 'output'
            let dir = join(data, which)
            if (which === 'data') dir = data
            if (!isDir(dir)) return sendJson(res, 404, { error: '目录不存在' })
            spawn('explorer.exe', [dir], { detached: true, stdio: 'ignore', windowsHide: false }).unref()
            return sendJson(res, 200, { ok: true, dir })
          }

          return sendJson(res, 404, { error: '接口不存在' })
        } catch (error) {
          return sendJson(res, error.status || 500, { error: error.message || String(error) })
        }
      },
    }),
  )
}

export { extractUrl, detectPlatform, withPrefix, dataDirOf }

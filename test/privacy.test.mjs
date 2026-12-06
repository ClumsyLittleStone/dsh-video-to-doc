import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))

const IGNORED_DIRS = new Set(['node_modules', '.git', 'test', '__pycache__'])
const TEXT_EXTENSIONS = ['.js', '.mjs', '.json', '.md', '.py', '.yml', '.yaml', '.txt']

const FORBIDDEN = [
  { name: 'Windows user path', pattern: /[A-Za-z]:\\Users\\[^\\\s]+/i },
  { name: 'Windows default machine name', pattern: /(?:DESKTOP|LAPTOP)-[A-Z0-9]{7}/i },
  { name: 'private key block', pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'npm access token', pattern: /npm_[A-Za-z0-9]{30,}/ },
  { name: 'GitHub token', pattern: /gh[pousr]_[A-Za-z0-9]{30,}/ },
  { name: 'personal mailbox', pattern: /[A-Za-z0-9._%+-]+@(?:foxmail|qq|gmail|outlook|hotmail)\.com/i },
]

function walk(dir) {
  const out = []
  for (const entry of readdirSync(dir)) {
    if (IGNORED_DIRS.has(entry)) continue
    const path = join(dir, entry)
    const stat = statSync(path)
    if (stat.isDirectory()) out.push(...walk(path))
    else if (TEXT_EXTENSIONS.includes(path.slice(path.lastIndexOf('.')))) out.push(path)
  }
  return out
}

test('package contains no personal paths or machine identifiers', () => {
  const hits = []
  for (const file of walk(root)) {
    const text = readFileSync(file, 'utf8')
    for (const rule of FORBIDDEN) {
      if (rule.pattern.test(text)) hits.push(`${file.replace(root, '.')}: ${rule.name}`)
    }
  }
  assert.deepEqual(hits, [])
})

test('engine ships only the pipeline scripts', () => {
  const engine = join(root, 'engine')
  const files = readdirSync(engine).sort()
  assert.ok(files.includes('video2doc.py'))
  assert.ok(files.includes('fetch_model.py'))
  assert.ok(files.every((name) => !name.endsWith('.docx')))
})

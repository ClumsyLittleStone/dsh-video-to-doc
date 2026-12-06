import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const pkg = JSON.parse(readFileSync(root + '\\package.json', 'utf8'))

test('package metadata is publishable', () => {
  assert.equal(pkg.name, 'dsh-video-to-doc')
  assert.match(pkg.version, /^\d+\.\d+\.\d+$/)
  assert.equal(pkg.license, 'MIT')
  assert.ok(pkg.description.length > 20)
  assert.deepEqual(pkg.os, ['win32'])
})

test('the npm tarball includes the engine and client', () => {
  for (const entry of ['index.js', 'client.js', 'engine', 'cordis.patch.yml', 'locale/*.json', 'docs', 'icon.svg']) {
    assert.ok(pkg.files.includes(entry), `files is missing ${entry}`)
  }
  assert.equal(pkg.exports['./client'], './client.js')
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(pkg.dsh.client.platform, 'web')
})

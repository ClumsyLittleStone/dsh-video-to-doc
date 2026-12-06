import test from 'node:test'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { extractUrl, detectPlatform, withPrefix, dataDirOf } from '../index.js'

test('extractUrl takes the first link out of share text', () => {
  const text = '25 【替大家试过了，写作真的可以赚钱 - 四火读书 | 小红书】 😆 abc 😆 https://www.xiaohongshu.com/discovery/item/6ae1e6b6000000003501d1bb?source=webshare&xsec_source=pc_share'
  assert.equal(
    extractUrl(text),
    'https://www.xiaohongshu.com/discovery/item/6ae1e6b6000000003501d1bb?source=webshare&xsec_source=pc_share',
  )
  assert.equal(extractUrl(''), '')
  assert.equal(extractUrl('no link here'), '')
})

test('detectPlatform uses the URL host, not a substring', () => {
  assert.equal(detectPlatform('https://www.bilibili.com/video/BV1Nisz6EEuH'), 'bilibili')
  assert.equal(detectPlatform('https://b23.tv/abc'), 'bilibili')
  assert.equal(detectPlatform('https://v.douyin.com/zQYJVwsR3no/'), 'douyin')
  assert.equal(detectPlatform('https://www.xiaohongshu.com/discovery/item/abc'), 'xiaohongshu')
  assert.equal(detectPlatform('https://www.toutiao.com/video/123/'), 'toutiao')
  assert.equal(detectPlatform('https://evil.example/?next=xiaohongshu.com'), 'web')
  assert.equal(detectPlatform('C:\\videos\\recording.mp4'), 'local')
})

test('withPrefix keeps exactly one platform prefix', () => {
  assert.equal(withPrefix('被窝里玩手机教程', 'bilibili'), 'B站-被窝里玩手机教程')
  assert.equal(withPrefix('B站-被窝里玩手机教程', 'bilibili'), 'B站-被窝里玩手机教程')
  assert.equal(withPrefix('写作', 'xiaohongshu'), '小红书-写作')
  assert.equal(withPrefix('', 'douyin'), '')
  assert.equal(withPrefix('本地文件', 'local'), '本地-本地文件')
  assert.equal(withPrefix('本地-本地文件', 'local'), '本地-本地文件')
  assert.equal(withPrefix('Local-recording', 'local'), 'Local-recording')
})

test('dataDirOf respects an explicit config path', () => {
  assert.equal(dataDirOf({ dataDir: 'C:\\tmp\\vtd-test' }), resolve('C:\\tmp\\vtd-test'))
})

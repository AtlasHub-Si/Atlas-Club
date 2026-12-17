import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const sceneDir = new URL('../public/atlas/living-scene/', import.meta.url)
const readScene = (name: string) => readFileSync(new URL(name, sceneDir), 'utf8')

describe('Atlas Living Campus asset integrity', () => {
  test('the upstream motor is the exact verified ISC artifact', () => {
    const manifest = JSON.parse(readScene('vendor-provenance.json'))
    const vendor = readFileSync(new URL('tubes1.min.js', sceneDir))
    expect(manifest.version).toBe('0.0.30')
    expect(manifest.license).toBe('ISC')
    expect(vendor.length).toBe(804903)
    expect(createHash('sha256').update(vendor).digest('hex')).toBe('ff5885f4ef6b05855407f008f96c58d121cef683bba23051cf7bc153299ca241')
    expect(manifest.sha256).toBe('ff5885f4ef6b05855407f008f96c58d121cef683bba23051cf7bc153299ca241')
  })
  test('original vendor notices and interactive fallback are shipped', () => {
    const notices = readScene('THIRD-PARTY-NOTICES.txt')
    const html = readScene('index.html')
    expect(notices).toContain('ISC license')
    expect(notices).toContain('Three.js')
    expect(html).toContain('id="fallbackTubes"')
    expect(html).toContain('id="motion"')
    expect(html).toContain('prefers-reduced-motion')
  })
})

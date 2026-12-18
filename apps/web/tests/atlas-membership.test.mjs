import { describe, expect, test } from 'bun:test'
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { atlasJoinIsInviteOnly, atlasSocialLinks, isAtlasBrandEnabled } from '../components/AtlasLiving/membershipConfig'

describe('AtlasClub member invitations', () => {
  test('only configured valid HTTPS channels are included and duplicates are omitted', () => {
    expect(atlasSocialLinks({
      facebook: 'javascript:alert(1)',
      instagram: 'https://instagram.com/example',
      twitter: 'https://user:password@x.com/example',
      youtube: '',
    }, { Discord: 'https://discord.com/invite/example', duplicate: 'https://instagram.com/example' })).toEqual([
      { label: 'Instagram', url: 'https://instagram.com/example' },
      { label: 'Discord', url: 'https://discord.com/invite/example' },
    ])
    expect(atlasSocialLinks(null, undefined)).toEqual([])
  })
  test('uses the existing config versions and preserves invite-only operation', () => {
    expect(atlasJoinIsInviteOnly({ config_version: '2.0', admin_toggles: { members: { signup_mode: 'inviteOnly' } } })).toBe(true)
    expect(atlasJoinIsInviteOnly({ features: { members: { signup_mode: 'inviteOnly' } } })).toBe(true)
    expect(atlasJoinIsInviteOnly({ features: { members: { signup_mode: 'open' } } })).toBe(false)
    expect(atlasJoinIsInviteOnly(null)).toBe(false)
  })
})

test('named Atlas tenant remains explicitly enabled', () => {
  expect(isAtlasBrandEnabled('atlas-club', 'true')).toBe(true)
  expect(isAtlasBrandEnabled('other-org', 'true')).toBe(false)
  expect(isAtlasBrandEnabled('atlas-club', 'false')).toBe(false)
  expect(isAtlasBrandEnabled('atlas-club', '')).toBe(false)
})

test('legacy default branding requires explicit single-tenant opt-in and exact runtime org', () => {
  const legacy = {
    allowSingleTenantDefault: 'true',
    tenancy: 'single',
    defaultOrg: 'default',
  }
  expect(isAtlasBrandEnabled('default', 'true', legacy)).toBe(true)
  expect(isAtlasBrandEnabled('default', 'false', legacy)).toBe(false)
  expect(isAtlasBrandEnabled('default', '', legacy)).toBe(false)
  expect(isAtlasBrandEnabled('default', 'true')).toBe(false)
  expect(isAtlasBrandEnabled('default', 'true', { ...legacy, allowSingleTenantDefault: 'false' })).toBe(false)
  expect(isAtlasBrandEnabled('default', 'true', { ...legacy, allowSingleTenantDefault: undefined })).toBe(false)
  expect(isAtlasBrandEnabled('default', 'true', { ...legacy, tenancy: 'multi' })).toBe(false)
  expect(isAtlasBrandEnabled('default', 'true', { ...legacy, tenancy: undefined })).toBe(false)
  expect(isAtlasBrandEnabled('default', 'true', { ...legacy, defaultOrg: 'another-org' })).toBe(false)
  expect(isAtlasBrandEnabled('default', 'true', { ...legacy, defaultOrg: undefined })).toBe(false)
  expect(isAtlasBrandEnabled('another-org', 'true', legacy)).toBe(false)
  expect(isAtlasBrandEnabled('atlas-club', 'true', { tenancy: 'multi' })).toBe(true)
})

test('standalone wrapper publishes only explicitly allowlisted routing metadata for the legacy opt-in', () => {
  const dir = mkdtempSync(join(tmpdir(), 'atlas-runtime-'))
  try {
    copyFileSync(new URL('../server-wrapper.js', import.meta.url), join(dir, 'server-wrapper.js'))
    writeFileSync(join(dir, 'server.js'), '// no-op standalone server for testing runtime publication\n')
    const run = spawnSync(process.execPath, [join(dir, 'server-wrapper.js')], {
      cwd: dir,
      timeout: 10000,
      env: {
        PATH: process.env.PATH || '',
        NEXT_PUBLIC_ATLAS_CLUBOS_BRAND: 'true',
        NEXT_PUBLIC_ATLAS_CLUBOS_SINGLE_TENANT_DEFAULT: 'true',
        LEARNHOUSE_TENANCY: 'single',
        LEARNHOUSE_DEFAULT_ORG: 'default',
        LEARNHOUSE_AUTH_JWT_SECRET_KEY: 'synthetic-secret-not-for-publication',
      },
    })
    expect(run.status).toBe(0)
    const config = JSON.parse(readFileSync(join(dir, 'runtime-config.json'), 'utf8'))
    const publicScript = readFileSync(join(dir, 'public', 'runtime-config.js'), 'utf8')
    expect(config.LEARNHOUSE_TENANCY).toBe('single')
    expect(config.LEARNHOUSE_DEFAULT_ORG).toBe('default')
    expect(config.NEXT_PUBLIC_ATLAS_CLUBOS_SINGLE_TENANT_DEFAULT).toBe('true')
    expect(config.LEARNHOUSE_AUTH_JWT_SECRET_KEY).toBeUndefined()
    expect(publicScript).toContain('"LEARNHOUSE_TENANCY":"single"')
    expect(publicScript).not.toContain('synthetic-secret-not-for-publication')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

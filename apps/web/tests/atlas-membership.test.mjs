import { describe, expect, test } from 'bun:test'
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

 test('brand is explicitly enabled for one native tenant only', () => {
  expect(isAtlasBrandEnabled('atlas-club', 'true')).toBe(true)
  expect(isAtlasBrandEnabled('other-org', 'true')).toBe(false)
  expect(isAtlasBrandEnabled('atlas-club', 'false')).toBe(false)
  expect(isAtlasBrandEnabled('atlas-club', '')).toBe(false)
})

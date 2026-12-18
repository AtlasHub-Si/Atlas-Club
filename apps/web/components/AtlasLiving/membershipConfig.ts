type Contact = { label: string; url: string }

const socialNames: Record<string, string> = {
  facebook: 'Facebook', instagram: 'Instagram', youtube: 'YouTube',
  twitter: 'X', linkedin: 'LinkedIn', telegram: 'Telegram', discord: 'Discord',
  whatsapp: 'WhatsApp',
}

// Org admins configure official channels via LearnHouse Branding > Social.
// Ignore empty, malformed or executable URLs. Never infer handles.
export function atlasSocialLinks(socials: unknown, links: unknown): Contact[] {
  const result: Contact[] = []
  const seen = new Set<string>()
  const add = (label: string, raw: unknown) => {
    if (typeof raw !== 'string' || !label.trim()) return
    try {
      const url = new URL(raw.trim())
      if (url.protocol !== 'https:' || url.username || url.password || seen.has(url.href)) return
      seen.add(url.href)
      result.push({ label: label.trim().slice(0, 80), url: url.href })
    } catch { /* Unconfigured or invalid URL: do not render a broken link. */ }
  }
  if (socials && typeof socials === 'object' && !Array.isArray(socials)) {
    for (const [key, label] of Object.entries(socialNames)) {
      add(label, (socials as Record<string, unknown>)[key])
    }
  }
  if (links && typeof links === 'object' && !Array.isArray(links)) {
    for (const [label, url] of Object.entries(links)) add(label, url)
  }
  return result
}

export function atlasJoinIsInviteOnly(config: unknown): boolean {
  if (!config || typeof config !== 'object') return false
  const value = config as {
    config_version?: string
    admin_toggles?: { members?: { signup_mode?: string } }
    features?: { members?: { signup_mode?: string } }
  }
  const mode = value.config_version?.startsWith('2')
    ? value.admin_toggles?.members?.signup_mode
    : value.features?.members?.signup_mode
  return mode === 'inviteOnly'
}

type AtlasBrandTenant = {
  allowSingleTenantDefault?: string
  tenancy?: string
  defaultOrg?: string
}

// Preserve the named Atlas tenant. The legacy "default" slug is allowed only
// with a dedicated opt-in AND explicit single-tenant runtime configuration.
// Never infer single-tenancy from a missing value or a client cookie.
export function isAtlasBrandEnabled(
  orgslug: string,
  flag: string,
  tenant: AtlasBrandTenant = {},
): boolean {
  if (flag !== 'true') return false
  if (orgslug === 'atlas-club') return true
  return orgslug === 'default'
    && tenant.allowSingleTenantDefault === 'true'
    && tenant.tenancy === 'single'
    && tenant.defaultOrg === 'default'
}

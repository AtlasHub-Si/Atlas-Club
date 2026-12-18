# AtlasClub — Membership, editorial content and discovery (V3.2)

Status: design contract and first implementation; not a production rollout.
Canonical campus: https://club.atlashub.si. The standalone Vercel visual preview
uses demonstration data; it is not an authentication or member database.

## 1. Single system of record

Keep LearnHouse (Next.js, FastAPI, PostgreSQL, existing media storage).
No separate signup database, parallel CMS, or payment service for phase 1.
The Atlas visual home and Library/Academy headers link to tenant-aware native
/signup and /login. Existing session and org membership determine whether the
join invitation appears. Invite-only organizations retain their current rules.
Premium is informational, marked in preparation, with no checkout.

### Production configuration to verify (not changed by this PR)
- Enable open registration on atlas-club only, verify email confirmation
  (including SMTP, resend, expiry, rate limits/Turnstile), and verify default
  role is a non-administrative member.
- Use native organization signup fields. Required: identity fields required by
  LearnHouse (name, email, username and password as applicable). Do not request
  phone, tax ID, date of birth or card details for free membership.
- Optional: country, preferred language, interests and WhatsApp contact.
  Define visible terms/privacy notice and separately optional, unchecked
  communication preferences before collecting them. Validate retention,
  permitted uses, access, deletion/export and privacy copy with project owner.
  Do not automatically export member data to mailing lists, CRM or WhatsApp.
- Confirm the seed_campus.py groups and entitlement provisioning on the real
  instance. Existing documented groups include club-free-pt and club-free-fr;
  club-premium, courses-pro, mentorship-vip and projects-lab are future
  entitlements. Language/locale should not create a paywall for Free content.
- Ensure repeat registration/login/revocation is idempotent, and joining another
  organization does not grant access to this one.

## 2. Access and downloads: enforce server-side, not in CSS

| Content state | Anonymous | Verified AtlasClub Free | Premium (future) |
| --- | --- | --- | --- |
| Published public article, description, preview | Read | Read | Read |
| Published Free original | Join/sign in | Download/read | Download/read |
| Published Premium preview | Read public summary | Read public summary | Read |
| Premium original | Deny | Deny | Allow only with validated entitlement |
| Draft/private | Deny | Deny | Deny unless authorized editorial role |

Important distinction: if the public preview is the complete file, its bytes
can be saved. The download query flag on GET /media/{media_uuid}/file changes
Content-Disposition only. Use an independently generated public preview,
abstract, excerpt or thumbnail and a separately restricted original in a
member-only folder. If the owner chooses full public viewing, accept that
technical fact; no client-side restriction will promise downloads exclusively
for registered members.

Native media-serving and folder-access checks already exist. Validate group
authorization on all paths including direct GET/HEAD, Range, shared link/token
and storage key. Private originals must not be cached publicly or exposed via
public media previews, sitemap, search, access logs, or static storage.
Do not implement a pretend paywall or a new security boundary in React.
Preview environment must never ask for actual member credentials.

For a resource-specific join CTA, implement a validated same-tenant internal
return destination through signup, verification and login, retaining the
public resource page (not a bearer/file token). Recheck authorization before
issuing bytes. Never redirect to arbitrary external URLs supplied in a query.
This round adds entry-point CTAs, not the per-resource access gate or return flow.

## 3. Social communication, editable without deployments

Use native Org Branding > Social / custom links; admin saves organization
socials and links. Atlas Living Campus renders configured channels only when
they are valid HTTPS links. No invented social handles. Facebook, Instagram,
YouTube, X and custom links are supported by native admin UI; other configured
keys can be displayed by Atlas (LinkedIn, Telegram, Discord, WhatsApp).
Native Branding UI has a three-custom-link limit; expand through a reviewed
native settings change if additional official channels are needed.

Public WA team contact from AtlasHub/Club project briefing: +55 62 99190-3462.
No personal information collected by the CTA. Confirm official social URLs
and preferred Club email alias with the owner before public rollout.
Community announcement links should always point to canonical AtlasClub
content pages, not media storage or signed URLs.

## 4. Editorial operations

Use native /dash/library for organization/folder management and the native course
editor for structured learning. Use Learning Communities for conversations,
Podcasts for audio, and native Boards/Playgrounds for applicable content.
For first release organize the six universes as editorial collections:
Agentic SI Architecture; Atlas Radar & AtlasNews; Engineering Intelligence;
Atlas Academy; Curation & Selections; AtlasHub Projects.

Proposed minimal record for a public editorial resource (design contract,
not a new table implemented in this PR):
- immutable resource ID, display slug, title, concise summary, body/preview;
- universe/collection, type, tags, language, author/source, attribution/license;
- access level (public teaser / Free / future Premium), publication status;
- cover, published and updated dates, linked restricted original asset ID;
- canonical URL, SEO title/description, social share preview.

Editorial workflow: Draft -> editorial/licensing review -> schedule or publish ->
index -> distribute canonical link -> update/archive. Editors create content;
reviewers approve sources/rights and access classification. Admins manage
membership and organization settings. Never ingest external articles wholesale
without rights; index metadata and source links with approved excerpts.

Initially publish native courses, folders, communities and podcasts using their
existing URLs and sharing tools. A folder is not the same as an article.
Standalone resource-level pages for documents/articles (e.g. proposed
/conteudos/{immutable-id}/{slug}) need an implementation: tenant-safe lookup,
published preview only, human-readable metadata, redirects when slugs change,
and direct URLs that work for anonymous visitors. Do not publish this sample
path as an existing route. Keep content and permission records in LearnHouse.

## 5. Search and indexing

Existing public routes: /library, /courses, /search?q=... (verify actual guest
search access before launch). Existing sitemap API emits categories for pages,
courses, activities, folders, podcasts, communities; verify access filtering
and live sitemap output on the deployed tenant. Folder and course routes
already support canonical UUID links. Individual media currently opens in an
in-app lightbox; do not claim that every document has a stable public page or
that PDFs are already full-text indexed.

Next increment:
1. Introduce the public resource detail and editorial metadata contract in native
   LearnHouse, backed by its own database. Use stable IDs and canonical slugs.
2. Build safe search index over published public title, summary and tags; add
   language, universe and type filters. Index protected originals only in a
   separately authorized search scope if needed. No member PII in public search.
3. Add resource pages to sitemap only if genuinely public and published;
   canonical, Open Graph and noindex for private/archived pages. Verify search
   engine discovery; sitemap submission is not a ranking guarantee.
4. Add share UI, copy link, QR/social preview where useful, tagged campaigns
   (without personal data in URLs), and a queued review/publish process.
5. Add resource-specific native join/download/return flow, plus entitlement
   checks and optional permission-safe first-party metrics.

## 6. Acceptance gates

- Guest sees join CTA on home, Library and Academy. Native links work on the
  campus domain; signed-in organization members do not see another signup CTA.
- Invite-only mode does not claim open membership. Free/Premium messaging is
  localized in PT/EN/FR/ES. Premium has no purchase action.
- Admin-configured social URLs render without code deployment; invalid,
  executable or credential-bearing URLs never render; missing links absent.
- Test actual guest -> signup -> verification -> Free group provisioning ->
  exact resource -> original download and subsequent login. Confirm a member of
  another org, anonymous user and suspended/revoked member cannot bypass access.
- Test public search/sitemap and direct links, draft/private filtering, and
  absence of member data; social card preview, real mobile and keyboard UX.
- Production CI green, backup and rollback verified; no merge or deployment
  without review. No billing activation, DB migration or live configuration
  changes are made in this V3.2 entry-point increment.

## 7. Operational handoff (V3.3)

See [AtlasClub agents operations manual](AGENTS_OPERATIONS.md) and [API integration playbook](AGENT_API_PLAYBOOK.md). The submission schema is an editorial queue contract, not a new LearnHouse database model. It does not create permissions, agents or production automation.

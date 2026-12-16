# AtlasClub — Web Experience V1 | 2026-12-16

Status: implementation candidate / isolated UX prototype. This document does not supersede the canonical direction of 2026-11-09 until approved. Existing LearnHouse runtime, main, DNS, accounts, and payments remain unchanged.

## Product direction
AtlasClub is the parent platform; Genesis and France are communities, not separate brands or paywalls. Public editorial library, Radar/AtlasNews, Academy, Labs/Playground, Communities and My Space form the proposed web experience. Community Free remains independent of paid course/product entitlements. Diana is reception; Omni is experimental. GWD information must be approved public material, with source and stage. No invented metrics, news, courses on sale, live agent abilities or community launch claims.

## Prototype delivered separately
A standalone HTML prototype with official supplied artwork, eight illustrative editorial materials, thematic/type filters and search, material detail and downloadable text checklists, browser-local favorites, five demonstration learning stages, local progress, a synthetic agent-design playground, dark/light and responsive layout. The HTML and artwork are in the conversation delivery; the connector cannot upload the generated binary assets or directly transfer the container build. They have not yet been committed to this branch. Browser smoke testing was executed with injected HTML because direct browser URL navigation was blocked by the execution environment; cross-session persistence and deployment have not been validated. Prototype uses vanilla HTML/CSS/JS to avoid dependencies, not the final Astro stack.

## Proposed production architecture
- Preserve current LearnHouse and existing AGPL obligations; do not fork again or alter production DNS. Verify version, org slug, backups/restore, auth and feature gates. Keep app.club.atlashub.si as candidate campus per canonical baseline; confirm runtime ownership before routing.
- Separate lightweight Astro/React/TypeScript public shell, with Git-versioned Markdown content and schema validation; public search index must exclude restricted resources. Deployment candidate: Cloudflare Workers Static Assets; no new billing authorized. Keep the same repository initially, isolated directory/branch, unless product owner approves split.
- Supabase identity/profile/CRM only after checking existing identity mapping, consent and access policy. No second compulsory account for each community. A guest may read public materials without registration. Authorization server-side, RLS, least privilege; no service secrets in frontend.
- Paid access: retain canonical Hotmart/ARO entitlement policy, verify provider events, idempotency, revocation and refund behavior, no double purchase. Private content must never ship in public build/index. Integrate LearnHouse with validated API/identity mapping; no SSO assumed.
- Editorial lifecycle: draft > review > approved > published; source, author, reviewer, version, status, visibility, language, stable ID, asset references and rights. Human approval, CI checks, preview and rollback; no agent directly deploys unreviewed material. Real AtlasNews integration uses verified archive; no synthetic news.

## Release gates
1. Import exact preview source and licensed/approved art; review UX, accessibility and mobile.
2. Inventory runtime, content, members, backups, current endpoints, existing asset catalog, branch protection and CI. Confirm actual hosting/account and cost ceiling.
3. Build public shell and library with verified materials. Test search, links, media, SEO, mobile, WCAG basics; publish staging only.
4. Validate identity mapping, consent, access permissions and private media tests. Integrate CRM and community destinations only after verification.
5. Reconcile LearnHouse and payment entitlement flows before enabling purchases. Test anonymous, Free, enrolled, premium and moderator personas, refunds and revocation.
6. Approve staging and restore plan, then explicit production cutover. Do not change DNS or merge automatically.

## Authority
The 2026-11-09 source of truth in operations/atlasclub-genesis remains authoritative where this candidate differs. The Mimo December blueprint and this UX are proposals, not evidence of completed runtime or ratification. Product owner can review one consolidated decision after staging, rather than each implementation detail.

# AtlasClub V3.3.1 — AC-CLUB-PROD-001 pre-flight remediation

Status: candidate patch; do not deploy until checks on the exact PR head are successful and the approved merge SHA is recorded by the operator.

## Decision

The production pre-flight on 2026-12-18 found a single LearnHouse organization with existing slug `default`; both web and API are configured single-tenant. The V3.3 code expected `atlas-club`. Preserve the existing slug, members, UUIDs, content, routing, sessions and DB. This patch is frontend-only. No SQL UPDATE, new organization, migration, API rebuild, tenancy change, or DNS change is required or authorized. The original `a7e1f1b` is not suitable for the confirmed production tenant by itself.

## Corrected activation contract

Use these exact **WEB service runtime** environment values in the existing production Compose override. The first, third and fourth were reported present in pre-flight; verify them again. Add only the dedicated new opt-in if absent:

```yaml
environment:
  NEXT_PUBLIC_ATLAS_CLUBOS_BRAND: "true"
  NEXT_PUBLIC_ATLAS_CLUBOS_SINGLE_TENANT_DEFAULT: "true"
  LEARNHOUSE_TENANCY: "single"
  LEARNHOUSE_DEFAULT_ORG: "default"
```

A named `atlas-club` tenant remains supported by the original brand flag; `default` is allowed only when the brand flag, dedicated opt-in, explicitly configured single tenancy and explicitly configured default org all match. Missing values fail closed for the legacy alias. Do not set the alias flag in multi-tenant or unrelated installations. The standalone wrapper serializes only the two additional public routing keys (not secret values). Use the real backend `/api/v1/instance/info` and tenant read endpoint to establish that the web environment agrees with the live API; do not rely on inferred browser defaults. The helper is for visual branding, not an authorization or tenant-routing security boundary.

## Deployment continuation

1. Review the patch, run Web Lint, Web Tests and the build checks on the exact PR head, then use the approved main merge SHA (not the original V3.3 SHA, a moving branch, or this document-only reference). Record verification. Build the standalone web image from that SHA in a clean separate worktree, as described in [the base handoff](ANTIGRAVITY_PROD_HANDOFF_V3_3.md). The original all-in-one image/digest is not the standalone replacement and does not contain the patch.
2. Confirm the existing Compose project and override chain. Keep every current service/configuration except the WEB image and dedicated alias runtime flag. Verify effective `LEARNHOUSE_TENANCY=single` and `LEARNHOUSE_DEFAULT_ORG=default` with sanitized inspection; verify actual API instance info reports single/default, and GET /api/v1/orgs/slug/default resolves the existing organization. If any discrepancy, STOP. Preserve Caddy, DB, Redis, API, collab and project services.
3. **Backup is mandatory before cutover.** Since the operator found no established backup, make a protected consistent PostgreSQL custom-format dump using existing authorized DB credentials inside the named database container (no passwords in shell history or output). Verify successful exit, nonzero size, checksum and `pg_restore --list`; ideally restore and validate the dump to an isolated disposable DB using a separate approved volume/network, never to live. Preserve media/volumes and configuration with a consistent protected backup (coordinate writes as needed; do not expose originals, env files or secrets). Record backup verification/retention privately. If adequate backup/rollback or free space cannot be proven, STOP. Do not introduce an unreviewed cron or copy dumps to public GitHub. Propose separate recurring backup/restore monitoring after launch.
4. Record current standalone web image and config, retain local rollback tag, check image revision label, and cut over only existing WEB with a minimal override and `--no-deps --no-build --pull never`. Keep old image and old override intact. Recreate no other services.
5. Verify V3.3.1 through official HTTPS: Living Core hero, six universes, Free/Premium section, library/academy and existing custom landing, mobile, keyboard/reduced-motion, fallback/GPU, route links, login/signup and existing session. Check sanitized runtime JSON/JS for only the expected routing/brand flags; do not print all runtime configuration. Confirm active container image ID/revision matches approved SHA. Validate dashboard and authorized synthetic test, membership/download/search constraints as in base handoff. If regression, restore the previous web image/config only and verify the former site.
6. Confirm no DB/API/Redis/collab/proxy changes, no new roles or billing. Deliver sanitized PASS/FAIL/BLOCKED evidence, production URL, actual deployed commit/image, backup proof and rollback readiness. Do not mark feature-complete: resource-level publication, return-to-flow, Free-original access and automation activation remain governed by [MEMBERSHIP_AND_CONTENT.md](MEMBERSHIP_AND_CONTENT.md).

## Tests

New test coverage: named tenant unaffected; explicit legacy single/default opt-in; disabled, absent, wrong tenancy, wrong default org, and other-org negatives. Wrapper subprocess test confirms runtime routing values and opt-in reach the browser configuration while a synthetic private JWT-secret key does not. Full CI and real server smoke remain required.

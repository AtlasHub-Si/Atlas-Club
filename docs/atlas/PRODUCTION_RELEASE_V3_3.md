# AtlasClub Living Campus V3.3 — production release
Date: 2026-12-17

## Scope
- Native LearnHouse campus, with Atlas visual layer scoped to the atlas-club organization.
- Preserves the cinematic Living Core tubes and six live procedural scenes. No static-image replacement.
- Adds React Bits Border Glow (two membership cards), Gradient Text (hero accent) and Light Rays (membership backdrop), on top of existing GlareHover and SpotlightCard. No new npm packages. Uses original source from the owner's React Bits fork, tree c58b18c20c0ef0e22a22b01fec3ae2ff59f5d5e3:
  - src/ts-default/Components/BorderGlow/{BorderGlow.tsx,BorderGlow.css}
  - src/ts-default/TextAnimations/GradientText/{GradientText.tsx,GradientText.css}
  - src/ts-default/Backgrounds/LightRays/{LightRays.tsx,LightRays.css}
  - MIT + Commons Clause notice retained: docs/atlas/REACT_BITS_LICENSE.md and apps/web/public/atlas/licenses/REACT_BITS_LICENSE.md. Integrated only as part of this application; not an independent component pack.
- Atlas-prefixed selectors; reduced-motion support, intersection-aware lazy GPU mounting, low-power WebGL context, max 0.8 device pixel ratio, 30 fps limit, no click-pulse distraction. Existing static background remains when WebGL2 is unavailable. Desktop three-column overview, smaller-screen horizontal rail, real links and keyboard focus retained.
- Runtime branding uses LearnHouse getConfig(), not a compile-time-only Next.js public environment check. It honors NEXT_PUBLIC_ATLAS_CLUBOS_BRAND=true only for atlas-club. No tenant-wide default change.
- Native Free signup/login and admin-defined social links remain; Premium is explicitly future, no billing. Resource-level publication, server-enforced Free-original access and resource-specific return-to flow remain acceptance work per MEMBERSHIP_AND_CONTENT.md. Do not claim these are complete.

## Release gate and production roll-out
1. Run Web Lint, Web Tests and Build Community Images at the exact PR head; inspect results before merging. CI on main builds/publishes GHCR artifacts; this is not evidence of web deployment to the server.
2. The official campus deployment guide is atlas/club-si/README.md and the target is club.atlashub.si. Confirm the *actual* existing service labels, workspace, Compose file and container before any change; the repo's example is not authority to create a second stack. Verify active container, image ID, health, free disk, current release and rollback path; do not expose secrets. Preserve existing Caddy/Nginx, SSL, Postgres, Redis, storage, email settings and unrelated projects.
3. Make an encrypted/protected, verified backup of current data as required by the production operator, and record the prior website image; never destroy volumes. Build the web image from the exact reviewed main SHA in a separate clean worktree/build directory, not by resetting a potentially dirty live repository. This change requires no API/DB migration. Confirm runtime NEXT_PUBLIC_ATLAS_CLUBOS_BRAND=true and org slug atlas-club. If deployment differs from the documented example, stop and reconcile.
4. Update only the existing AtlasClub web service, leaving DB, API, Redis, collab and other containers unchanged. Use verified live configuration (existing environment binding and service names). Ensure old image retained. If a smoke test fails, return to prior image/config.
5. Validate production curl status and browser at desktop/mobile: home, join/signup/login, Library, Academy, public content links, official social links, reduced motion, GPU and no-WebGL fallback. Verify authenticated membership/email/access separately without exposing PII. Verify the active deployed SHA, not just public URL response.
6. Do not mark production live until server access and post-deploy smoke are actually confirmed. Do not enable Premium checkout or new member-data exports.

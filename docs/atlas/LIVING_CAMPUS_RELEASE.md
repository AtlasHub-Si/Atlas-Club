# Living Campus — V2.1 native visual candidate (2026-12-17)

## Scope
Release candidate only; do not merge/deploy to production until release gates pass.
Native Home, Library, subfolders, Academy cards. Existing organization menu, custom/classic landing, API, courses, folder sorting, media previews, feature gates, roles, SEO and checkout remain unchanged. No new native dependency or migration. Four languages. Activation is scoped to the existing NEXT_PUBLIC_ATLAS_CLUBOS_BRAND=true build flag and exact orgslug atlas-club. Validate the production slug and build flag.

## Motion and artwork
- Local interactive Canvas particle formation based on the Atlas emblem. 9,400 particles in the desktop configuration; responsive lower density, pointer response, pause, reduced motion, off-screen suspension and frame budget.
- Optional original Tubes Cursor motor, loaded only after GPU capability checks; if unavailable, a live Canvas animation projects parameterized three-dimensional curves with depth shading. The fallback is not a screenshot or video.
- Original motor matches the published npm package threejs-components@0.0.30 exactly: SHA-256 ff5885f4ef6b05855407f008f96c58d121cef683bba23051cf7bc153299ca241 (804903 bytes). The registry package declares ISC; bundled original Three.js license headers and MIT notice preserved. Owner authorized redistribution contingent on verification. No private portal logic transferred. See public/atlas/living-scene/vendor-provenance.json and THIRD-PARTY-NOTICES.txt.
- Official Atlas artwork from the supplied design package and existing Atlas institutional media. Diana portrait is static; carousel uses photos and existing CSS/SVG artwork. Exact Omni sphere and animated ambassadors not yet delivered.
- Existing portal link: https://club.atlashub.si/entrar?tubes=1, documented in the original Atlas portal and Atlas-Club Caddyfile. Validate this route, radar and project routes against actual runtime; source documents are not proof of deployment. Audit existing portal redirect safety separately.

## Verification
Isolated demo: https://atlasclub-living-preview.vercel.app (V2.1; no live customer data). Same native visual component with a route/data adapter; not the full LearnHouse server.
- Vercel preview compilation: passed; npm package identity verified in build output.
- V2 browser: particle animation and pause/resume, carousel, Library filtering and Academy navigation observed; original GPU motor threw on browser without compatible context.
- V2.1 browser: confirmed live Canvas fallback, visible moving particle/tube composition, no new tube initialization error in observed logs. GPU motor on a compatible physical device remains to be tested; V2.1 pause control needs a fresh interaction test.
- Local JS syntax verification passed.
- Preview npm install reported one critical audit finding (package not isolated). Review and resolve before promotion. Native integration introduces no npm dependency, but bundled motor and existing app dependencies still need security review.

## Production gates
Web lint, tests, service-image build; authenticated and guest browser smoke; desktop/mobile GPU and fallback, keyboard and reduced-motion checks; validate all links, card menus, media, courses, and no entitlement or nested interaction regression. Confirm image digest, database and media backup, tested rollback to prior image. Existing VPS service only after verifying current compose/paths and deployment owner. No DB write, DNS change, checkout change, or entitlement change. Keep existing LearnHouse and tenant guard. Do not promote a failed or unverified build.

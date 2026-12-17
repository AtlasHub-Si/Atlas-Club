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

---

## V3 — 2026-12-17

### Visual implementation
- Six procedural Canvas scenes: rotating agent topology, radar sweep, ASCII data stream, Atlas Academy gold annotations over approved photo, curation layered glass sheets, and projects network over approved photo.
- Each scene draws a composed static frame for reduced-motion and suspends RAF when not intersecting the viewport or when the document is hidden. Animation targets 25fps; capped pixel ratio 1.5. Canvas is decorative (aria-hidden); links and text remain ordinary accessible markup.
- Integrates React Bits GlareHover (gallery links) and SpotlightCard (native Library / Academy resource frames), scoped via CSS modules, with no added native npm runtime. Fork: https://github.com/sergiomonteiro-atlas/react-bits ; source tree c58b18c20c0ef0e22a22b01fec3ae2ff59f5d5e3; source paths src/ts-default/Animations/GlareHover and src/ts-default/Components/SpotlightCard. License MIT + Commons Clause permits integration as part of applications, not standalone redistribution of components. License included in REACT_BITS_LICENSE.md and the app's public notices. Solid Bits and Vue Bits reviewed but not installed because the native stack is React/Next. No other framework shipped.
- Library and Academy headers use the same Canvas engine. Existing native resource content, menus, course titles and thumbnails are retained. Preview data is demonstrative only.

### Project validation and repair
- V2.1 Web Tests and typecheck passed; individual API, web and collab service images built. Web Lint failed on three empty catch blocks in scene.js and the exact minified external Tubes bundle. Fixed first-party catches; narrow ESLint ignore ONLY for the hash-verified upstream minified file (never disable lint globally).
- Multi-platform Docker build failed because GHCR rejected the mixed-case owner in the image name. Normalize the image name to lowercase in both build and manifest jobs; no change to registry, tag policy or publishing permissions. PR builds still do not push.
- Isolated V3 Vercel deploy dpl_3oE2vUYsTiPB2kv76vz3zU5bHKSo: READY. Vite upgraded from 6.3.5 to 6.4.6 (patched according to GHSA-p4f5-76q4-ffq7), removed unused package versions, verified the exact Tubes digest, and added an audit gate. Build logs showed two 'found 0 vulnerabilities' results; this covers the preview dependency tree, not all native dependencies.
- Desktop browser: rendered V3 home; six canvases present; verified visible scenes live and offscreen scenes static, both carousel groups, Academy route/detail, Library search 'Neuralês', light/dark theme, no application error in collected browser console. Dedicated GPU and physical mobile, keyboard, OS reduced-motion and authenticated LearnHouse still need validation. Diana remains a portrait; original Omni scene not supplied.
- Production remains unchanged. Require new PR CI, security review and human verification before merge/deployment.

### V3.1 — resource cover refinement
- Atlas-only default covers for podcasts, communities, boards and playgrounds; courses without a thumbnail receive a living book composition. Real course thumbnails, media previews, folder thumbnails and dashboards remain untouched. Fallback canvases run only on hover or keyboard focus, and stop offscreen/reduced-motion. Preview demonstration covers follow the same engine.
- Corrected the V3 asset integrity test: repository uses .mjs tests, so no TypeScript annotation is valid in the test source. Local Node syntax check and equivalent artifact assertions passed. Native typecheck for V3 was successful; rerun all CI for V3.1.

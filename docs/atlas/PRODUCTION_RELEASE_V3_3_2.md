# AtlasClub Living Campus V3.3.2 — production correction

## Production findings

The live AtlasClub page rendered two separate home pages: the new Atlas Living Campus followed by the previous LearnHouse classic/custom landing. The duplicate landing left obsolete descriptions, a second CTA and legacy course cards (including “Em construção”) below the new site.

The hero loaded `/atlas/living-scene/index.html` in an iframe. The route worked directly but the embedded document was refused in the production page, leaving a browser error panel in the hero.

## Correction

- The Atlas tenant now returns its Atlas Living Campus alone. Non-Atlas tenants continue using configured custom/classic LearnHouse landing pages.
- The hero now uses the existing responsive, reduced-motion-aware Atlas canvas scene (`AtlasUniverseScene`) already used by the six universe cards. This removes the failing iframe and keeps the hero animated without a new dependency.
- The standalone Living Core portal and its original animation remain available through the existing link; test that separately after deployment.
- No changes to database, API, auth, media, proxy, tenant slug, membership, payments or course data.

## Rollout

Run the normal web lint, unit and standalone web build gates for the PR; use only the successful merged commit to build/release the standalone web image. Replace only the existing web service after a production backup and keep its current image/config for rollback. Verify the hero animation visually, scroll through the entire home (the legacy section must no longer appear), confirm non-Atlas landing pages and Library/Academy routes, then report the deployed SHA and smoke results.

Run `npm run optimize:assets` after adding or replacing JPEG photos or changing Japanese text. Commit the generated files in `src/shared/assets` and `src/app/styles/japanese-fonts.css` together with the source changes.

Original photos remain available for regeneration. Vite resolves their imports to the largest generated WebP; `ResponsiveImage` supplies smaller variants using `srcSet` and `sizes`. Give card images an appropriate `sizes` value when adding new layouts.

The generator follows exact JPEG import/re-export paths, including `@/`. Its runtime manifest uses only local Shared WebP imports as both keys and candidates; do not reintroduce imports of source assets from upper FSD layers. Unused generated variants are removed on regeneration. Source JPEGs are never deleted by the generator.

`npm run check:architecture` checks static layer/slice imports. `npm run bundle:report` reads `dist/.vite/manifest.json` after building and reports entry dependencies, cold per-route JavaScript and total chunks. The gzip column uses Node zlib; keep that method consistent when comparing runs.

Run `npm test`, `npm run lint`, and `npm run build` before committing. Route tests check landmarks, focus and titles; gallery tests cover loading, failed requests, retry, stale responses and unmount cleanup. Animation tests require a real browser for visual verification.

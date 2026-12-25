# TOUGE SPIRIT

**[Live Demo — View the project](https://night-run-app.vercel.app/)**

A responsive React and TypeScript SPA about Japanese performance cars and JDM culture. A Blender-rendered AE86 video follows scroll position, alongside animated telemetry, a searchable vehicle archive and editorial stories.

## Features

- Scroll-controlled hero with synchronized speed, RPM, bars, needle and progress line.
- Six vehicle detail pages built from one template: technical data, history, four-photo gallery and related legends.
- Brand filtering and normalized instant search, including model names and Japanese labels.
- Home showcase selection stored in the `car` URL parameter; unrelated parameters and anchors survive changes and history navigation.
- Responsive Home, Legends and Culture pages, shared navigation and footer variants.
- Keyboard focus management, skip link, resource error states and reduced-motion support.
- A static hero poster when video fails, reduced motion is enabled, or the browser requests data saving. Video buffers metadata first and follows the original scroll timeline when available.

## Stack

React 19, TypeScript (strict mode), Vite, React Router, SCSS/BEM, GSAP/ScrollTrigger, Vitest, Testing Library and Oxlint. Sharp generates responsive WebP files. No backend, account system or external vehicle API is required.

## Run locally

Use **Node.js 24.11 or newer** and npm. Node 24 is used in CI; `.nvmrc` selects it for compatible version managers.

```sh
npm ci
npm run dev
```

Open the Local URL printed by Vite, normally http://localhost:5173. For an existing installation, `npm run dev` is enough. Windows PowerShell users whose execution policy blocks `npm.ps1` can use `npm.cmd run dev`.

```sh
npm run lint                 # Oxlint (warnings fail) + FSD import checks
npm test                     # Run all tests once
npm test -- --watch           # Watch mode
npm run check:architecture    # Layer dependencies and slice public APIs
npm run build                # Type-check + production build, including manifest
npm run bundle:report        # Entry, per-route dependencies and total JS sizes
npm run preview              # Serve the production build locally
npm run optimize:assets      # Regenerate WebP variants and Japanese font CSS
```

## Architecture

Feature-Sliced Design layers are used only where needed:

```text
src/
  app/         # Routing, lazy page boundaries, global styles and fonts
  pages/       # Home, Legends, Machine, Culture, Not Found
  widgets/     # Header, footer, headline, showcase, archive, Racing
  entities/    # Machine catalog, types and image credit metadata
  shared/      # Generic UI, responsive-image helper, generated media
scripts/       # Media generation, architecture check and bundle report
.github/       # CI workflow
```

Dependencies flow downward: `app → pages → widgets → entities → shared`. Slices on the same layer do not import each other. Cross-slice imports use `index.ts`; `@/` resolves to `src/` in TypeScript, Vite and tests. Shared segments can import other shared segments.

A `features` layer is intentionally absent. Archive search/filtering and Home selection are local widget hooks; page-specific animations and gallery loading remain in their page's `model` directory. Vehicle data is local, so there is no server-state library or global store.

The Home animation coordinator uses separate entrance, origin reveal, origin tilt and scroll hooks. Scroll timing and telemetry values are kept together in `use-home-scroll.ts`. GSAP media contexts, DOM listeners, resource handlers and timers are cleaned up on unmount or preference changes.

## Routes

| URL | Page |
| --- | --- |
| `/` | Home; optional `?car=ae86`, `rx7`, `r34`, `a80`, `nsx` or `ek9` |
| `/legends` | Searchable machine archive |
| `/legends/:machineId` | Shared detail page for one of the six IDs above |
| `/culture` | JDM history and culture |
| Any unknown route or machine ID | Not Found |

Pages load with `React.lazy` and `Suspense`. Titles and keyboard focus update after the destination page mounts. An error boundary offers reload if a page chunk cannot load. `vercel.json` configures SPA rewrites for direct links and refreshes.

## Tests and CI

Vitest/Testing Library cover route landmarks, asynchronous navigation and focus, search normalization, combined filters and reset, URL normalization/history, gallery races/decode errors/timeouts/retry and video fallback/preferences. Animation layout and timing also require browser checks; jsdom does not simulate layout or video decoding.

GitHub Actions runs `npm ci`, lint, test, build and the bundle report on push and pull request. It uses read-only repository permissions and performs no deployment. The hosted workflow must run on GitHub after these changes are pushed.

## Media and performance

JPEG source files are retained for regeneration. Vite resolves them to generated WebP URLs, while `ResponsiveImage` supplies `srcSet`, intrinsic dimensions and layout-specific `sizes`. Below-the-fold photos are lazy-loaded; hero images and the video poster have priority. The generated Shared manifest imports only Shared WebP files, never upper-layer source assets.

After replacing JPEG files or changing Japanese text, run `npm run optimize:assets` and commit the regenerated files with the source change. See [scripts/README.md](scripts/README.md).

See [media sources and verification limits](docs/media.md), [removed unused files](docs/removed-media.json), and [technical audit](docs/audit.md). Source links and licence labels are attribution records, not blanket permission to redistribute third-party media. Initial D/Hot-Version imagery has no confirmed reuse permission in this repository.

## Author

**Maksym Shavryhin** — Main Developer ([GitHub Profile](https://github.com/sh00tn1ck29)).

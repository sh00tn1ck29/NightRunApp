# Media inventory and verification limits

This document records provenance present in the repository. It does **not** certify ownership, consent from people in photographs, model releases or asset-specific redistribution permission. No licence snapshots or written permissions were supplied with the project. Attribution links and licence labels in the UI are recorded metadata, not an independent rights audit.

## Active files

| Location | Recorded provenance | Verification status |
| --- | --- | --- |
| `entities/machine/assets` | Cover credits in `config/photo-credits.ts`: Unsplash; Supra also references an image hosted by Motorpasión | Specific photo/creator links are recorded for most files. AE86/EK9 use CDN URLs; Supra uses a third-party host. Confirm canonical source pages before redistribution. |
| `pages/machine/assets` | Gallery credits in `model/machine-photos.ts`: Wikimedia Commons, Pexels and Unsplash | Individual source and licence URLs are recorded. CC0/CC BY/CC BY-SA/Pexels/Unsplash labels have not been independently revalidated against downloaded originals in this audit. Preserve attribution and review applicable terms. |
| `shared/assets/jdm` | Five photographs reused by the gallery and editorial sections | See table below. Original pixels are unchanged; generated variants are resized/re-encoded. |
| `pages/home/assets/origin-landscape.jpg` | No specific photographer or source URL recorded | Provenance and reuse permission unresolved. The editorial caption is not evidence of date or location. |
| `pages/culture/assets/culture-night.jpg` | Unsplash CDN URL recorded in the local SOURCES file | Canonical photo page and photographer still need confirmation. |
| `pages/culture/assets/initial-d-anime.jpg` | Initial D Legend 1 promotional still; Prime Video page recorded | No reuse permission documented. A streaming/promotional page does not grant permission to republish a still. |
| `pages/culture/assets/scene-touge.jpg` | Hot-Version Vol.140 page and image URL recorded | No reuse permission documented. Obtain permission or use a cleared replacement before wider redistribution. |
| `pages/culture/assets/scene-tuning.jpg` | Kevin Woblick / Unsplash, `k055eAqGh3k` | Recorded attribution only. |
| `widgets/culture/assets/drift.jpg` | Unsplash CDN image `photo-1494889479060-a1576e190b0a` | Canonical photo page and photographer not recorded. |
| `public/videos/touge-scroll.mp4`, `touge-poster.jpg` | Project-described Blender hero and its poster | Project asset; underlying model/texture/music provenance was not supplied or independently verified. The app keeps the video muted. |

## Shared JDM photographs

| File | Recorded creator and source |
| --- | --- |
| `a80-jdm-night.jpg` | Komorebi Photo / [Unsplash](https://unsplash.com/photos/yZXYbCwAqSc) |
| `a80-jdm-rolling.jpg` | Martynas Linge / [Pexels](https://www.pexels.com/photo/28569837/) |
| `nsx-meet.jpg` | Aden Heeremans / [Unsplash](https://unsplash.com/photos/56kBwHfAlpE) |
| `rx7-editorial-blue.jpg` | Sven Verweij / [Unsplash](https://unsplash.com/photos/bg99MshN5j0) |
| `rx7-editorial-white.jpg` | Shoham Avisrur / [Unsplash](https://unsplash.com/photos/P-qdhmGjf8c) |

Current editorial source lists: [Culture](../src/pages/culture/assets/SOURCES.md), [Racing](../src/widgets/culture/assets/SOURCES.md). Vehicle-specific records remain with their catalog/gallery data.

## Generated files and cleanup

`scripts/optimize-assets.mjs` creates WebP variants and a Shared-only URL manifest. Original source JPEG imports are resolved by Vite to the same largest WebP URLs used as manifest keys. This keeps FSD dependency direction correct in both generated code and source generation.

19 unused JPEGs and four obsolete video versions were removed after checking runtime imports, CSS references and public URLs across the repository. Active hero video and poster were retained. The complete file list and byte counts are in [removed-media.json](removed-media.json). Git history preserves previous versions.

Do not treat an internet source, a licence URL, or this inventory as blanket permission. Resolve the outstanding provenance/licensing entries before representing this media collection as cleared for commercial use.

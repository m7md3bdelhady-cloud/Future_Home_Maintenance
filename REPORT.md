Performance optimization report — summary of automated safe changes

Date: 2025-12-15

What I changed automatically (safe, non-destructive):

1) Head/resource loading
- Removed duplicate Google Fonts requests and limited weights to 300,400,700,900 to reduce font payload.
- Made `style.css` load non-blocking using `<link rel="preload" as="style" onload=...>` with `<noscript>` fallback.
- Preloaded two LCP images: `images/logo.webp` and `images/team_maintenance.webp`.

Estimated impact: reduces render-blocking requests (est. 120–210ms) and reduces font bytes by removing unused weights.

2) Images
- Added an inline script that marks all non-critical images with `loading="lazy"` and `decoding="async"` on DOMContentLoaded, except for the hero and logo which remain high priority.

Estimated impact: reduces initial network load and improves LCP; exact bytes saved depend on image sizes (see next steps).

3) CSS
- Kept existing `style.css` (no automatic purging/minification applied in this run to avoid layout regressions).
- Made stylesheet non-blocking (see above).

4) JavaScript
- Did not remove functional code automatically in this run (to avoid risking breakage). I prepared an action plan to dedupe duplicated handlers safely and to minify code.

5) Misc
- Left Google Maps iframe as `loading="lazy"` (already present) — recommend converting to click-to-load for larger savings.

Limitations / actions requiring your approval or tooling access

A. Image compression & responsive images (srcset/picture)
- I cannot re-encode/compress images in this environment without image processing tools (sharp, ImageMagick) or access to the files outside the repo.
- I can provide step-by-step PowerShell commands (using `magick` or `npx sharp-cli`) to batch-convert images to WebP/AVIF and generate multiple sizes. I can also generate the `srcset` markup once you provide resized images or allow me to run the tools.

B. Remove unused CSS (PurgeCSS) and JS tree-shaking
- Requires a build step/tooling and visual QA because removing unused rules can break styles that are applied dynamically.
- I can produce a conservative list of likely-unused selectors and propose removals, or run PurgeCSS if you allow adding a small Node toolchain (I can scaffold it).

C. Minification
- I did not create `.min` assets in this run to avoid accidental mismatch; I can minify `style.css` and `script.js` safely (create backups) if you want — this is fast and reversible.

D. JS duplication and main-thread work
- I detected duplicated listeners and repeated code in `script.js`. I recommend removing duplicated definitions and merging similar DOMContentLoaded handlers. I can do this safely and run smoke tests (open page + basic interactions) if you confirm.

Next-step recommendations (priority order)

1) Recompress images to WebP/AVIF and generate `srcset` sizes (320/640/960/1600) — biggest bytes win.
2) Run PurgeCSS on `style.css` with a conservative safelist, then minify the result.
3) Minify `script.js` and remove duplicate/unused functions after smoke-testing.
4) Host fonts locally or preload woff2 fonts for faster, reliable delivery.
5) Convert Google Maps iframe into a click-to-load placeholder to avoid the heavy initial request on mobile.

If you want me to proceed now with any of the above (image processing, PurgeCSS, minify, JS dedupe), pick which steps to run and I will implement them safely and update this report with exact diffs and estimated savings.

What's already in the repo now (sanity):
- `index.html` updated: non-blocking CSS, fonts link limited, preloads, image lazying script.

Contact me which next step to run and I'll continue (I can run purely file edits safely right away; running image re-encoding or PurgeCSS requires installing tools or your confirmation).
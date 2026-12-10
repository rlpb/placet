# Performance (Core Web Vitals)

"Loads under 2 seconds" is a good slogan but not the standard. Google's **Core Web Vitals**, assessed on the **75th percentile of real users** (CrUX field data):

| Metric | Good | Poor | Measures |
|---|---|---|---|
| LCP, Largest Contentful Paint | ≤ 2.5 s | > 4 s | loading of the main content |
| INP, Interaction to Next Paint | ≤ 200 ms | > 500 ms | responsiveness (replaced FID in March 2024) |
| CLS, Cumulative Layout Shift | ≤ 0.1 | > 0.25 | visual stability |

Aim for LCP < 2 s on mobile 4G. Measure with PageSpeed Insights (field + lab), Search Console "Core Web Vitals" report, Chrome DevTools Performance panel. `audit-live.mjs` reports a lab LCP only as a hint.

The biggest wins on AI-built sites, in order: remove third-party scripts (see `third-parties.md`; every tracker, CDN and font host you remove makes the site faster), optimise the hero image, self-host fonts, cut unused JavaScript.

<a id="images"></a>
## Images and video (PERF-01, -02, -06)
- Serve **AVIF/WebP** with JPEG/PNG fallback via `<picture>` or the framework component (`next/image`, Astro `<Image>`, Nuxt Image).
- Resize to the displayed size; `srcset` + `sizes` for responsive images. Typical hero: ≤ 150-200 KB.
- LCP image: **not** lazy, `fetchpriority="high"`, optionally `<link rel="preload" as="image">`; all other images `loading="lazy"` `decoding="async"`.
- Videos: compressed MP4/WebM, `preload="none"` + poster, no autoplaying heavy background videos on mobile.
- Compress with Squoosh, `sharp`, `cwebp`/`avifenc`.

<a id="cls"></a>
## Layout stability (PERF-03)
`width` and `height` attributes (or CSS `aspect-ratio`) on images, iframes, videos and ad/embed slots; reserve space for late content; fonts with matching fallback metrics (`size-adjust`, or `next/font` which does it automatically); the consent banner should be a fixed overlay (it does not shift content).

<a id="fonts"></a>
## Fonts (PERF-04)
Self-hosted **woff2**, only the weights/subsets used (often a single variable font), `font-display: swap` (or `optional`), preload the main face. System font stack is the fastest option.

<a id="js"></a>
## JavaScript and INP (PERF-05)
`defer` (or `type="module"`) on scripts; no render-blocking scripts in `<head>`; remove jQuery and big UI libraries used for one effect; code-split; break long tasks (> 50 ms) and avoid heavy work in input handlers; hydrate islands only where interactivity is needed (Astro/partial hydration). Third-party chat/analytics widgets are frequent INP killers.

## Delivery
HTTP/2 or HTTP/3, Brotli/gzip compression, CDN in front of the origin, long cache for hashed assets (`Cache-Control: public, max-age=31536000, immutable`), short cache for HTML, TTFB < 800 ms (static generation or caching for dynamic sites).

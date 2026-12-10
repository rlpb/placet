# Technical SEO (and visibility in AI answers)

Google's AI Overviews/AI Mode and other assistants ground their answers on normal web search: the same fundamentals apply. Google stated (June 2026) that special "AI files" (`llms.txt`, Markdown copies, AI-specific schema) are not used by Search and neither help nor hurt; `llms.txt` is optional and mainly useful for developer documentation read by coding agents. Do not promise rankings.

<a id="robots"></a>
## Indexability first (SEO-07, SEO-13), P0
- `robots.txt` must not contain `User-agent: *` + `Disallow: /` in production (a common leftover from staging).
- No `<meta name="robots" content="noindex">` or `X-Robots-Tag: noindex` on pages meant to rank (fine on thank-you, cart, account, 404, staging).
- `robots.txt` controls crawling, not indexing: to keep a page out of Google use `noindex` and **allow** crawling.
- AI crawlers (GPTBot, ClaudeBot, Google-Extended, CCBot): blocking them is a business decision about **training**; search-oriented bots (Googlebot, Bingbot, OAI-SearchBot, Claude-SearchBot, PerplexityBot) bring visibility. Template with commented options: `assets/templates/robots.txt`.

<a id="titles"></a>
## Titles and descriptions (SEO-01, -02, -14, -15)
- Unique `<title>` per page, main topic first, brand last, ~50-60 characters (Google truncates by pixel width): `Consulente del lavoro a Roma | Studio Rossi`.
- Unique meta description, ~140-160 characters, written as an answer + reason to click. Google may rewrite it, but a good one is used often.
- One `<h1>` per page matching the search intent; headings describe the content.

<a id="canonical"></a>
## Canonical and duplicates (SEO-03)
`<link rel="canonical" href="https://www.dominio.it/pagina/">` absolute, self-referencing on unique pages. One host (www or not), one protocol (https), consistent trailing slash, 301 redirects for the others. Avoid indexable URL parameters for filters/sorting.

<a id="social"></a>
## Social previews (SEO-04)
`og:title`, `og:description`, `og:image` (1200×630, < 1 MB, absolute URL), `og:url`, `og:type`, `og:locale` (`it_IT`), `twitter:card=summary_large_image`. Next.js: `metadata.openGraph` or `opengraph-image.tsx`.

<a id="favicon"></a>
## Favicon set (SEO-05)
`favicon.ico` (32×32, at the root, legacy), `icon.svg` (with dark-mode media query if needed), `apple-touch-icon.png` (180×180), `site.webmanifest` with 192 and 512 PNG icons, `theme-color`. Google shows the favicon in mobile results: it must be at least 48×48 and crawlable.

<a id="sitemap"></a>
## robots.txt and sitemap (SEO-06, -08, -16)
`/robots.txt` reachable with status 200 and a `Sitemap:` line; `/sitemap.xml` listing only canonical, indexable 200 URLs, with accurate `<lastmod>` (do not set every page to "today"). Generators: `@astrojs/sitemap`, `app/sitemap.ts` (Next.js), `@nuxtjs/sitemap`, `next-sitemap`, WordPress core `wp-sitemap.xml` / SEO plugins. Submit it in Search Console and Bing Webmaster Tools.

<a id="404"></a>
## 404 page (SEO-09, LIVE-09)
A helpful 404 (links to home, key pages, contact, search) that returns **HTTP 404**, not 200 ("soft 404") and not a redirect to the home page. Template: `assets/templates/404.html`. Moved pages: 301 to the new URL.

<a id="schema"></a>
## Structured data (SEO-10, -11)
JSON-LD in `<head>`; valid JSON (`scan.mjs` parses it); content must match what is visible. Useful types: `Organization` or `LocalBusiness` (name, address, telephone, url, logo, `vatID`, `sameAs`), `WebSite`, `BreadcrumbList`, `Product` + `Offer` (+ `AggregateRating` only for real on-page reviews), `Article`, `Event`, `Recipe`, `JobPosting`. Google stopped showing **FAQ rich results on 7 May 2026** (FAQPage markup is still valid but brings no visual feature) and HowTo earlier: don't add them for SEO effects. Test with Google's Rich Results Test and the Schema.org validator.

<a id="mobile"></a>
## Mobile (SEO-12)
Google indexes the mobile version. Viewport meta, responsive layout, readable text without zoom (≥ 16 px body), tap targets ≥ 24 px, no intrusive interstitials covering the content on arrival (cookie banners required by law are fine).

## Content and structure
- One clear topic per page, answering the query in the first lines; descriptive URLs (`/consulenza-paghe-roma/`), internal links with meaningful anchor text, breadcrumb.
- Images: descriptive file names, `alt`, modern formats (see `performance.md`).
- Language/region: `lang`, and `hreflang` (with `x-default`) only for real translated versions.
- Local businesses: Google Business Profile with identical NAP, category, hours, photos; reviews collected honestly (`consumer-ecommerce.md#reviews`).
- E-E-A-T signals: real author/company information, contacts, credentials, dated and updated content. Thin AI-generated pages en masse are "scaled content abuse" for Google: each page must add real value.

<a id="tools"></a>
## Tools (M-SEO-1)
Google Search Console (domain property via DNS), Bing Webmaster Tools (import from Search Console; also feeds several AI assistants via Bing), IndexNow for instant re-crawl on Bing/Yandex, PageSpeed Insights. After launch: `search-console-playbook.md`.

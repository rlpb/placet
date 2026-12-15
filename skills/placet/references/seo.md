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
- One clear topic per page, answering the query in the first lines; descriptive URLs (`/consulenza-paghe-roma/`), breadcrumb.
- Images: descriptive file names, `alt`, modern formats (see `performance.md`).
- Language/region: `lang`, and `hreflang` (with `x-default`) only for real translated versions.
- E-E-A-T signals: real author/company information, contacts, credentials, dated and updated content. Thin AI-generated pages en masse are "scaled content abuse" for Google: each page must add real value.

<a id="intent"></a>
## Pages for people ready to act (M-SEO-2)
Small sites win on queries with a clear need, not on broad topics. Give each service or product its own page answering what a buyer actually types: the service and the place ("idraulico Roma Monteverde"), the price ("quanto costa…"), a comparison ("X o Y"), the best option for a need. "Vicino a me" searches are matched through Google Business Profile and the address on the page, not by writing the phrase. Put the answer, price range, area served and a way to act in the first screen. After launch, Search Console shows the real queries (`search-console-playbook.md`). Never invent prices or claims to match a query.

<a id="internal-links"></a>
## Internal links (SEO-17, SEO-18)
- Every page meant to rank gets links from related pages and, if it matters, from the menu or footer. A page that nothing links to (an orphan) is found late or never. `scan.mjs` reports orphans in plain-HTML projects; with a framework or CMS, check menus, related-page blocks and the sitemap.
- Link text says where the link goes ("consulenza paghe per ristoranti"), not "clicca qui" or "scopri di più": it helps search engines and screen readers alike (WCAG 2.4.4). Vary the wording naturally from page to page instead of repeating one exact keyword everywhere.
- Evidence, correlation only: Zyppy's study of 23 million internal links on 1,800 sites (2022) found that pages with 40-44 internal links got about four times the Google clicks of pages with 0-4, that the gain stopped and reversed past about 45-50 links, and that more varied anchor text went with more clicks; Zyppy later added that very high anchor variety seemed to hurt some sites. Read it as "link important pages well", not as a number to hit.
- Breadcrumbs and "related services" blocks are the cheapest way to do it.

<a id="focus"></a>
## Topical focus (M-SEO-3)
Keep the site about what the business does. Google's internal API documentation leaked in 2024 lists site-level attributes called `siteFocusScore` and `siteRadius` (how focused a site is on one topic, how far each page strays from it); Google has never said how they are weighted. The practical reading matches Google's own guidance on helpful content: organise pages in clusters around the core services (a hub page linking to detail pages and back), skip off-topic posts written only for traffic, and improve or merge thin pages rather than adding more.

<a id="links"></a>
## Links from other sites (M-SEO-4)
- Good links come from sites with the same audience: partners and suppliers you really work with, trade associations and professional registers, local press, events and sponsorships (marked `rel="sponsored"`), customers' sites.
- Google's spam policies treat as link spam: buying or selling links, excessive link exchanges ("link to me and I'll link to you") and partner pages made only for cross-linking, automated link building, links required by contract, keyword-stuffed links in guest posts and comments. Never set these up. Mark paid links you publish `rel="sponsored"` and user-generated links `rel="ugc"`.
- Local businesses: Google Business Profile, Bing Places for Business (bing.com/forbusiness; it also feeds Copilot) and Apple Business (which replaced Apple Business Connect in April 2026, for Apple Maps and Siri), each with the same name, address and phone as the site footer, category, hours and real photos; reviews collected honestly (`consumer-ecommerce.md#reviews`).

<a id="ai-answers"></a>
## Visibility in AI answers (M-SEO-5)
- Assistants (ChatGPT, Gemini, Copilot, Perplexity, Google AI Overviews and AI Mode) draw on search indexes, so everything above comes first. Bing Webmaster Tools matters because several assistants rely on Bing.
- They also repeat what others say about the business: reviews on independent platforms, local press, directories, forums and communities such as Reddit. Taking part openly (answering real questions, saying you are the business) helps; fake reviews or planted posts are unfair commercial practices (`consumer-ecommerce.md#reviews`) and break those platforms' rules.
- State facts plainly on the page (who, where, price, timing, what is included) so an answer can quote them correctly.
- Measure it: referrals from chatgpt.com, perplexity.ai, gemini.google.com and copilot.microsoft.com in the site's analytics. They are few but can convert well: Ahrefs reported in June 2025 that AI search brought 0.5% of its visitors and 12.1% of its sign-ups (one site's data, not a benchmark).

<a id="tools"></a>
## Tools (M-SEO-1)
Google Search Console (domain property via DNS), Bing Webmaster Tools (import from Search Console; also feeds several AI assistants via Bing), IndexNow for instant re-crawl on Bing/Yandex, PageSpeed Insights. After launch: `search-console-playbook.md`.

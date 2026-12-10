# Third parties: stop data leaving the site

**Principle.** Every request the browser makes to another domain sends at least the visitor's IP address (personal data: CJEU C-582/14 *Breyer*) plus user agent and referrer. Before consent, only what is *strictly necessary* for the service the user asked for may load. The best fix is not a consent prompt but **removing or self-hosting** the third party: no request, no consent, no policy paragraph, faster site.

Decision order for every third-party host found:
1. **Remove** it if it adds little (jQuery for one effect, icon CDNs, unused trackers).
2. **Self-host** it (fonts, JS/CSS libraries, images, icons).
3. **Load on click** (facade / two-click) for embeds the user explicitly wants to see.
4. **Consent-gate** it (`type="text/plain" data-consent="…"`) for analytics/marketing.
5. If it must load before consent (e.g. payment provider during checkout, self-hosted CMP), document it as necessary in the privacy policy.

<a id="audit"></a>
## Pre-consent network audit (the method from the video, automated)

`node scripts/audit-live.mjs <url>` opens a fresh browser, does not click anything and lists every third-party host contacted and every cookie/localStorage key created. Then it clicks "Reject" and checks nothing new fires, then "Accept all" in a clean context to produce the full list of services for the cookie policy. Every host in "Before any interaction" must be either removed or justified. Run it on the production URL too: hosting, tag managers and CMS plugins often add requests that are not in the repository.

Manual alternative: DevTools → Network → "Disable cache", tick "Preserve log", open the site in a private window, filter by `-domain:yourdomain.it`, and also check Application → Cookies / Local Storage.

<a id="fonts"></a>
## Fonts (TPR-01, TPR-02)

Loading `fonts.googleapis.com` / `fonts.gstatic.com` sends the visitor's IP to Google. The Landgericht München I (20 Jan 2022, 3 O 17493/20) awarded €100 damages for exactly this and held that legitimate interest does not apply because the fonts can be self-hosted. It triggered waves of claim letters in Germany; the same reasoning applies under the GDPR everywhere.

Fix, by stack:
- **Any site:** `node scripts/self-host-fonts.mjs "<Google Fonts URL>" --out public/fonts --url-prefix /fonts/`, replace the `<link>` (and `preconnect`) with `<link rel="stylesheet" href="/fonts/fonts.css">`, add `<link rel="preload" as="font" type="font/woff2" crossorigin>` for the main face.
- **Next.js:** `next/font/google` downloads fonts at build time and serves them from your domain, which is fine. Remove any manual `<link>` to Google.
- **Astro:** Fonts API / `@fontsource/*`; **Nuxt:** `@nuxt/fonts` (downloads and serves locally by default); **Vite/React/Vue/Svelte:** `@fontsource/<family>` or `@fontsource-variable/<family>`.
- **WordPress:** remove theme/plugin enqueues or use a "local Google Fonts" plugin (e.g. OMGF); check page builders (Elementor: *Load Google Fonts Locally*).
- Also check CSS `@import url(https://fonts.googleapis.com…)`, Google Maps and reCAPTCHA (they pull fonts too) and icon fonts (Font Awesome kit, Material Icons from Google).
- **Shopify:** theme fonts come from Shopify's own CDN (platform processor), which is acceptable; avoid adding Google `<link>`s in `theme.liquid`.
Other font services (Adobe Fonts/Typekit, Bunny Fonts): same issue: self-host if the licence allows (Adobe Fonts does **not** allow self-hosting: replace with an OFL font or obtain a web licence).

<a id="cdn"></a>
## Public CDNs and Gravatar (TPR-03, TPR-09)

jsDelivr, unpkg, cdnjs, code.jquery.com, ajax.googleapis.com, BootstrapCDN, Tailwind Play CDN (`cdn.tailwindcss.com` is for prototyping only), Font Awesome kits: download the exact version into the project (`npm i` + bundle, or copy the file to `/vendor/`) and serve it locally. Benefits: no IP transfer, no supply-chain risk, works with a strict CSP, usually faster (no extra DNS/TLS). Gravatar (WordPress comments) sends an MD5/SHA-256 hash of the e-mail to Automattic: disable avatars or use a local-avatar plugin.

<a id="embeds"></a>
## Video embeds (TPR-04)

YouTube "privacy-enhanced mode" (`youtube-nocookie.com`) defers cookies but still contacts Google on load and writes identifiers to localStorage/IndexedDB: it is **not** consent-free. Use a facade:
```html
<iframe data-consent="media" data-provider="YouTube (Google)"
        data-src="https://www.youtube-nocookie.com/embed/VIDEO_ID"
        title="Descrizione del video" width="560" height="315" allowfullscreen></iframe>
```
`placet-consent.js` shows a placeholder with "Carica il contenuto" (loads that video once) and "Consenti sempre" (stores consent for the *media* category). Use a **locally stored** thumbnail if you want an image in the placeholder; never hot-link `i.ytimg.com`. Self-hosting short videos (MP4/WebM with `preload="none"` and a poster) avoids the problem entirely. Vimeo: `?dnt=1` reduces tracking but still needs the facade.

<a id="maps"></a>
## Maps (TPR-05)

Best: a **static image** of the map (exported once, with attribution if required by the licence) linked to Google Maps/OpenStreetMap ("Apri in Google Maps"). Interactive map: facade with `data-consent="media"`. OpenStreetMap tiles still go to a third party (OSMF, UK): treat the same way, or self-host tiles (Protomaps/PMTiles). Also show the address as text: it is better for accessibility and SEO.

<a id="captcha"></a>
## CAPTCHA (TPR-06)

reCAPTCHA (v2/v3) analyses behaviour and device data and sends it to Google: several EU authorities consider it to require consent, which defeats its purpose. Prefer, in this order: honeypot field + time-to-submit check + server-side rate limiting; **ALTCHA** (open-source proof-of-work, self-hosted, no cookies); Friendly Captcha (EU). hCaptcha/Turnstile still send data to a third party.

<a id="social"></a>
## Social pixels and embeds (TPR-07)

Meta Pixel, TikTok Pixel, LinkedIn Insight, X/Pinterest tags, embedded posts/feeds: marketing → load only after consent (`data-consent="marketing"` or `media` for embedded posts). Replace "share" widgets with plain links (`https://www.facebook.com/sharer/sharer.php?u=…`, `https://wa.me/?text=…`, `mailto:`): zero scripts. Instagram feeds via third-party widgets (Elfsight, Smash Balloon cloud…) also leak data: facade or server-side rendering of the images.

<a id="chat"></a>
## Chat widgets (TPR-08)

Tawk.to, Intercom, Crisp, Tidio, HubSpot, Zendesk load heavy scripts and set identifiers on every page. Use a facade button ("Chatta con noi") that loads the widget only on click, after a short notice. A `https://wa.me/39XXXXXXXXXX` link is consent-free and lighter. If the chat is AI-powered see `ai-act.md`.

<a id="payments"></a>
## Payments (LIVE-15)

Stripe/PayPal scripts are needed to pay and for fraud prevention; loading them on the checkout page is necessary. Loading them on every page is a choice (Stripe recommends it for fraud signals): if you keep it, declare it in the privacy policy as fraud prevention (legitimate interest).

## Tag managers

Google Tag Manager itself is a Google request: gate the GTM container with consent too (or use Consent Mode *basic*, see `cookies-consent.md#gcm`). Server-side tagging still requires consent for the purposes it serves.

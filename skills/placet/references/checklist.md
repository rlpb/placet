# Check catalogue

Every check has a stable ID used by `scan.mjs` (S), `audit-live.mjs` (L) or verified by hand (M).
Severity: **P0** = blocker (legal exposure, data leaking before consent, site not indexable) · **P1** = important · **P2** = improvement.
"When" says to which sites the check applies; skip checks that do not apply and say so in the report.

## Third parties (data leaving the site before consent)

| ID | Sev | Check | When | How | Ref |
|---|---|---|---|---|---|
| TPR-01 | P0 | No Google Fonts from Google servers; fonts self-hosted | all | S L | third-parties.md#fonts |
| TPR-02 | P1 | No other remote font services (Adobe, Bunny…) | all | S L | third-parties.md#fonts |
| TPR-03, TPR-09 | P1 | No public CDNs for JS/CSS (jsDelivr, unpkg, cdnjs, jQuery CDN…); Gravatar removed | all | S L | third-parties.md#cdn |
| TPR-04 | P0 | Video embeds (YouTube incl. nocookie, Vimeo) load only after a click/consent | if videos | S L | third-parties.md#embeds |
| TPR-05 | P0 | Maps load only after consent, or static image + link | if maps | S L | third-parties.md#maps |
| TPR-06 | P1 | CAPTCHA is privacy-friendly (self-hosted proof-of-work/honeypot) or consented | if forms | S L | third-parties.md#captcha |
| TPR-07 | P0 | Social pixels/embeds load only after consent | if social | S L | third-parties.md#social |
| TPR-08 | P1 | Chat widgets load on click (facade) | if chat | S L | third-parties.md#chat |
| LIVE-01 | P1 | Every third-party host contacted before consent is identified and justified | all | L | third-parties.md#audit |
| LIVE-14 | P2 | Consent manager self-hosted when possible | if CMP | L | cookies-consent.md#banner |
| LIVE-15 | P2 | Payment scripts only where needed | e-commerce | L | third-parties.md#payments |

## Cookies and consent (Garante guidelines 10/06/2021, art. 122 Codice privacy)

| ID | Sev | Check | When | How | Ref |
|---|---|---|---|---|---|
| CKE-01 | P0 | Analytics/marketing tags blocked until opt-in | if tags | S L | cookies-consent.md#blocking |
| CKE-02 | P0 | A consent mechanism exists when non-technical tools are used | if tags | S | cookies-consent.md#banner |
| CKE-03 | P1 | Cookieless/self-hosted analytics meet Garante conditions, else consented | if analytics | S | cookies-consent.md#analytics |
| CKE-04 | P1 | Permanent footer link to reopen/withdraw choices | if banner | S | cookies-consent.md#banner |
| CKE-05 | P1 | Auto-blocking CMP really blocks (verify live) | if CMP | S | cookies-consent.md#blocking |
| LIVE-02 | P0 | No non-technical cookies/storage before consent | all | L | cookies-consent.md#blocking |
| LIVE-03 | P0 | Nothing fires after "Rifiuta" / X | if banner | L | cookies-consent.md#banner |
| LIVE-04 | P0 | Banner shown whenever non-technical tools exist | if tags | L | cookies-consent.md#banner |
| LIVE-05 | P0 | Banner has "X" (= refuse) and preferably "Rifiuta" | if banner | L | cookies-consent.md#banner |
| LIVE-06 | P0/P1 | Accept and Reject equal in size, weight and colour | if banner | L | cookies-consent.md#banner |
| LIVE-16 | P2 | Every service loaded after "Accept all" is listed in the cookie policy | if banner | L | cookies-consent.md#policy |
| M-CKE-1 | P1 | No cookie wall, no consent by scrolling, not re-asked before 6 months | if banner | M | cookies-consent.md#banner |
| M-CKE-2 | P1 | Google Consent Mode v2 configured (basic mode) if Google Ads/GA4 | if Google tags | M | cookies-consent.md#gcm |

## Privacy (GDPR, Codice privacy)

| ID | Sev | Check | When | How | Ref |
|---|---|---|---|---|---|
| PRV-01 | P0 | Privacy policy reachable from every page | all collecting data (incl. server logs) | S | privacy-gdpr.md#policy |
| PRV-02 | P1 | Cookie policy reachable from every page and from the banner | all | S | cookies-consent.md#policy |
| PRV-03 | P1 | Short notice + link next to every form | if forms | S | privacy-gdpr.md#forms |
| PRV-04 | P0 | No pre-ticked consent boxes; marketing consent separate and optional | if forms | S | privacy-gdpr.md#forms |
| PRV-05 | P1 | No placeholders/copied text in legal pages | all | S | privacy-gdpr.md#policy |
| PRV-06 | P2 | No `mailto:` forms | if forms | S | privacy-gdpr.md#forms |
| M-PRV-1 | P0 | Policy written from the real data map, not copied | all | M | privacy-gdpr.md#datamap |
| M-PRV-2 | P1 | Easy way to exercise rights and delete data/account | all | M | privacy-gdpr.md#rights |
| M-PRV-3 | P1 | DPAs (art. 28) with hosting, e-mail, form, newsletter providers | all | M | privacy-gdpr.md#processors |
| M-PRV-4 | P1 | Minors: parental consent under 14 where consent is the basis | if minors | M | privacy-gdpr.md#minors |
| M-PRV-5 | P2 | Records of processing, breach procedure (72 h) | businesses | M | privacy-gdpr.md#accountability |

## Business identity (Italy)

| ID | Sev | Check | When | How | Ref |
|---|---|---|---|---|---|
| BIZ-01 | P0 | P.IVA on the home page (footer) | every VAT-registered subject, even without online sales | S | business-info-it.md#piva |
| BIZ-02 | P0 | P.IVA passes the check-digit test | if P.IVA | S | business-info-it.md#piva |
| BIZ-03 | P1 | Real contact details (e-mail, phone, address) | businesses | S | business-info-it.md#contacts |
| BIZ-04 | P1 | Società: sede, Registro Imprese, REA, capitale versato, socio unico/liquidazione | società | S | business-info-it.md#company |
| M-BIZ-1 | P1 | Regulated professions: Ordine/Albo, number, professional title | professionals | M | business-info-it.md#professions |

## Consumer law and e-commerce (Codice del Consumo)

| ID | Sev | Check | When | How | Ref |
|---|---|---|---|---|---|
| CON-01 | P1 | No link to the closed EU ODR platform | all | S | consumer-ecommerce.md#odr |
| CON-02 | P0 | Withdrawal function "recedere dal contratto qui" (art. 54-bis) | B2C online contracts | S | consumer-ecommerce.md#withdrawal |
| CON-03 | P1 | Final button "ordine con obbligo di pagare" or equivalent | B2C | S M | consumer-ecommerce.md#checkout |
| CON-04 | P0 | Terms of sale + pre-contractual information | B2C | S | consumer-ecommerce.md#terms |
| CON-05 | P1 | Discounts show the lowest price of the previous 30 days | if discounts | S | consumer-ecommerce.md#prices |
| CON-06 | P2 | No fake urgency/scarcity, no dark patterns | all | S M | consumer-ecommerce.md#darkpatterns |
| CON-07 | P1 | No generic or unproven environmental claims | all | S | consumer-ecommerce.md#claims |
| CON-08 | P1 | Reviews genuine, verification method disclosed | if reviews | S | consumer-ecommerce.md#reviews |
| CON-09 | P1 | GPSR information on every product page | physical products | S M | consumer-ecommerce.md#gpsr |
| M-CON-1 | P0 | Total price incl. VAT and all extra costs before ordering; no pre-ticked add-ons | B2C | M | consumer-ecommerce.md#checkout |
| M-CON-2 | P1 | Claims and promises are true and provable | all | M | consumer-ecommerce.md#claims |

## Accessibility (EAA / D.Lgs. 82/2022, WCAG 2.2 AA)

| ID | Sev | Check | When | How | Ref |
|---|---|---|---|---|---|
| A11Y-01 | P1 | `<html lang>` set | all | S L | accessibility.md#lang |
| A11Y-02 | P1 | Alt text on every image (empty alt for decorative) | all | S L | accessibility.md#images |
| A11Y-03 | P1 | Every field has a label | if forms | S L | accessibility.md#forms |
| A11Y-04 | P1 | Zoom not disabled | all | S L | accessibility.md#zoom |
| A11Y-05 | P1 | Links/buttons have accessible names | all | S L | accessibility.md#names |
| A11Y-06 | P2 | Visible focus indicator | all | S | accessibility.md#focus |
| A11Y-07 | P2 | No positive tabindex | all | S | accessibility.md#keyboard |
| A11Y-08 | P2 | No autoplaying sound | if media | S | accessibility.md#media |
| A11Y-09 | P2 | One `<h1>`, logical headings | all | S L | accessibility.md#structure |
| A11Y-10 | P1 | Accessibility statement | EAA services, not micro-enterprises | S | accessibility.md#statement |
| LIVE-11 | P1/P2 | axe-core: no WCAG 2.2 A/AA violations (incl. contrast, target size) | all | L | accessibility.md |
| LIVE-10 | P1 | No horizontal scroll at 375 px | all | L | accessibility.md#reflow |

## Security (GDPR art. 32)

| ID | Sev | Check | When | How | Ref |
|---|---|---|---|---|---|
| LIVE-13 | P0 | HTTPS everywhere | all | L | security.md#https |
| LIVE-07 | P1 | http:// redirects (301/308) to https:// | all | L | security.md#https |
| SEC-01 | P1 | No mixed content | all | S L | security.md#https |
| SEC-02 | P0 | No secret keys in front-end code | all | S | security.md#secrets |
| SEC-07 | P0 | No `.env` in public folders | all | S | security.md#secrets |
| SEC-08 | P1 | `.env` in `.gitignore` | all | S | security.md#secrets |
| SEC-09 | P2 | Google API keys restricted | if Google APIs | S | security.md#secrets |
| SEC-03/04, LIVE-08 | P1/P2 | HSTS, CSP, nosniff, Referrer-Policy, Permissions-Policy, frame-ancestors | all | S L | security.md#headers |
| SEC-05/10 | P2/P1 | Valid `/.well-known/security.txt` | all | S L | security.md#securitytxt |
| SEC-06 | P2 | SRI on remaining third-party scripts | if any | S | security.md#sri |
| M-SEC-1 | P1 | Forms: server-side validation, rate limit/anti-spam, no data in URLs | if forms | M | security.md#forms |
| M-SEC-2 | P1 | Updates, backups, 2FA on hosting/CMS/registrar | all | M | security.md#operations |

## SEO

| ID | Sev | Check | When | How | Ref |
|---|---|---|---|---|---|
| SEO-07 / SEO-13 | P0 | Not blocked by robots.txt, no stray `noindex` | all | S L | seo.md#robots |
| SEO-01/02/14/15 | P1/P2 | Unique title (~60 chars) and meta description per page | all | S L | seo.md#titles |
| SEO-03 | P2 | Canonical URL | all | S L | seo.md#canonical |
| SEO-04 | P2 | Open Graph + og:image 1200×630 | all | S L | seo.md#social |
| SEO-05 | P2 | Favicon set + apple-touch-icon + manifest | all | S | seo.md#favicon |
| SEO-06/08/16 | P1/P2 | robots.txt and sitemap.xml, sitemap referenced | all | S L | seo.md#sitemap |
| SEO-09, LIVE-09 | P1 | Custom 404 returning status 404 | all | S L | seo.md#404 |
| SEO-10/11 | P2/P1 | Valid JSON-LD (Organization/LocalBusiness with vatID, Product…) | all | S | seo.md#schema |
| SEO-12 | P1 | Viewport meta / mobile-friendly | all | S | seo.md#mobile |
| M-SEO-1 | P1 | Search Console + Bing Webmaster Tools, sitemap submitted | all | M | seo.md#tools |
| SEO-17 | P2 | Every indexable page is linked from at least one other page (no orphans) | all | S | seo.md#internal-links |
| SEO-18 | P2 | Internal links use descriptive text, not "clicca qui" / "scopri di più" | all | S | seo.md#internal-links |
| M-SEO-2 | P1 | One page per service/product answering what buyers search (service + place, price, comparison) | businesses | M | seo.md#intent |
| M-SEO-3 | P2 | Content grouped around the core services; no off-topic pages written only for traffic | all | M | seo.md#focus |
| M-SEO-4 | P1 | No link schemes (bought links, link exchanges, automated links); paid links marked `rel="sponsored"`; local listings (Google, Bing, Apple) consistent with the footer | all | M | seo.md#links |
| M-SEO-5 | P2 | Facts stated plainly for AI answers; Bing Webmaster Tools set up; AI referrals measured | all | M | seo.md#ai-answers |

## Performance (Core Web Vitals, p75 of real users)

| ID | Sev | Check | Ref |
|---|---|---|---|
| PERF-01/02/06 | P1/P2 | Images ≤ ~200 KB, AVIF/WebP, responsive `srcset`; no huge videos | performance.md#images |
| PERF-03 | P2 | width/height or aspect-ratio on media (CLS ≤ 0.1) | performance.md#cls |
| PERF-04 | P2 | `font-display: swap`, woff2, preload main font | performance.md#fonts |
| PERF-05 | P2 | Scripts `defer`/`async` | performance.md#js |
| LIVE-12 | P2 | LCP ≤ 2.5 s (aim < 2 s), INP ≤ 200 ms | performance.md |

## AI, marketing, licences, UX

| ID | Sev | Check | When | Ref |
|---|---|---|---|---|
| AI-01 | P0 | Chatbot tells users it is an AI (AI Act art. 50, from 02/08/2026) | if AI chat | ai-act.md#chatbot |
| M-AI-1 | P1 | Deepfakes / AI text on matters of public interest labelled | if AI media | ai-act.md#content |
| MKT-01 | P1 | Newsletter: separate opt-in, double opt-in, unsubscribe in every e-mail, RFC 8058 headers | if newsletter | email-marketing.md |
| MKT-02 | P1 | E-mail open tracking: consent or a documented exemption, notice at sign-up, opt-out of tracking alone (Garante provv. 284/2026) | if newsletter | email-marketing.md#tracking-pixels |
| IP-01 | P2 | Font/image/icon/code licences allow the use | all | licenses-ip.md |
| UX-01 | P2 | Thank-you/confirmation page after forms | if forms | ux-conversion.md#thankyou |
| M-UX-1 | P2 | Clear CTA in the first screen; sticky mobile CTA that does not cover content | all | ux-conversion.md#cta |
| M-UX-2 | P1 | Form errors: inline, specific, announced, input kept | if forms | ux-conversion.md#forms |

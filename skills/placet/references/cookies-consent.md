# Cookies and consent

**Legal basis in Italy:** art. 122 Codice privacy (ePrivacy art. 5(3)) + GDPR consent rules + *Linee guida cookie e altri strumenti di tracciamento* of the Garante, 10 June 2021 (GU 9 July 2021, applicable since 10 January 2022). They apply to cookies **and** to any equivalent technique: localStorage/IndexedDB identifiers, pixels, fingerprinting.

Status check (Dec 2026): the EU "Digital Omnibus" proposal to move cookie rules into the GDPR (art. 88a/88b) is **not law**: the Council adopted its negotiating mandate only in October 2026 (and dropped the browser-signal obligation from its text), the Parliament had not yet voted its position. The rules below remain the reference. Re-check `sources.md` if more than 12 months have passed.

## What needs consent

| Category | Consent? | Examples |
|---|---|---|
| Technical / strictly necessary | No (information only) | session, cart, login, load balancing, language, storing the consent choice, security/anti-fraud |
| Analytics meeting the Garante conditions (see below) | No (treated as technical) | self-hosted Matomo configured accordingly |
| Analytics not meeting them | **Yes** | Google Analytics 4, Hotjar, Clarity, Mixpanel |
| Profiling / marketing | **Yes** | Meta Pixel, Google Ads, TikTok, LinkedIn, remarketing |
| Third-party content that tracks | **Yes** | YouTube, Vimeo, Google Maps, social embeds, chat widgets |

<a id="analytics"></a>
## Analytics without consent (Garante §7.2)

Analytics can be treated as technical only if **all** of these hold:
1. used only to produce **aggregate statistics**, for a **single site/app** (no cross-site tracking);
2. they do not allow direct identification of a single user ("single-out"): at least the **fourth component of the IPv4 address is masked** (equivalent measures for IPv6);
3. if run by a third party, the provider **does not combine** the data with other data and **does not pass** them to others.

Practical outcome:
- **Matomo self-hosted**: anonymise IP (≥ 2 bytes recommended), disable User-ID and cross-site features, no data sharing, short retention → can run without consent; still disclose it in the cookie policy.
- **Cookieless SaaS (Plausible, Umami Cloud, Fathom, Simple Analytics)**: no storage on the device, aggregate only; they still receive the IP → name them as processors in the privacy policy, prefer EU hosting. Commonly run without a banner; the conservative choice is to gate them too.
- **Google Analytics 4**: does not meet condition 3 (Google can use data for its own purposes) → **consent required**. The 2022 Garante decision (GA illegal because of US transfers) has been overtaken by the EU-US Data Privacy Framework (adequacy decision 10 July 2023, upheld by the General Court on 3 Sept 2025, case T-553/23; appeal C-703/25 P pending): transfers to Google LLC are covered while the DPF stands, but consent is still needed.

<a id="banner"></a>
## Banner requirements (Garante §7.1)

The first-layer banner must:
- appear on first visit and **block** every non-technical tool until a choice is made;
- have an **"X" top-right** that closes it and keeps the defaults = **refusal**, with the same visibility as the other buttons;
- offer **"Accetta"** (all) and a way to **choose granularly** (by category/provider); an explicit **"Rifiuta"** button is strongly recommended (EDPB, consistent enforcement across the EU);
- use **commands and characters of equal size, emphasis and colour**: no grey "reject" link next to a coloured "accept" button;
- briefly say that the site uses technical cookies and, with consent, other tools; link to the **extended cookie policy**;
- have granular choices **off by default** (opt-in), no pre-ticked boxes.

Not allowed: consent by **scrolling** or continuing to browse; **cookie walls** (access only if you accept) unless an equivalent alternative without tracking is offered; re-showing the banner **before 6 months** after a choice (unless processing changes significantly or the stored choice is lost); "legitimate interest" toggles for tracking; nudging copy ("Accetta e continua" vs "Gestisci opzioni avanzate").

Also required: a permanent link in every page footer, e.g. **"Preferenze cookie"**, to change or withdraw consent as easily as it was given; **recording** each choice (technical cookie/localStorage; optionally server log with random ID, timestamp, version and choices, never the IP in clear).

### Implementing with placet-consent (bundled)

Copy `assets/consent/placet-consent.js` and `.css` into the public folder (self-hosted: no third party). See `assets/consent/example.html`. It implements everything above, is ~7 KB gzipped, has no dependencies, supports a strict CSP (JSON config), Google Consent Mode v2, GPC, cookie deletion on withdrawal, embed placeholders, keyboard and screen-reader access. Customise colours via CSS variables but **keep one style for all three buttons**. Change `version` whenever you add a third party or purpose: the banner is shown again.

### Using an existing CMP instead

iubenda, Cookiebot, CookieYes, Usercentrics, OneTrust or the open-source *vanilla-cookieconsent* (self-host it) are fine if configured correctly: "reject" button enabled, X = reject, equal button styling, auto-blocking or manual blocking of every tag, consent log on. Verify with `audit-live.mjs`: default configurations often fail on equal prominence or let tags through.

<a id="blocking"></a>
## Blocking scripts until consent

```html
<!-- before: runs immediately -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXX"></script>
<!-- after: inert until the user accepts "analytics" -->
<script type="text/plain" data-consent="analytics" async src="https://www.googletagmanager.com/gtag/js?id=G-XXXX"></script>
<script type="text/plain" data-consent="analytics" src="/js/ga-init.js"></script>
```
For frameworks: render the tag only when `PlacetConsent.has('analytics')` is true, and listen to `document.addEventListener('placet:consent', e => …)`. Next.js: wrap `<Script>`/`@next/third-parties` components in a client component that checks consent. Never call `gtag('config')`, `fbq('init')` etc. outside a consent check.

<a id="gcm"></a>
## Google Consent Mode v2

Required by Google to keep using Ads audiences/remarketing for EEA traffic (parameters `ad_storage`, `ad_user_data`, `ad_personalization`, `analytics_storage`). Use **basic mode**: Google tags do not load at all before consent (no data sent). **Advanced mode** loads tags before consent and sends "cookieless pings" with IP and user agent, so data reach Google before consent; avoid it under the Garante's approach. `placet-consent.js` sets `default: denied` and sends `update` on every choice.

<a id="policy"></a>
## Cookie policy (extended notice)

Template: `assets/templates/cookie-policy.it.md`. It must list, for each tool: name/category, provider (with link to its policy), purpose, duration, whether data leave the EU, and how to change choices. Build the table from `audit-live.mjs` → "After Accept all: data map". Link it from the banner, from the footer of every page and from the privacy policy.

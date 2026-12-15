---
name: placet
description: Audits and fixes websites, especially ones built with AI or by non-experts, against EU and Italian rules, and improves security, accessibility and SEO. A support tool, not legal advice. Covers GDPR privacy policy, Garante cookie banner with real prior blocking, Google Fonts and every third-party request before consent, P.IVA and company data, consumer law (online withdrawal button art. 54-bis, checkout, discounts, reviews, green claims, GPSR), European Accessibility Act and WCAG 2.2, security headers and secrets, AI Act chatbot disclosure, SEO (technical, internal links, pages for buyers, local listings, visibility in AI answers) and Core Web Vitals. Use when building, reviewing, launching or fixing a website, landing page or online shop, or when the user mentions cookie banner, privacy or cookie policy, GDPR, Garante, partita IVA, "sito a norma", legal compliance, accessibility, security headers, SEO audit, or asks to make a site legal, safe or professional.
license: Apache-2.0. Complete terms in LICENSE.txt and DISCLAIMER.md
compatibility: Works with any agent that can read files. Scripts need Node.js 22+; audit-live.mjs also needs Playwright (npm i -D playwright) and optionally axe-core.
metadata:
  version: "1.2.1"
  last-verified: "2026-12-15"
  jurisdiction: "EU + Italy"
---

# placet: website checks and fixes for EU and Italian rules

*Placet* is Latin for "it is approved". This skill checks a website against EU and Italian rules, fixes the problems it can, and brings it to a sound technical standard: secure, accessible, fast and easy to find.

It is a support tool, **not legal advice and not a guarantee of compliance** (see `DISCLAIMER.md`). Never tell the user that the site "is compliant", "is legal" or "is safe": say which checks pass and which are open. Every report ends with the disclaimer below, and you recommend a professional for regulated or high-risk activities (health, finance, minors, special categories of data, large e-commerce).

## Golden rules

1. **Never invent facts.** P.IVA, company name, address, REA, PEC, DPO, prices, guarantees, certifications: use `{{PLACEHOLDERS}}` until the owner provides them, and list them under "Dati da fornire" in the report.
2. **Ask before changing the site.** The site may already be finished and online. Before you create a page, change the text, layout or design of an existing page, add, remove or change links or menu items, or edit any file, explain to the user in plain, non-technical words what you would change, where, and why, and wait for a clear yes. Put everything in one short numbered list they can approve whole or item by item ("all", "only 1 and 3", "none"); say for each item whether visitors will see a difference. Apply only what was approved. Without an answer, change nothing: deliver the report and the proposal. `PLACET-REPORT.md` is the only file you may write without asking.
3. **Write legal texts from the real data map** (what the code and the live audit show), never copy another site's policy.
4. **Remove or self-host before asking consent.** The best cookie banner is the one you don't need. Order: remove → self-host → load on click → consent-gate.
5. **Nothing non-essential runs before consent.** Prove it with `audit-live.mjs`, don't assume it.
6. **No dark patterns** in anything you build: equal Accept/Reject, no pre-ticked boxes, no fake urgency, no confirmshaming.
7. **Don't break the site.** Small, reviewable changes; run the build/tests after each group; keep the design, structure and existing pages intact unless the user approved a change.
8. **Dates matter.** Rules below are verified as of `last-verified`. If more than 12 months have passed, re-check the items marked ⏱ in `references/sources.md` with a web search when available, and say what you could not verify.
9. Reply to the user **in their language**; legal texts for Italian sites in Italian.
10. **No generic AI filler** in anything you write or design for the site (see "Writing and visuals").

## Workflow

### 0. Understand the project
Find the stack and where the final HTML is generated (`package.json`, framework config, layouts, CMS theme). See `references/stacks.md`. Identify the shared layout/footer: global fixes go there.

### 1. Profile (infer first, then ask once)
Infer from the code; ask the user **one compact message** only for what cannot be inferred:
- Who owns the site: private person, professional/sole trader with P.IVA, or company (società)? Regulated profession (Ordine/Albo)?
- Real identity data for the footer (P.IVA, sede, REA…), or permission to leave placeholders.
- Does it sell to consumers online (goods, services, bookings, subscriptions)? Physical products? Restaurant/hotel/tourism?
- Micro-enterprise (< 10 people and ≤ €2M turnover)? (EAA exemption)
- Newsletter, user accounts, AI chatbot, audience under 14?
- Production URL (for the live audit) and hosting.
If the user is not available, run the audit with the safest assumptions, state them at the top of the report, and stop there: no changes without their approval (golden rule 2).

### 2. Audit
```bash
node <skill-dir>/scripts/scan.mjs <project-dir> --out placet-scan.md          # static, zero dependencies
node <skill-dir>/scripts/audit-live.mjs <url> --out placet-live.md            # real browser: before consent, after reject, after accept
```
Run the live audit against a local dev/preview server (`npm run dev`, `npx serve dist`, `python -m http.server`) and, if it exists, the production URL. If Playwright is missing: `npm i -D playwright axe-core && npx playwright install chromium` (ask before installing in the user's project if they prefer; installing in a temp folder is fine). Each finding has an ID; look it up in `references/checklist.md` for severity, scope and the reference to read.

If the user asked only for an audit: stop here and deliver the report (step 6).

### 3. Plan
Group findings into: **P0** (fix now), **P1**, **P2**, **manual** (needs owner data or decisions). Skip checks that don't apply to the profile and say why.

Then ask for permission before touching anything (golden rule 2). Write the plan for a site owner who is not technical, one line per change: what will change, where, why it matters, and whether visitors will see it. For example:
```
1. Carico i caratteri del sito dal tuo server invece che da Google: il sito resta identico, ma non manda più dati a Google prima del consenso.
2. Aggiungo la pagina "Cookie policy" e il link nel footer: è obbligatoria perché usi Google Analytics.
3. Cambio il testo del link "clicca qui" in home in "Scopri i nostri servizi": aiuta Google e chi usa un lettore di schermo.
Posso procedere con tutto, solo con alcuni punti (dimmi quali) o con nessuno?
```
Apply only what the user approves; list the rest under "Still open" in the report. If new findings need further changes later, ask again.

### 4. Fix what was approved, in this order
Read the referenced file **before** fixing each area (they contain the exact rules and snippets).

| # | Area | Do | Reference |
|---|---|---|---|
| 1 | Data leaving before consent | Self-host fonts (`scripts/self-host-fonts.mjs`) and libraries; replace embeds/maps with facades; remove useless third parties; move secret API calls server-side | `third-parties.md`, `security.md#secrets` |
| 2 | Consent | If any non-technical tool remains: install `assets/consent/placet-consent.{js,css}` (or fix the existing CMP), gate every tag with `type="text/plain" data-consent="…"`, footer link "Preferenze cookie" | `cookies-consent.md` |
| 3 | Identity and legal pages | Footer with P.IVA/company data on every page; privacy policy and cookie policy from templates + data map; form notices; remove pre-ticked boxes; remove ODR link | `business-info-it.md`, `privacy-gdpr.md`, `assets/templates/` |
| 4 | Consumer law (if B2C) | Terms of sale, withdrawal page + "recedere dal contratto qui" function, checkout button and totals, 30-day price rule, reviews, claims, GPSR block | `consumer-ecommerce.md` |
| 5 | AI | Chatbot disclosure, AI media labels | `ai-act.md` |
| 6 | Security | HTTPS/redirects, headers config for the host, security.txt, `.gitignore` for `.env` | `security.md`, `assets/headers/` |
| 7 | Accessibility | lang, alt, labels, names, focus, zoom, contrast, keyboard; statement if EAA applies | `accessibility.md` |
| 8 | SEO | robots/noindex, titles/descriptions, canonical, OG, favicon set, sitemap, 404 with status 404, JSON-LD with `vatID`; internal links with descriptive text and no orphan pages; one page per service answering what buyers search | `seo.md` |
| 9 | Performance and UX | Hero image, AVIF/WebP, dimensions, defer scripts; CTA, form errors, thank-you page | `performance.md`, `ux-conversion.md` |
| 10 | Marketing, licences | Newsletter opt-in/unsubscribe, e-mail open tracking; asset licences | `email-marketing.md`, `licenses-ip.md` |

### 5. Verify
Re-run both audits until no P0 remains (or only P0s that need owner data). Run the project build/tests. Do the manual checks listed at the end of `scan.mjs` output (keyboard pass, contrast, final checkout button). Note anything you could not verify.

### 6. Report
Write `PLACET-REPORT.md` in the project (and summarise it in chat), in the user's language:
```markdown
# Placet report: <site>, <date>
Profile and assumptions: …
## Result: P0 x → 0 · P1 y → z · P2 …
## Fixed  (ID, what changed, files)
## Needs your input (Dati da fornire / decisions)   ← placeholders left, choices to make
## Still open and why
## Manual checks done / to do
## Next steps after launch   ← Search Console + Bing Webmaster Tools, sitemap, Google Business Profile + Bing Places + Apple Business, links only from real partners (seo.md#links), search-console-playbook.md in 2-3 months, renew security.txt yearly, re-run placet after adding any new service
---
Questo report è un aiuto, non una consulenza legale né una garanzia di conformità. Verifica le modifiche, fai controllare i testi legali da un professionista quando serve. Dettagli in DISCLAIMER.md della skill placet.
```

## Writing and visuals
Texts and graphics you produce for the site must read as written by the business, not by a model:
- Plain, specific sentences with real facts (who, where, prices, times). No slogans, no "Benvenuti nel nostro sito", no "soluzioni innovative a 360°", no "non solo X, ma Y", no strings of adjectives, no em-dash chains, no emojis in headings.
- Legal texts: short sentences, concrete data, no padding. If a fact is unknown, leave a `{{PLACEHOLDER}}`, never a plausible invention.
- Visuals: real photos of the business when available; otherwise simple typography and flat shapes. No generic AI scenes (glowing gradients, robots, holograms, fake smiling teams, fake product shots). Any realistic AI image of people/places/products must be labelled (`ai-act.md#content`) and must not misrepresent the product.
- Keep the owner's design and tone; improve it, don't replace it with a template look.

## Building a new site? Apply these defaults from the first commit
When the user asks you to build a new site, these defaults are part of building it, so don't wait for an audit. Before you start, tell them in one short message which pages and elements you will add beyond what they asked (privacy and cookie pages, footer data, 404…) and why, and go ahead once they agree:
- `<html lang>`, viewport without zoom lock, one `<h1>`, semantic landmarks, visible focus styles, contrast ≥ 4.5:1, labels on every field, alt text, skip link.
- Fonts self-hosted (or system fonts); no CDN links; no third-party embeds without facade; no analytics unless requested, and then gated with `placet-consent`.
- Shared footer with identity data placeholders + links: Privacy policy · Cookie policy · Preferenze cookie (+ Condizioni di vendita · Recedere dal contratto qui · Accessibilità for shops).
- Pages: privacy, cookie (from templates), 404 (status 404), thank-you (`noindex`), and for shops terms + withdrawal page.
- `robots.txt` with sitemap, `sitemap.xml`, canonical, unique title/description, OG image, favicon set, `LocalBusiness`/`Organization` JSON-LD.
- Security headers file for the target host, `security.txt`, secrets only server-side, forms with server validation + honeypot.
- Optimised hero image with dimensions, `defer` scripts, clear CTA in the first screen.
Then run `scan.mjs` before handing over.

## Reference map

| Topic | File |
|---|---|
| All checks, IDs, severity, scope | `references/checklist.md` |
| Fonts, CDNs, embeds, maps, captcha, pixels, chat, network audit | `references/third-parties.md` |
| Cookie rules (Garante), banner, analytics exemption, Consent Mode | `references/cookies-consent.md` |
| GDPR: data map, policy, forms, rights, processors, minors | `references/privacy-gdpr.md` |
| P.IVA, company data, professions, contacts | `references/business-info-it.md` |
| E-commerce and consumer law, withdrawal function, claims, reviews, GPSR | `references/consumer-ecommerce.md` |
| EAA / WCAG 2.2 | `references/accessibility.md` |
| HTTPS, headers, secrets, security.txt, operations | `references/security.md` |
| Technical SEO, AI search reality | `references/seo.md` |
| Core Web Vitals | `references/performance.md` |
| CTA, sticky CTA, form errors, thank-you, trust | `references/ux-conversion.md` |
| Newsletter, unsubscribe, open-tracking pixels, SPF/DKIM/DMARC | `references/email-marketing.md` |
| AI Act art. 50 | `references/ai-act.md` |
| Fonts, images, icons, code licences, image rights | `references/licenses-ip.md` |
| Post-launch long-query playbook (regex) | `references/search-console-playbook.md` |
| Per-platform how-to | `references/stacks.md` |
| Official sources and verification date | `references/sources.md` |

Assets: `assets/consent/` (banner + example), `assets/templates/` (privacy, cookie, footer, withdrawal page, accessibility statement, 404, robots, security.txt), `assets/headers/` (Netlify/Cloudflare, Vercel, nginx, Apache, Next.js).

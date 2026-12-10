# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2026-12-10

### Added
- E-mail open tracking (MKT-02): the Garante's guidelines on tracking pixels in e-mail (provv. n. 284 of 17 April 2026), with when consent is needed, the documented exemptions, the notice at sign-up and an opt-out of tracking alone.
- `DISCLAIMER.md` (Italian and English): support tool, no legal advice, no warranty, no liability to the extent permitted by law. Referenced in the README, the skill, every report and every template.
- `SKILL.md` workflow: profile → audit → prioritised fixes → verification → report; default rules for building new sites.
- `scan.mjs`: zero-dependency static audit with 79 checks (third parties, consent, privacy, Italian business data, consumer law, accessibility, security, SEO, performance, AI Act, licences).
- `audit-live.mjs`: Playwright audit of requests/cookies before consent, after Reject and after Accept all; banner prominence check; security headers; HTTPS redirect; robots/sitemap/security.txt; soft-404; mobile reflow; axe-core WCAG 2.2; lab LCP.
- `self-host-fonts.mjs`: Google Fonts to self-hosted woff2 + CSS.
- `placet-consent`: dependency-free consent banner built to the Garante 2021 guidelines (X = refuse, equal buttons, granular opt-in, withdrawal link, Consent Mode v2 basic, GPC, CSP-friendly config, embed placeholders).
- Italian templates: privacy policy, cookie policy, legal footer, withdrawal page with the art. 54-bis function, accessibility statement, 404, robots.txt, security.txt.
- Security header configs for Netlify/Cloudflare Pages, Vercel, nginx, Apache, Next.js.
- 17 reference guides with official sources verified on 2026-12-10.

[Unreleased]: https://github.com/rlpb/placet/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/rlpb/placet/releases/tag/v1.0.0

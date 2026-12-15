# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.2.1] - 2026-12-15

### Changed
- `SKILL.md` says that `PLACET-REPORT.md` is the only file the agent writes without asking.
- New cover image for the README and the social preview.

## [1.2.0] - 2026-12-15

### Changed
- The agent asks before it changes a site. It lists, in plain words, every page it would add and every change to existing pages, text, links, design or files, with the reason and whether visitors will see it, and applies only what the user approves. Without an answer it stops at the report. Building a new site starts with a short message about the extra pages it will add.

## [1.1.0] - 2026-12-15

### Added
- SEO-17: pages that no other page links to (orphans), for plain-HTML projects, with relative and clean URLs resolved.
- SEO-18: internal links whose text says nothing about where they go ("click here", "read more" and their Italian forms).
- `seo.md`: pages for people ready to act, internal links, topical focus, links from other sites and Google's link-spam rules, local listings on Google, Bing and Apple, and visibility in AI answers, each with its source and with correlation studies labelled as such. New manual checks M-SEO-2 to M-SEO-5.

### Changed
- Sources re-verified on 2026-12-15: Digital Omnibus still under negotiation, Apple Business Connect replaced by Apple Business, Bing Places moved to bing.com/forbusiness.
- A release is now made when `main` gets a version that has no release yet; the tag is created on that commit.
- The tagline names everything placet covers, not only the law.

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

[Unreleased]: https://github.com/rlpb/placet/compare/v1.2.1...HEAD
[1.2.1]: https://github.com/rlpb/placet/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/rlpb/placet/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/rlpb/placet/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/rlpb/placet/releases/tag/v1.0.0

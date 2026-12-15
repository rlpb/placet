<div align="center">

<img src="docs/hero.jpg" alt="placet, checks and fixes websites: law, privacy, security, accessibility, SEO. A flat illustration of a browser window with a large green check mark, a padlock and a cookie" width="820">

# placet

**Checks and fixes websites: law, privacy, security, accessibility, SEO.**
An Agent Skill for AI coding agents, for sites built with AI tools or by people who don't do this for a living.

[![CI](https://github.com/rlpb/placet/actions/workflows/ci.yml/badge.svg)](https://github.com/rlpb/placet/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/rlpb/placet?display_name=tag&sort=semver)](https://github.com/rlpb/placet/releases/latest)
[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-black.svg)](LICENSE)
[![Node 22+](https://img.shields.io/badge/node-22%2B-blue.svg)](package.json)
[![Sources verified 2026-12-15](https://img.shields.io/badge/sources%20verified-2026--12--15-lightgrey.svg)](skills/placet/references/sources.md)
[![Ko-fi](https://img.shields.io/badge/Ko--fi-support-FF5E5B?logo=kofi&logoColor=white)](https://ko-fi.com/rlpb_)

[Install](#install) · [What it checks](#what-it-checks) · [How it works](#how-the-agent-works) · [Limits](#what-placet-is-not) · [FAQ](#faq) · [Italiano](README.it.md)

</div>

---

> **placet is an aid, not a guarantee.** It is not legal advice, it does not
> certify compliance, and the authors accept no liability for its use. Read the
> [DISCLAIMER](DISCLAIMER.md) before using it.

## The problem

A site generated in an afternoon usually looks finished and is not. Google
Fonts load from Google before anyone has agreed to anything, something a German
court has already ordered a site owner to pay damages for. Analytics start on the first page view. The cookie
banner has an Accept button and no Reject. The VAT number, which Italian law
wants on the home page even when nothing is sold online, is missing. The
"withdraw from the contract here" button that Italian shops need since June
2026 does not exist. Nobody checked the contrast, the keyboard, the security
headers or whether `robots.txt` blocks the whole site.

Each of these is easy to fix once someone knows to look. placet is that
someone, written down: a checklist with official sources, two scripts that find
the problems in the code and in the running site, and drafts for what is
missing, so that the agent which built the site can also repair it.

## What it checks

| Area | Examples |
|---|---|
| Requests to other sites before consent | Google Fonts loaded from Google (LG München, 3 O 17493/20), public CDNs, YouTube including "nocookie", Google Maps, reCAPTCHA, pixels, chat widgets |
| Cookies | Scripts blocked until consent, "X" closes as a refusal, Accept and Reject look the same, choices off by default, footer link to change them (Garante guidelines, 10 June 2021) |
| Privacy | Privacy and cookie policy based on what the site actually does, short notice next to forms, no pre-ticked boxes, data deletion, minors |
| E-mail | Newsletter opt-in and unsubscribe, one-click unsubscribe headers, open-tracking pixels (Garante guidelines, 17 April 2026) |
| Business information (Italy) | P.IVA on the home page with check-digit validation (art. 35 DPR 633/1972), company data (art. 2250 c.c.), D.Lgs. 70/2003 |
| Consumer law | Online withdrawal function (art. 54-bis Codice del Consumo, from 19 June 2026), order button wording, lowest price of the last 30 days, reviews, environmental claims (D.Lgs. 30/2026), GPSR product data, removal of the closed ODR link |
| Accessibility | European Accessibility Act (D.Lgs. 82/2022), WCAG 2.2 AA with axe-core, keyboard use, contrast, labels |
| Security | HTTPS, security headers, secret keys in front-end code, `.env` files, security.txt |
| AI Act | Telling users they are talking to an AI chatbot (art. 50, from 2 August 2026) |
| SEO and performance | robots.txt and noindex mistakes, titles, canonical, Open Graph, sitemap, real 404 status, JSON-LD, Core Web Vitals, pages nothing links to, "click here" links, one page per service, honest links and local listings (Google, Bing, Apple), visibility in AI answers |

The full list, with IDs and priorities, is in
[`references/checklist.md`](skills/placet/references/checklist.md).

## Install

Any agent that supports skills (Claude Code, Codex, Cursor, GitHub Copilot,
Gemini CLI, OpenCode, Windsurf, Goose and others):

```bash
npx skills add rlpb/placet
# or, with the GitHub CLI:
gh skill install rlpb/placet placet
```

Claude Code, as a plugin:

```
/plugin marketplace add rlpb/placet
/plugin install placet@placet
```

Claude apps (claude.ai and desktop): download `placet-skill.zip` from the
[latest release](https://github.com/rlpb/placet/releases/latest) and upload it
in the Skills section of the settings. [SECURITY.md](SECURITY.md#verifying-a-download)
shows how to check that the zip was built here.

By hand: copy `skills/placet/` into your agent's skills folder, for example
`.claude/skills/` for Claude Code or `.agents/skills/` for Codex, Cursor,
Copilot and Gemini CLI. If your agent has no skill support, ask it to read
`skills/placet/SKILL.md` and follow it (see [`AGENTS.md`](AGENTS.md)).

The browser check needs Playwright, installed once:
`npm i -D playwright axe-core && npx playwright install chromium`.

## Usage

Ask the agent, for example:

- "Check this site against Italian and EU rules and fix what you can"
- "Build a landing page for my bakery in Rome" (placet applies its defaults while building)
- "Test the cookie banner on https://example.it"

The scripts also work on their own:

```bash
node skills/placet/scripts/scan.mjs ./my-site
node skills/placet/scripts/audit-live.mjs https://example.it
node skills/placet/scripts/self-host-fonts.mjs "https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap"
```

Both checks exit with code 2 when they find blocking issues, so they can run in CI.

## How the agent works

1. Works out the stack and the type of business, and asks only for what it
   can't find in the code: the real P.IVA, whether it sells online, the size of
   the business.
2. Runs both checks.
3. Asks before changing anything. It lists, in plain words, what it would
   change and why: a new page, different text, a new link, or a fix visitors
   won't notice. You answer all, some or none, and it applies only that.
4. Fixes what you approved in this order: requests to other sites, consent,
   business data and legal pages, consumer rules, AI, security, accessibility,
   SEO and performance.
5. Runs the checks again and the project's build.
6. Writes `PLACET-REPORT.md`: what changed, what needs the owner's data or
   decisions, what is still open.

It never invents legal or business data. Where data is missing it leaves a
placeholder and lists it in the report.

## What's inside

```
skills/placet/
├── SKILL.md                 instructions the agent follows
├── DISCLAIMER.md
├── scripts/
│   ├── scan.mjs             static check of the project files (no dependencies)
│   ├── audit-live.mjs       checks the running site in a browser: before consent, after Reject, after Accept
│   └── self-host-fonts.mjs  downloads Google Fonts so the site serves them itself
├── assets/
│   ├── consent/             cookie banner, about 7 KB gzipped, no dependencies
│   ├── templates/           Italian drafts: privacy and cookie policy, footer, withdrawal page, accessibility statement, 404, robots.txt, security.txt
│   └── headers/             security headers for Netlify/Cloudflare, Vercel, nginx, Apache, Next.js
└── references/              17 short guides with sources, read by the agent when needed
```

## What placet is not

- **Not a lawyer.** It applies published rules to what it can see in the code
  and in the browser. It cannot weigh a situation the rules don't describe, and
  it does not know what the site's owner actually does with the data.
- **Not a certificate.** A clean report means the checks found nothing, not that
  the site is compliant. placet never writes that a site is "compliant",
  "legal" or "safe", and its reports end by saying so.
- **Not finished law.** Rules and their interpretation change. Everything was
  verified on 2026-12-15, and the items most likely to move are marked in
  [`references/sources.md`](skills/placet/references/sources.md).
- **Not enough for regulated or high-risk activities.** Health, finance,
  gambling, minors, large-scale processing: those need a professional review.

## FAQ

**Does it work outside Italy?** The EU rules (GDPR, ePrivacy, consumer law,
accessibility, AI Act) apply across the EU. The Italian ones, such as the
business data, the withdrawal button and the Garante's guidelines, do not, and
other countries' national rules are not covered yet.

**Will it break my site?** It is built not to. It works on a finished site
without redesigning it, and it asks before it adds a page or changes pages,
text, links or design. It still changes code, so review the diff, then run the
build and the checks again before publishing.

**Does it send my code anywhere?** The scripts don't. Your agent sees the code
as it always does; placet adds nothing to that.

**Why is the cookie banner its own script instead of a service?** Because most
hosted banners load from a third-party server before consent, which is one of
the problems placet looks for.

## Security

Report a vulnerability privately through the repository's **Security** tab.
[SECURITY.md](SECURITY.md) explains what counts and how to verify a download.

## Development

```bash
npm ci
npx playwright install chromium
npm test
```

Corrections backed by an official source are the most useful contribution. See
[CONTRIBUTING.md](CONTRIBUTING.md).

## Support

placet is free and stays free. If it saved you time, you can buy me a coffee.

<div align="center">
<a href="https://ko-fi.com/rlpb_"><img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="Support this project on Ko-fi" height="36"></a>
</div>

## License

[Apache License 2.0](LICENSE), with the attribution notice in [NOTICE](NOTICE).
Use is subject to the [DISCLAIMER](DISCLAIMER.md).

<div align="center">
<sub>Keywords: GDPR website check · cookie banner Italy · Garante cookie guidelines · partita IVA sito web · European Accessibility Act · WCAG 2.2 · security headers · agent skill · Claude Code skill</sub>
</div>

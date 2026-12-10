# Instructions for AI coding agents

This repository contains **placet**, an Agent Skill. If your agent does not load skills automatically:

- When the user asks to build, review, launch or fix a website, or check it against legal requirements (GDPR, cookies, privacy policy, partita IVA, e-commerce rules, accessibility, security headers, SEO), read `skills/placet/SKILL.md` and follow its workflow.
- Resolve every relative path in that file from `skills/placet/`.
- Run the scripts with Node.js 22+: `node skills/placet/scripts/scan.mjs <dir>`, `node skills/placet/scripts/audit-live.mjs <url>`.

Working on this repository itself: run `npm test` before committing; keep `SKILL.md` under 500 lines; every check ID in `scripts/scan.mjs` must be documented in `references/checklist.md`; legal statements need an official source in `references/sources.md`.

placet is a support tool, not legal advice or a guarantee of compliance. Every report must say so (see `DISCLAIMER.md`).

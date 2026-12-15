# Contributing to placet

## What helps most
1. **Legal updates and corrections.** A rule changed, a date moved, a detail is wrong. Open an issue with the *Legal update* template and link the **official source** (Normattiva, Gazzetta Ufficiale, EUR-Lex, Garante, AgID, AGCM, MIMIT, court decision). Articles by law firms or blogs are useful context but not enough on their own.
2. **False positives and false negatives** of `scan.mjs` or `audit-live.mjs`. Include a minimal HTML snippet or a public URL and the expected result.
3. **Other EU countries.** Notes for another jurisdiction go in a separate file in `references/` (for example `jurisdiction-de.md`), never mixed into the Italian rules.

## Rules
- Keep `SKILL.md` under 500 lines. Details go in `references/`, which the agent reads only when needed.
- New scanner check: add the ID to the catalogue in `scan.mjs`, document it in `references/checklist.md`, add a fixture case and a test.
- Scripts use Node built-ins only. Playwright and axe-core stay optional.
- No advice that relies on dark patterns, and no wording that presents templates or reports as a guarantee of compliance (see `DISCLAIMER.md`).
- Plain, specific writing. No marketing phrasing.
- Update `references/sources.md` ("Last verified") and `CHANGELOG.md`.

## Getting set up

```bash
git clone https://github.com/rlpb/placet
cd placet
npm ci                           # Playwright and axe-core, for the browser tests only
npx playwright install chromium  # or use an installed Chrome or Edge
npm test
```

Node 22 or later. The scripts themselves use Node built-ins only.

## Running the tests

`npm test` runs the static scanner against fixtures with known problems, the
cookie banner in a real browser, the live audit against local pages that load
real trackers, the font downloader against a stand-in for Google Fonts, and the
consistency checks on the skill (specification, anchors, every check ID
documented).

The browser tests skip themselves when no browser can start. CI fails if any
test skipped, because a green run that never opened a page says nothing about
the banner.

CI also runs the checks shared by all my repositories (`guards.yml`): no
credentials, no personal paths, English outside the files that are Italian on
purpose, and one commit identity. They run again on the commit to be released
before a release is published.

To release, raise the version in `package.json`, `package-lock.json`,
`.claude-plugin/marketplace.json`, `SKILL.md` and the scripts, and add the
CHANGELOG entry. When that reaches `main`, the release workflow tests it,
creates the tag `v<version>` and publishes the zip.

By contributing you agree that your contribution is released under the Apache License 2.0 and covered by `DISCLAIMER.md`.

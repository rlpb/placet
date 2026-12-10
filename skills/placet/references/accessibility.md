# Accessibility

**Law.** European Accessibility Act (Dir. (UE) 2019/882), transposed by D.Lgs. 82/2022, applies since **28 June 2025** to e-commerce and other consumer services (banking, e-books, transport, electronic communications…). **Micro-enterprises providing services** (fewer than 10 people **and** annual turnover or balance sheet ≤ €2 million) are exempt. Supervisor for services: **AgID**, which adopted the *Linee Guida sull'accessibilità dei servizi* (March 2026) and runs a public complaint platform. Large private companies (average turnover > €500 million) are also under L. 4/2004 ("Legge Stanca", annual statement by 23 September). Technical standard: **EN 301 549 → WCAG 2.1 AA**; build to **WCAG 2.2 AA** (superset). Even when exempt, accessibility is cheap to do right during the build, improves SEO and conversion, and avoids complaints.

Tools: `audit-live.mjs` runs **axe-core** (WCAG 2.2 A/AA) and a 375 px reflow test; `scan.mjs` finds static issues. Automated tools catch ~30-40% of problems: always do the manual keyboard pass below.

<a id="lang"></a>
## Language (A11Y-01)
`<html lang="it">` (and `lang="en"` on English passages). Screen readers pick pronunciation from it.

<a id="images"></a>
## Images (A11Y-02)
Every `<img>` has `alt`. Informative image → describe its purpose ("Lo studio visto dall'ingresso"); image that is a link/button → describe the destination/action; decorative → `alt=""`. Never "image", "foto", file names, or keyword stuffing. Text in images: avoid; if unavoidable, repeat it in alt. Complex charts: short alt + text summary nearby. SVG icons: `aria-hidden="true"` when decorative, `<title>` or `aria-label` on the control when meaningful.

<a id="names"></a>
## Links and buttons (A11Y-05)
Icon-only controls need an accessible name: `<button aria-label="Apri il menu">`. Link text must make sense out of context (not "clicca qui"). Use `<button>` for actions and `<a href>` for navigation; never `<div onclick>`.

<a id="forms"></a>
## Forms (A11Y-03)
Visible `<label for>` for each field (placeholder is not a label); group radios/checkboxes in `<fieldset><legend>`; `autocomplete` tokens (`name`, `email`, `tel`, `street-address`, `postal-code`); required fields marked in text, not only by colour/asterisk; errors: see `ux-conversion.md#forms`.

<a id="zoom"></a><a id="reflow"></a>
## Zoom and reflow (A11Y-04, LIVE-10)
`<meta name="viewport" content="width=device-width, initial-scale=1">`, never `maximum-scale=1` or `user-scalable=no`. Content must work at 320 CSS px width and 200% zoom without horizontal scrolling (WCAG 1.4.10).

<a id="focus"></a><a id="keyboard"></a>
## Focus and keyboard (A11Y-06, A11Y-07)
Never remove outlines without a replacement: `:focus-visible { outline: 3px solid …; outline-offset: 2px; }`. Logical tab order (DOM order; no positive `tabindex`). Add a "Salta al contenuto" skip link. Menus, modals, accordions, carousels operable with keyboard; Esc closes dialogs; focus returns to the trigger. Sticky headers/footers/banners must not cover the focused element (WCAG 2.2 SC 2.4.11); use `scroll-padding`.

<a id="contrast"></a>
## Colour and contrast
Text ≥ **4.5:1** (≥ 3:1 for ≥ 24 px or ≥ 18.66 px bold), UI components and focus indicators ≥ 3:1. Don't convey information by colour alone (errors, required fields, links inside text → underline).

## Target size
Touch targets at least **24×24 CSS px** (WCAG 2.2 SC 2.5.8, AA); 44×44 recommended for primary actions.

<a id="structure"></a>
## Structure (A11Y-09)
One `<h1>` per page, headings in order (no skipping for styling), landmarks: `<header>`, `<nav>`, `<main>`, `<footer>`. Lists as lists, tables with `<th>`.

<a id="media"></a>
## Media and motion (A11Y-08)
Captions for videos with speech; no autoplay with sound; pause control for anything moving > 5 s; respect `prefers-reduced-motion`; nothing flashing > 3 times/s.

## Manual 5-minute pass
1. Unplug the mouse: Tab through the whole page and the checkout. Can you reach and operate everything, and always see where the focus is?
2. Zoom to 200% and resize to 320 px: anything cut off or overlapping?
3. Screen reader (NVDA on Windows, VoiceOver on Mac/iOS): headings list makes sense, form fields are announced with their label, errors are read.

<a id="statement"></a>
## Accessibility statement (A11Y-10)
Services covered by the EAA must publish information on how they meet the accessibility requirements (Annex V): description of the service, how requirements are met (standard used), known limitations, contact for feedback, how to complain to AgID. Template: `assets/templates/accessibility-statement.it.md`. Report only what was really tested.

**Overlays/widgets** ("accessibility toolbars" injected by a script) do not make a site compliant and often break assistive technologies; fix the code instead.

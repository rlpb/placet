# UX and conversion essentials

Not legal requirements, but what separates a real business site from a demo. None of them may be implemented with dark patterns (`consumer-ecommerce.md#darkpatterns`).

<a id="cta"></a>
## Calls to action (M-UX-1)
- **Above the fold:** in the first screen on mobile (≈ 375×650) and desktop the visitor understands what you offer, for whom, where, and sees **one primary action** (call, book, request a quote, buy). Specific verbs: "Prenota una visita", not "Scopri di più".
- **Sticky mobile CTA:** a bar with the primary action (e.g. phone + WhatsApp, or "Prenota") is effective on mobile if it: is ≤ ~64 px tall and respects `env(safe-area-inset-bottom)`; never covers content or the focused element (add the same bottom padding to the page and `scroll-padding-bottom`, WCAG 2.2 SC 2.4.11); does not overlap the cookie banner (hide it while the banner is shown); has tap targets ≥ 44 px and accessible names; is hidden when the on-screen keyboard is open in forms.
- One primary action per page; secondary actions visually secondary, except in the cookie banner, where all choices must look the same.

<a id="forms"></a>
## Form error states (M-UX-2)
- Validate on submit (and on blur for format errors), not on every keystroke.
- Message next to the field, specific and actionable ("Inserisci un'e-mail completa, es. nome@dominio.it"), linked with `aria-describedby`, field marked `aria-invalid="true"`; on submit with errors move focus to an error summary listing links to each field (WCAG 3.3.1, 3.3.3).
- Never clear what the user typed; indicate required fields in text; use correct `type`/`inputmode`/`autocomplete`.
- Disable double submission while sending; show success/failure clearly; server errors are explained in plain language with an alternative contact.

<a id="thankyou"></a>
## Thank-you / confirmation page (UX-01)
After a form or order: confirm what happened, what happens next and when ("Ti rispondiamo entro 1 giorno lavorativo"), a reference number, alternative contact, links to useful content. Mark it `noindex`. Conversion tracking on it fires **only with consent** (gated tags).

## Real contact details
Address, phone, e-mail visible (footer + contact page), opening hours, map as static image/link, `tel:`/`mailto:` links. See `business-info-it.md#contacts`.

## 404
Helpful and returning status 404: `seo.md#404`.

## Responsive breakpoints
Test at 320, 375, 414, 768, 1024, 1280, 1440+ px; fluid layout (CSS grid/flex, `clamp()` typography) rather than many fixed breakpoints; no horizontal scroll (LIVE-10); images and tables adapt; navigation usable with one thumb.

## Trust
Real photos of people and place (no stock "team"), verifiable reviews, clear prices or price ranges, response times, guarantees stated accurately, up-to-date copyright year, no broken links or "Lorem ipsum".

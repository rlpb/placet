# E-mail marketing and newsletters

<a id="signup"></a>
## Sign-up (MKT-01)
- **Consent required** for promotional e-mails (art. 130 Codice privacy): separate, **unticked** checkbox or a dedicated newsletter form; clear purpose ("newsletter con novità e offerte, circa 2 al mese").
- **Soft spam exception** (art. 130, c. 4): you may e-mail **existing customers** about **similar** products/services using the address they gave when buying, if they were informed and could object at collection and in every message.
- **Double opt-in**: confirmation e-mail with a link; keep proof (timestamp, IP hash/user agent, form version, text of the consent). Not mandatory by law in Italy but it is how you prove consent (art. 7.1 GDPR) and it keeps lists clean.
- No purchased or scraped lists. No consent bundled with contests or downloads unless clearly optional ("Scarica la guida" must not require newsletter consent).
- Minors: see `privacy-gdpr.md#minors`.

<a id="unsubscribe"></a>
## Unsubscribe in every message
- Visible **unsubscribe link** in every marketing e-mail, working without login, effective immediately (Gmail/Yahoo: within 48 hours / 2 days).
- **One-click unsubscribe headers** for bulk senders (Gmail and Yahoo requirements since 2024): `List-Unsubscribe: <https://…/unsubscribe?t=…>` + `List-Unsubscribe-Post: List-Unsubscribe=One-Click` (RFC 8058), both covered by the DKIM signature. Most providers (Brevo, Mailchimp, MailerLite, Klaviyo…) add them automatically: verify.
- Transactional e-mails (order confirmations, password resets) do not need unsubscribe links but must not carry advertising beyond the soft-spam rule.

<a id="tracking-pixels"></a>
## Open-tracking pixels (MKT-02)
The Garante's guidelines on tracking pixels in e-mail (provv. n. 284 of 17 April 2026, compliance period ended late October 2026, part of the Garante's inspection plan for the second half of 2026) treat a pixel as access to the recipient's device under art. 122 Codice privacy, so the cookie rules apply.
- **Consent is needed** when the pixel measures what one recipient does: per-person open tracking, resending to non-openers, changing frequency by engagement, building profiles. Ask before any pixel is used, ideally where the address is collected. For promotional e-mails it can sit in the same consent as the newsletter, if the request says so plainly and is not coercive.
- **No consent needed**, case by case and documented, when the pixel only yields aggregate open statistics and cannot single anyone out (the same pixel for the whole campaign, other technical data anonymised), when it is strictly necessary for a specific security measure such as authentication, or for service and institutional messages where proof that the message was seen matters (contract changes, security incidents, fraud alerts, deadlines). Transactional e-mails are not exempt as a class: the purpose decides.
- **Information first:** the sign-up form says that e-mails contain tracking and why, with a link to the full notice (layered notice allowed). For lists that already exist, the notice goes out with the next useful message.
- **Granular withdrawal:** the recipient can stop all e-mails or keep receiving them without tracking; a recognisable link or icon in every message leads to the preferences; refusing tracking must not degrade the service; keep a record of every choice.
- **Privacy by design:** identify recipients in the pixel URL with a random, non-sequential token stored apart from the address, never with the e-mail address itself.
- **How to check:** in the sending platform (Brevo, Mailchimp, MailerLite, Klaviyo and others), see whether open tracking is on and whether it can be switched off per contact or per campaign; if tracking is on and the sign-up form says nothing about it, flag MKT-02.

<a id="deliverability"></a>
## Deliverability and authentication
SPF, DKIM and DMARC on the sending domain (start DMARC at `p=none` with reports, then `quarantine`/`reject`); send from your domain, never `@gmail.com`; keep spam complaints below 0.1% (Gmail hard limit 0.3%); use a reputable provider with a DPA (`privacy-gdpr.md#processors`).

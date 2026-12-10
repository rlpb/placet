# Privacy (GDPR + Codice privacy)

Applies to any site that processes personal data, which means every site: server logs contain IP addresses. Businesses and professionals are fully in scope; purely personal/household sites are exempt (art. 2(2)(c) GDPR) only if they really are personal.

<a id="datamap"></a>
## 1. Build the data map first (never copy a policy)

A privacy policy copied from another site describes someone else's processing: it is inaccurate by definition and is the first thing a complaint will point at. Build it from facts:

| Source | Where to look |
|---|---|
| Forms (contact, quote, booking, newsletter, job applications) | markup + where the form submits (own API, Formspree, Netlify Forms, Google Forms, CMS plugin) |
| Accounts / login | auth provider (Supabase, Firebase, Auth0, Clerk, WordPress users) |
| Orders and payments | e-commerce platform, payment provider, shipping, invoicing |
| Analytics, marketing, embeds | `scan.mjs` + `audit-live.mjs` (after "Accept all") |
| Infrastructure | hosting, CDN, e-mail provider, backups, error tracking (Sentry…), logs |
| Communications | newsletter tool, CRM, WhatsApp Business |

For each item note: data, purpose, legal basis, retention, recipients (processors), country. That table *is* the privacy policy. Template: `assets/templates/privacy-policy.it.md`.

<a id="policy"></a>
## 2. Privacy policy (art. 13 GDPR)

Must contain: controller identity and contacts; DPO if appointed; purposes **and** legal basis for each; legitimate interest pursued (if used); recipients/categories of recipients; transfers outside the EU and safeguard (adequacy/DPF, SCC); retention period or criteria; rights (arts. 15-22), right to withdraw consent, right to complain to the Garante; whether providing data is mandatory and consequences; automated decision-making. Concise, plain language (art. 12), reachable in one click from every page (footer) and next to every form. Date it. No "Lorem ipsum", no `[COMPANY NAME]` left behind (PRV-05).

Legal bases in practice: answering a contact request → pre-contractual measures (6.1.b), **not** consent; order fulfilment → contract; invoices → legal obligation; newsletter/marketing → consent (art. 130 Codice privacy); analytics/marketing cookies → consent (art. 122); security logs → legitimate interest.

<a id="forms"></a>
## 3. Forms (PRV-03, PRV-04, PRV-06)

- Ask only what you need (data minimisation, art. 5.1.c): a contact form needs name, e-mail, message. Phone optional. Never tax code/date of birth "just in case".
- Next to the submit button: one sentence + link, e.g. *"Usiamo i tuoi dati solo per risponderti. [Informativa privacy]"*. **No mandatory "I consent to the processing" checkbox** for a contact form: the basis is the request itself, and a forced checkbox is not free consent. An optional "Ho letto l'informativa" acknowledgement is tolerated but adds nothing.
- Marketing/newsletter consent: **separate, optional, unticked** checkbox, never bundled with the request ("Voglio ricevere la newsletter con offerte"). Different purposes = different checkboxes (e.g. third-party marketing).
- No pre-ticked boxes anywhere (CJEU C-673/17 *Planet49*).
- Submit over HTTPS to your server or a processor with a DPA; never `action="mailto:"`; never put personal data in URL query strings (they end up in logs and analytics).
- Show a confirmation (thank-you page/message) and, for newsletters, send a double opt-in e-mail.
- Spam protection without third parties: see `third-parties.md#captcha`.

<a id="rights"></a>
## 4. Rights and data deletion (arts. 12-22)

Provide a simple channel (dedicated e-mail or form) and answer within **one month** (extendable by two for complex cases, with notice). If users have accounts, offer **self-service account deletion** in the account area (and delete or anonymise linked data, except what the law requires you to keep, e.g. invoices for 10 years). Define what happens to backups (overwritten within N days). Unsubscribe from marketing must be as easy as subscribing.

<a id="processors"></a>
## 5. Processors (art. 28)

Every provider that handles personal data on your behalf (hosting, e-mail, form backend, newsletter, CRM, analytics, payment platform when acting as processor) needs a **Data Processing Agreement**. Most SaaS have one in their terms (accept/download it and keep a copy). For providers outside the EEA check the transfer basis: DPF certification (dataprivacyframework.gov) or SCC.

<a id="minors"></a>
## 6. Minors

Italy: a minor who has turned **14** can consent alone to processing related to information-society services (art. 2-quinquies Codice privacy); below 14, consent must be given or authorised by the parent, with reasonable verification; the notice addressed to minors must be particularly clear. Applies when consent is the legal basis and the service is offered directly to minors (gaming, education, communities, newsletters for teenagers). Bills to raise the threshold (15-16) and the proposed EU "Kids Act" were still pending in Dec 2026: re-check before relying on 14. Sites not aimed at minors: state it in the policy and avoid collecting age-sensitive data.

<a id="accountability"></a>
## 7. Accountability

- **Records of processing (art. 30):** formally exempt under 250 employees only if processing is occasional, not risky and without special categories; any business with regular customer data or marketing should keep one (a spreadsheet is fine).
- **Data breach:** notify the Garante within **72 hours** unless unlikely to result in a risk; inform data subjects if high risk; keep an internal breach log (arts. 33-34).
- **Security measures** (art. 32): see `security.md`.
- **DPIA** only for high-risk processing (large-scale profiling, health data, systematic monitoring).
- **Special categories** (health, religion, etc., art. 9) through a website (e.g. medical booking forms) need explicit consent or another art. 9 basis, extra security and usually professional review: flag them to the user.

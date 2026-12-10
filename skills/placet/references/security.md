# Security

GDPR art. 32 requires "appropriate technical and organisational measures"; a breach caused by basic negligence (exposed keys, outdated CMS, no HTTPS) is both a GDPR violation and a business risk. Below: the baseline every site must meet.

<a id="https"></a>
## HTTPS (LIVE-13, LIVE-07, SEC-01)
Valid certificate (Let's Encrypt is fine), every `http://` URL redirects with **301/308** to `https://`, one canonical host (with or without `www`, redirect the other), no mixed content (all `src`/`href` of resources on `https://`, or relative). Then enable **HSTS**.

<a id="headers"></a>
## Security headers (SEC-03, SEC-04, LIVE-08)
Ready-to-use configs in `assets/headers/` (Netlify/Cloudflare `_headers`, `vercel.json`, nginx, Apache, Next.js).

| Header | Value | Why |
|---|---|---|
| Strict-Transport-Security | `max-age=63072000; includeSubDomains` | forces HTTPS. Add `preload` and submit to hstspreload.org only when every subdomain is on HTTPS |
| Content-Security-Policy | start from `default-src 'self'; … frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'` | limits XSS and data exfiltration; also documents which third parties exist. Deploy as `Content-Security-Policy-Report-Only` first, fix violations, then enforce. Add only the domains of services loaded after consent |
| X-Content-Type-Options | `nosniff` | prevents MIME sniffing |
| Referrer-Policy | `strict-origin-when-cross-origin` | does not leak full URLs (which may contain personal data) to other sites |
| Permissions-Policy | `camera=(), microphone=(), geolocation=(), payment=(), usb=()` (enable only what you use) | disables powerful APIs |
| X-Frame-Options | `SAMEORIGIN` (legacy; CSP `frame-ancestors` is the modern one) | clickjacking |
| Cross-Origin-Opener-Policy | `same-origin` | isolates the window from cross-origin popups |

Do **not** send `X-XSS-Protection: 1` (obsolete, can introduce vulnerabilities: send `0` or omit), `Expect-CT`, `Public-Key-Pins`, `Feature-Policy`. Remove `X-Powered-By` and version banners. Check the result with `audit-live.mjs` (and optionally securityheaders.com or Mozilla Observatory).

<a id="secrets"></a>
## Secrets (SEC-02, SEC-07, SEC-08, SEC-09)
Anything shipped to the browser is public. AI-generated sites often call paid APIs (OpenAI, Anthropic, Stripe secret, Supabase `service_role`, SMTP passwords) directly from front-end code: move these calls to a server function/API route, keep keys in environment variables on the server, and **rotate any key that was ever committed or deployed** (deleting the line is not enough: it stays in git history and in caches). Publishable keys (`pk_live_`, Supabase `anon` key with Row Level Security enabled, restricted Google Maps keys) may be public. `.env` must be in `.gitignore` and never inside `public/`, `static/`, `dist/`. Google API keys in the front-end: restrict by HTTP referrer and by API in Google Cloud console.

<a id="forms"></a>
## Forms and back-end (M-SEC-1)
Validate and sanitise on the **server** (client-side validation is UX only); escape output (XSS); parameterised queries (SQL injection); CSRF protection for cookie-based sessions; rate limiting + honeypot against spam; limit upload types/sizes and store uploads outside the web root; send form e-mails through an authenticated SMTP/API provider; never echo user input into e-mail headers. Cookies set by your app: `Secure; HttpOnly; SameSite=Lax` (or `Strict`).

<a id="securitytxt"></a>
## security.txt (SEC-05, SEC-10)
`/.well-known/security.txt` (RFC 9116) tells researchers how to report vulnerabilities. Required fields: `Contact:` and `Expires:` (less than one year ahead; renew it yearly). Template: `assets/templates/security.txt`.

<a id="sri"></a>
## Subresource Integrity (SEC-06)
Self-host libraries whenever possible. If a third-party script must stay (and is versioned, not dynamic), add `integrity="sha384-…" crossorigin="anonymous"`. SRI is not possible for scripts that change (GTM, analytics): one more reason to gate them.

<a id="operations"></a>
## Operations (M-SEC-2)
- 2FA on hosting, domain registrar, DNS, CMS admin, GitHub, e-mail.
- CMS (WordPress etc.): automatic minor updates, remove unused plugins/themes, no `admin`/`admin123` users, limit login attempts, change default login URL is optional, disable XML-RPC if unused, file editing off (`DISALLOW_FILE_EDIT`).
- Dependencies: `npm audit` / Dependabot / Renovate; lockfile committed.
- **Backups**: automatic, off-site, tested restore; retention aligned with the privacy policy.
- DNS e-mail security: SPF, DKIM, DMARC (`email-marketing.md#deliverability`), CAA record for the certificate authority.
- Logs: keep server logs only as long as needed (e.g. 30-90 days) and say so in the privacy policy.
- Incident plan: who to call, how to restore, how to assess the 72-hour breach notification.

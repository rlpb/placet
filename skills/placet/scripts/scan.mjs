#!/usr/bin/env node
/**
 * placet scan — static audit of a website project (zero dependencies, Node >= 18).
 *
 *   node scan.mjs [dir] [--json] [--out report.md] [--no-fail] [--include-build]
 *
 * Finds legal/privacy/security/accessibility/SEO problems in source files and
 * prints a prioritised report. Check IDs match references/checklist.md.
 * Exit code: 0 = no P0, 2 = at least one P0 (use --no-fail to always exit 0), 1 = error.
 *
 * Static analysis cannot see what really happens in the browser: always pair it
 * with audit-live.mjs against a running copy of the site.
 */
import fs from 'node:fs';
import path from 'node:path';

const VERSION = '1.1.0';

// ---------------------------------------------------------------- CLI
const argv = process.argv.slice(2);
if (argv.includes('--help') || argv.includes('-h')) {
  console.log(`placet scan ${VERSION}
Usage: node scan.mjs [dir] [options]
  --json            print JSON instead of Markdown
  --out <file>      also write the report to <file>
  --no-fail         exit 0 even when P0 issues are found
  --include-build   also scan build output folders (dist, build, out, .output)
  --max-files <n>   stop after n files (default 20000)`);
  process.exit(0);
}
const flag = (n) => argv.includes(n);
const opt = (n, d) => { const i = argv.indexOf(n); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const positional = argv.filter((a, i) => !a.startsWith('--') && !(i > 0 && ['--out', '--max-files'].includes(argv[i - 1])));
const ROOT = path.resolve(positional[0] || '.');
const AS_JSON = flag('--json');
const OUT = opt('--out', null);
const NO_FAIL = flag('--no-fail');
const INCLUDE_BUILD = flag('--include-build');
const MAX_FILES = Number(opt('--max-files', 20000));

if (!fs.existsSync(ROOT) || !fs.statSync(ROOT).isDirectory()) {
  console.error(`placet: "${ROOT}" is not a directory`);
  process.exit(1);
}

// ---------------------------------------------------------------- catalogue
// severity: P0 = blocker (legal risk / data leak / not indexable), P1 = important, P2 = improvement
const C = {
  'TPR-01': ['P0', 'Google Fonts loaded from Google servers (visitor IP sent to Google without consent)', 'third-parties.md#fonts'],
  'TPR-02': ['P1', 'Web fonts loaded from a third-party font service', 'third-parties.md#fonts'],
  'TPR-03': ['P1', 'Library loaded from a public CDN (visitor IP sent to a third party)', 'third-parties.md#cdn'],
  'TPR-04': ['P0', 'Video embed loads before consent (YouTube/Vimeo set identifiers even in "nocookie" mode)', 'third-parties.md#embeds'],
  'TPR-05': ['P0', 'Map embed/API loads before consent', 'third-parties.md#maps'],
  'TPR-06': ['P1', 'Third-party CAPTCHA (sends data to the provider)', 'third-parties.md#captcha'],
  'TPR-07': ['P0', 'Social pixel/embed loads before consent', 'third-parties.md#social'],
  'TPR-08': ['P1', 'Third-party chat widget', 'third-parties.md#chat'],
  'TPR-09': ['P1', 'Gravatar (sends a hash of the visitor e-mail to a third party)', 'third-parties.md#cdn'],
  'CKE-01': ['P0', 'Analytics/marketing tag not blocked until consent', 'cookies-consent.md#blocking'],
  'CKE-02': ['P0', 'Trackers found but no consent mechanism detected', 'cookies-consent.md#banner'],
  'CKE-03': ['P1', 'Self-hosted or cookieless analytics: verify Garante conditions or block until consent', 'cookies-consent.md#analytics'],
  'CKE-04': ['P1', 'No permanent link to reopen/withdraw cookie choices', 'cookies-consent.md#banner'],
  'CKE-05': ['P1', 'Consent mechanism present but analytics/marketing tags may load before consent — verify with audit-live', 'cookies-consent.md#blocking'],
  'PRV-01': ['P0', 'No privacy policy link found', 'privacy-gdpr.md#policy'],
  'PRV-02': ['P1', 'No cookie policy link found', 'cookies-consent.md#policy'],
  'PRV-03': ['P1', 'Form collects personal data without a privacy notice link', 'privacy-gdpr.md#forms'],
  'PRV-04': ['P0', 'Pre-ticked consent/marketing checkbox', 'privacy-gdpr.md#forms'],
  'PRV-05': ['P1', 'Placeholder or template text left in a legal page', 'privacy-gdpr.md#policy'],
  'PRV-06': ['P2', 'Form posts via mailto: (unreliable, exposes address, no confirmation)', 'privacy-gdpr.md#forms'],
  'BIZ-01': ['P0', 'Partita IVA not found on the homepage (mandatory for every VAT-registered business site)', 'business-info-it.md#piva'],
  'BIZ-02': ['P0', 'Partita IVA with invalid check digit', 'business-info-it.md#piva'],
  'BIZ-03': ['P1', 'No real contact details found (e-mail / phone / address)', 'business-info-it.md#contacts'],
  'BIZ-04': ['P1', 'Company (società) data incomplete: REA / Registro Imprese / capitale sociale', 'business-info-it.md#company'],
  'CON-01': ['P1', 'Link to the EU ODR platform: it was shut down on 20 July 2025 — remove it', 'consumer-ecommerce.md#odr'],
  'CON-02': ['P0', 'E-commerce without the online withdrawal function "recedere dal contratto qui" (art. 54-bis Codice del Consumo, from 19 June 2026)', 'consumer-ecommerce.md#withdrawal'],
  'CON-03': ['P1', 'Order button wording not found ("ordine con obbligo di pagare" or equivalent) — verify checkout', 'consumer-ecommerce.md#checkout'],
  'CON-04': ['P0', 'E-commerce without terms and conditions of sale', 'consumer-ecommerce.md#terms'],
  'CON-05': ['P1', 'Discounted/struck-through prices: previous price must be the lowest of the last 30 days', 'consumer-ecommerce.md#prices'],
  'CON-06': ['P2', 'Urgency/scarcity claims: must be true and provable', 'consumer-ecommerce.md#darkpatterns'],
  'CON-07': ['P1', 'Environmental claim: generic green claims are banned without proof (D.Lgs. 30/2026, from 27 Sept 2026)', 'consumer-ecommerce.md#claims'],
  'CON-08': ['P1', 'Reviews/testimonials shown: disclose how authenticity is verified; never invent them', 'consumer-ecommerce.md#reviews'],
  'CON-09': ['P1', 'Physical products sold online: GPSR safety information required on each product page', 'consumer-ecommerce.md#gpsr'],
  'A11Y-01': ['P1', '<html> without lang attribute', 'accessibility.md#lang'],
  'A11Y-02': ['P1', 'Image without alt attribute', 'accessibility.md#images'],
  'A11Y-03': ['P1', 'Form field without an accessible label', 'accessibility.md#forms'],
  'A11Y-04': ['P1', 'Viewport meta disables zoom', 'accessibility.md#zoom'],
  'A11Y-05': ['P1', 'Link or button without accessible text', 'accessibility.md#names'],
  'A11Y-06': ['P2', 'Focus outline removed without a :focus-visible replacement', 'accessibility.md#focus'],
  'A11Y-07': ['P2', 'Positive tabindex breaks keyboard order', 'accessibility.md#keyboard'],
  'A11Y-08': ['P2', 'Autoplaying media without muted', 'accessibility.md#media'],
  'A11Y-09': ['P2', 'Page without exactly one <h1>', 'accessibility.md#structure'],
  'A11Y-10': ['P1', 'No accessibility statement (required for e-commerce/services not run by micro-enterprises)', 'accessibility.md#statement'],
  'SEC-01': ['P1', 'Resource loaded over plain http:// (mixed content)', 'security.md#https'],
  'SEC-02': ['P0', 'Secret key exposed in front-end code', 'security.md#secrets'],
  'SEC-03': ['P1', 'No security headers configured in the project', 'security.md#headers'],
  'SEC-04': ['P2', 'Some recommended security headers are missing', 'security.md#headers'],
  'SEC-05': ['P2', 'No /.well-known/security.txt', 'security.md#securitytxt'],
  'SEC-06': ['P2', 'Third-party script without Subresource Integrity', 'security.md#sri'],
  'SEC-07': ['P0', '.env file inside a publicly served folder', 'security.md#secrets'],
  'SEC-08': ['P1', '.env not listed in .gitignore', 'security.md#secrets'],
  'SEC-09': ['P2', 'Google API key in front-end: make sure it is restricted', 'security.md#secrets'],
  'SEC-10': ['P1', 'security.txt expired or missing required fields', 'security.md#securitytxt'],
  'SEO-01': ['P1', 'Missing <title>', 'seo.md#titles'],
  'SEO-02': ['P1', 'Missing meta description', 'seo.md#titles'],
  'SEO-03': ['P2', 'No canonical URL', 'seo.md#canonical'],
  'SEO-04': ['P2', 'No Open Graph tags / image', 'seo.md#social'],
  'SEO-05': ['P2', 'No favicon / apple-touch-icon', 'seo.md#favicon'],
  'SEO-06': ['P1', 'No robots.txt', 'seo.md#robots'],
  'SEO-07': ['P0', 'robots.txt blocks the whole site', 'seo.md#robots'],
  'SEO-08': ['P1', 'No sitemap.xml (or generator)', 'seo.md#sitemap'],
  'SEO-09': ['P1', 'No custom 404 page', 'seo.md#404'],
  'SEO-10': ['P2', 'No structured data (JSON-LD)', 'seo.md#schema'],
  'SEO-11': ['P1', 'Invalid JSON-LD', 'seo.md#schema'],
  'SEO-12': ['P1', 'No viewport meta tag', 'seo.md#mobile'],
  'SEO-13': ['P0', 'noindex on a page that should be indexed', 'seo.md#robots'],
  'SEO-14': ['P2', '<title> longer than ~60 characters', 'seo.md#titles'],
  'SEO-15': ['P2', 'Duplicate <title> across pages', 'seo.md#titles'],
  'SEO-16': ['P2', 'robots.txt does not reference the sitemap', 'seo.md#sitemap'],
  'SEO-17': ['P2', 'Page that no other page links to (orphan)', 'seo.md#internal-links'],
  'SEO-18': ['P2', 'Internal link with generic text ("clicca qui", "scopri di più")', 'seo.md#internal-links'],
  'PERF-01': ['P1', 'Very large image file (> 400 KB)', 'performance.md#images'],
  'PERF-02': ['P2', 'Heavy JPEG/PNG: convert to AVIF/WebP', 'performance.md#images'],
  'PERF-03': ['P2', 'Image without width/height (layout shift)', 'performance.md#cls'],
  'PERF-04': ['P2', '@font-face without font-display', 'performance.md#fonts'],
  'PERF-05': ['P2', 'Render-blocking script in <head>', 'performance.md#js'],
  'PERF-06': ['P2', 'Large video file in the project (> 5 MB)', 'performance.md#images'],
  'AI-01': ['P0', 'Chatbot/AI assistant: users must be told they are talking to an AI (AI Act art. 50, from 2 Aug 2026)', 'ai-act.md#chatbot'],
  'MKT-01': ['P1', 'Newsletter/marketing sign-up: separate unticked consent, double opt-in, unsubscribe', 'email-marketing.md#signup'],
  'IP-01': ['P2', 'Font files in the project: verify the licence allows web embedding', 'licenses-ip.md#fonts'],
  'UX-01': ['P2', 'Forms found but no thank-you / confirmation page', 'ux-conversion.md#thankyou']
};

// ---------------------------------------------------------------- file walk
const SKIP_DIRS = new Set(['node_modules', '.git', '.svn', '.hg', '.next', '.nuxt', '.svelte-kit', '.astro', '.vercel',
  '.netlify', '.cache', '.parcel-cache', '.turbo', 'coverage', 'vendor', '.idea', '.vscode', '__pycache__',
  '.claude', '.agents', '.codex', '.cursor', '.gemini', '.windsurf', '.github', 'tmp', '.tmp']);
const BUILD_DIRS = new Set(['dist', 'build', 'out', '.output', '_site', 'public_html_build']);
const TEXT_EXT = new Set(['.html', '.htm', '.php', '.astro', '.vue', '.svelte', '.jsx', '.tsx', '.js', '.mjs', '.cjs', '.ts',
  '.mts', '.css', '.scss', '.sass', '.less', '.md', '.mdx', '.liquid', '.njk', '.hbs', '.handlebars', '.twig', '.erb',
  '.ejs', '.pug', '.json', '.xml', '.txt', '.toml', '.yaml', '.yml', '.conf', '.webmanifest']);
const MARKUP_EXT = new Set(['.html', '.htm', '.php', '.astro', '.vue', '.svelte', '.jsx', '.tsx', '.liquid', '.njk',
  '.hbs', '.handlebars', '.twig', '.erb', '.ejs', '.mdx', '.md']);
const IMG_EXT = new Set(['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.tif', '.tiff', '.webp', '.avif']);
const VIDEO_EXT = new Set(['.mp4', '.webm', '.mov', '.m4v']);
const FONT_EXT = new Set(['.woff2', '.woff', '.ttf', '.otf', '.eot']);
const DOC_NAMES = /^(readme|changelog|contributing|license|licence|code_of_conduct|security)(\.|$)/i;
const SPECIAL_NAMES = new Set(['_headers', '_redirects', '.htaccess', 'robots.txt', 'security.txt', '.gitignore', '.env']);

const files = [];
const binaries = [];
const everything = [];
let truncated = false;
(function walk(dir, depth) {
  if (files.length >= MAX_FILES) { truncated = true; return; }
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isSymbolicLink()) continue;
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name)) continue;
      if (!INCLUDE_BUILD && depth > 0 && BUILD_DIRS.has(e.name)) continue;
      if (full.split(path.sep).join('/').includes('skills/placet')) continue;
      walk(full, depth + 1);
      continue;
    }
    if (!e.isFile()) continue;
    everything.push(full);
    const ext = path.extname(e.name).toLowerCase();
    let size = 0;
    try { size = fs.statSync(full).size; } catch { continue; }
    if (IMG_EXT.has(ext) || VIDEO_EXT.has(ext) || FONT_EXT.has(ext)) { binaries.push({ full, ext, size }); continue; }
    const isEnv = /^\.env(\..+)?$/.test(e.name) && !/\.(example|sample|template|dist)$/.test(e.name);
    if (TEXT_EXT.has(ext) || SPECIAL_NAMES.has(e.name) || isEnv || /^nginx.*\.conf$/.test(e.name)) {
      if (size > 3 * 1024 * 1024) continue;
      files.push({ full, ext, size, name: e.name, isEnv });
      if (files.length >= MAX_FILES) { truncated = true; return; }
    }
  }
})(ROOT, 0);

const rel = (f) => path.relative(ROOT, f).split(path.sep).join('/') || path.basename(f);
const read = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };

// line lookup
function lineIndex(text) {
  const idx = [0];
  for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) idx.push(i + 1);
  return (pos) => { let lo = 0, hi = idx.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (idx[m] <= pos) lo = m; else hi = m - 1; } return lo + 1; };
}
// blank out HTML comments keeping offsets/newlines
const stripComments = (t) => t.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '));

// read a tag starting at `start` ('<'), honouring quotes and {} (JSX)
function readTag(text, start) {
  let i = start + 1, quote = null, brace = 0;
  for (; i < text.length && i - start < 6000; i++) {
    const ch = text[i];
    if (quote) { if (ch === quote) quote = null; continue; }
    if (ch === '"' || ch === "'" || ch === '`') { quote = ch; continue; }
    if (ch === '{') { brace++; continue; }
    if (ch === '}') { brace = Math.max(0, brace - 1); continue; }
    if (ch === '>' && brace === 0) return text.slice(start, i + 1);
  }
  return text.slice(start, Math.min(text.length, start + 300));
}
function* tags(text, name) {
  const re = new RegExp(`<${name}(?=[\\s>/])`, 'gi');
  let m;
  while ((m = re.exec(text))) yield { index: m.index, tag: readTag(text, m.index) };
}
const attr = (tag, a) => {
  const m = tag.match(new RegExp(`\\s${a}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|\\{([^}]*)\\}|([^\\s>]+))`, 'i'));
  return m ? (m[1] ?? m[2] ?? m[3] ?? m[4] ?? '') : null;
};
const hasAttr = (tag, a) => new RegExp(`\\s${a}(\\s*=|[\\s/>])`, 'i').test(tag);

// ---------------------------------------------------------------- findings
const findings = [];
function add(id, file, pos, text, evidence, note) {
  const f = { id, severity: C[id][0], title: C[id][1], ref: C[id][2] };
  if (file) f.file = rel(file);
  if (file && typeof pos === 'number' && text) f.line = lineIndex(text)(pos);
  if (evidence) f.evidence = evidence.replace(/\s+/g, ' ').trim().slice(0, 160);
  if (note) f.note = note;
  findings.push(f);
}

// ---------------------------------------------------------------- project signals
const corpus = files.filter((f) => !DOC_NAMES.test(f.name)).map((f) => ({ ...f, text: read(f.full) }));
const markup = corpus.filter((f) => MARKUP_EXT.has(f.ext));
const codeAndMarkup = corpus.filter((f) => MARKUP_EXT.has(f.ext) || ['.js', '.mjs', '.cjs', '.ts', '.mts', '.css', '.scss', '.sass', '.less'].includes(f.ext));
const anyText = (re) => corpus.some((f) => re.test(f.text));
const anyMarkup = (re) => markup.some((f) => re.test(f.text));

let pkg = {};
try { pkg = JSON.parse(read(path.join(ROOT, 'package.json')) || '{}'); } catch { /* not node */ }
const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
const stack = [];
if (deps.next) stack.push('Next.js');
if (deps.astro) stack.push('Astro');
if (deps.nuxt) stack.push('Nuxt');
if (deps['@sveltejs/kit']) stack.push('SvelteKit');
if (deps.gatsby) stack.push('Gatsby');
if (deps['@11ty/eleventy']) stack.push('Eleventy');
if (deps['@remix-run/react'] || deps['react-router']) stack.push('React Router/Remix');
if (deps.vite && !stack.length) stack.push('Vite');
if (deps.react && !stack.length) stack.push('React');
if (deps.vue && !stack.length) stack.push('Vue');
if (corpus.some((f) => f.name === 'style.css' && /Theme Name:/i.test(f.text))) stack.push('WordPress theme');
if (corpus.some((f) => /(^|\/)layout\/theme\.liquid$/.test(rel(f.full)))) stack.push('Shopify theme');
if (corpus.some((f) => /^(hugo|config)\.(toml|ya?ml)$/.test(f.name) && /baseURL/i.test(f.text))) stack.push('Hugo');
if (corpus.some((f) => f.name === '_config.yml')) stack.push('Jekyll');
if (!stack.length && markup.some((f) => f.ext === '.php')) stack.push('PHP');
if (!stack.length) stack.push('Static HTML');
const isNext = stack.includes('Next.js');

const CMP_RE = /(iubenda|cookiebot|consent\.cookiebot|cookieyes|cdn-cookieyes|vanilla-cookieconsent|orestbida|cookieconsent|klaro|placet-consent|complianz|usercentrics|onetrust|cookielaw\.org|axeptio|didomi|termly|osano|borlabs|cookie-script\.com|consentmanager|tarteaucitron|cookiefirst|cookiehub|data-consent=|data-cookieconsent|data-category=)/i;
const hasCMP = anyText(CMP_RE);
const AUTOBLOCK_RE = /(data-blockingmode\s*=\s*["']auto|autoblocking|_iub\.cs\.api|cookieyes|usercentrics|onetrust|cookie-script\.com|complianz)/i;
const hasAutoBlock = anyText(AUTOBLOCK_RE);
const ECOM_RE = /(aggiungi al carrello|add to cart|add-to-cart|carrello|checkout|woocommerce|shopify|snipcart|js\.stripe\.com|stripe\.com\/v3|checkout\.stripe|paypal\.com\/sdk|buy now|acquista ora|compra ora|data-product-id|"@type"\s*:\s*"Product")/i;
const isEcom = anyMarkup(ECOM_RE) || anyText(/(woocommerce|@shopify|snipcart|stripe|medusa|saleor|commerce\.js)/i) && anyMarkup(/(carrello|cart|checkout|acquista|buy)/i);

// ---------------------------------------------------------------- third-party URL rules
const GATED_ATTR_RE = /\s(data-consent|data-category|data-cookieconsent|data-cookieblock-src|data-cmplz-src|data-iub-purposes|data-src|data-blocked|data-suppressedsrc|data-service)\s*=|type\s*=\s*["']text\/plain["']|class\s*=\s*["'][^"']*(_iub_cs_activate|cmplz-|optanon-category)/i;
function enclosingTag(text, idx) {
  const lt = text.lastIndexOf('<', idx);
  if (lt < 0) return '';
  const gt = text.indexOf('>', lt);
  if (gt !== -1 && gt < idx) return ''; // URL is in text/script body, not inside a tag
  return readTag(text, lt);
}
function enclosingScriptOpen(text, idx) {
  const open = text.lastIndexOf('<script', idx);
  if (open < 0) return '';
  const close = text.lastIndexOf('</script', idx);
  if (close > open) return '';
  return readTag(text, open);
}
function isGated(text, idx) {
  const t = enclosingTag(text, idx);
  if (t && GATED_ATTR_RE.test(t)) return true;
  if (t) {
    // inside an attribute whose name starts with data- (e.g. data-src="https://...")
    const before = text.slice(Math.max(0, idx - 40), idx);
    if (/data-[\w-]+\s*=\s*["']?[^"'\s]*$/.test(before)) return true;
  }
  const s = enclosingScriptOpen(text, idx);
  if (s && GATED_ATTR_RE.test(s)) return true;
  return false;
}
const URL_RULES = [
  { id: 'TPR-01', re: /fonts\.(googleapis|gstatic)\.com/g, gate: false },
  { id: 'TPR-02', re: /(use\.typekit\.net|p\.typekit\.net|fonts\.bunny\.net|fast\.fonts\.net|cloud\.typography\.com|fonts\.adobe\.com)/g, gate: false },
  { id: 'TPR-03', re: /(cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|code\.jquery\.com|ajax\.googleapis\.com|(stackpath|maxcdn)\.bootstrapcdn\.com|cdn\.tailwindcss\.com|kit\.fontawesome\.com|use\.fontawesome\.com|esm\.sh\/|cdn\.skypack\.dev)/g, gate: false },
  { id: 'TPR-04', re: /(youtube(-nocookie)?\.com\/(embed|iframe_api)|player\.vimeo\.com|fast\.wistia\.(com|net)|player\.twitch\.tv)/g, gate: true },
  { id: 'TPR-05', re: /(google\.[a-z.]{2,6}\/maps\/embed|maps\.googleapis\.com|maps\.google\.[a-z.]{2,6}\/maps\?|api\.mapbox\.com|tile\.openstreetmap\.org|api\.maptiler\.com)/g, gate: true },
  { id: 'TPR-06', re: /(google\.com\/recaptcha|gstatic\.com\/recaptcha|recaptcha\.net|js\.hcaptcha\.com|challenges\.cloudflare\.com\/turnstile)/g, gate: true },
  { id: 'TPR-07', re: /(connect\.facebook\.net|facebook\.com\/tr\?|platform\.twitter\.com|platform\.x\.com|instagram\.com\/embed|www\.tiktok\.com\/embed|analytics\.tiktok\.com|platform\.linkedin\.com|snap\.licdn\.com|static\.ads-twitter\.com|ct\.pinterest\.com|s\.pinimg\.com\/ct|sc-static\.net\/scevent)/g, gate: true },
  { id: 'TPR-08', re: /(embed\.tawk\.to|widget\.intercom\.io|js\.intercomcdn\.com|client\.crisp\.chat|js\.hs-scripts\.com|static\.zdassets\.com|code\.tidio\.co|apps\.elfsight\.com|cdn\.livechatinc\.com|js\.driftt\.com|cdn\.botpress\.cloud|widget\.voiceflow\.com|www\.chatbase\.co\/embed)/g, gate: true },
  { id: 'TPR-09', re: /(secure\.)?gravatar\.com\/avatar/g, gate: false },
  { id: 'CKE-01', re: /(googletagmanager\.com\/(gtag\/js|gtm\.js|ns\.html)|google-analytics\.com\/(analytics|ga|urchin)\.js|www\.google-analytics\.com\/g\/collect|static\.hotjar\.com|script\.hotjar\.com|www\.clarity\.ms\/tag|cdn\.segment\.com|cdn\.mxpnl\.com|cdn\.amplitude\.com|bat\.bing\.com|googleadservices\.com|doubleclick\.net)/g, gate: true },
  { id: 'CKE-03', re: /(plausible\.io\/js|cloud\.umami\.is|cdn\.usefathom\.com|scripts\.simpleanalyticscdn\.com|_paq\.push|matomo\.js|piwik\.js|cdn\.matomo\.cloud)/g, gate: true }
];
const trackerHits = [];
for (const f of codeAndMarkup) {
  const text = MARKUP_EXT.has(f.ext) ? stripComments(f.text) : f.text;
  for (const rule of URL_RULES) {
    rule.re.lastIndex = 0;
    let m, count = 0;
    while ((m = rule.re.exec(text)) && count < 20) {
      count++;
      if (rule.gate && isGated(text, m.index)) continue;
      let id = rule.id;
      if (id === 'CKE-01') {
        trackerHits.push(f);
        if (hasCMP && hasAutoBlock) id = 'CKE-05';
      }
      if (['TPR-04', 'TPR-05', 'TPR-07'].includes(id)) trackerHits.push(f);
      const ctx = text.slice(Math.max(0, m.index - 60), m.index + 80);
      add(id, f.full, m.index, text, ctx);
    }
  }
}
// inline gtag/fbq calls not gated
for (const f of codeAndMarkup) {
  const text = MARKUP_EXT.has(f.ext) ? stripComments(f.text) : f.text;
  const re = /\b(gtag\(\s*['"]config['"]|fbq\(\s*['"]init['"]|ttq\.load\(|clarity\(\s*['"]|hj\(\s*['"])/g;
  let m;
  while ((m = re.exec(text))) {
    if (MARKUP_EXT.has(f.ext) && isGated(text, m.index)) continue;
    trackerHits.push(f);
    add(hasCMP && hasAutoBlock ? 'CKE-05' : 'CKE-01', f.full, m.index, text, text.slice(Math.max(0, m.index - 40), m.index + 60),
      MARKUP_EXT.has(f.ext) ? undefined : 'Called from JS: make sure this code only runs after consent (e.g. inside a consent callback).');
  }
}
// tracking SDKs imported from npm (typical of AI-built React/Next/Vue apps)
const SDK_RULES = [
  [/^(react-ga4?|react-gtm-module|@analytics\/google-analytics|vue-gtag|vue-gtag-next|nuxt-gtag|@nuxtjs\/google-analytics|@nuxtjs\/gtm|gatsby-plugin-google-gtag|posthog-js|posthog-js\/react|mixpanel-browser|@segment\/analytics-next|@amplitude\/analytics-browser|@hotjar\/browser|react-hotjar|@microsoft\/clarity|react-facebook-pixel|@bettercart\/react-facebook-pixel|react-tiktok-pixel|react-linkedin-insight)$/, 'CKE-01'],
  [/^(react-youtube|react-player|react-player\/youtube|vue-youtube|@u-wave\/react-vimeo|react-vimeo)$/, 'TPR-04'],
  [/^(@react-google-maps\/api|@vis\.gl\/react-google-maps|google-map-react|react-google-maps|@googlemaps\/js-api-loader|vue3-google-map)$/, 'TPR-05'],
  [/^(react-google-recaptcha|react-google-recaptcha-v3|vue-recaptcha|@hcaptcha\/react-hcaptcha)$/, 'TPR-06'],
  [/^(@vercel\/analytics|@vercel\/analytics\/react|@vercel\/analytics\/next|next-plausible|@plausible-analytics\/tracker|@netlify\/plugin-analytics)$/, 'CKE-03']
];
const NEXT_TP = { GoogleAnalytics: 'CKE-01', GoogleTagManager: 'CKE-01', sendGAEvent: 'CKE-01', sendGTMEvent: 'CKE-01', YouTubeEmbed: 'TPR-04', GoogleMapsEmbed: 'TPR-05' };
for (const f of corpus.filter((x) => ['.js', '.mjs', '.cjs', '.ts', '.mts', '.jsx', '.tsx', '.vue', '.svelte', '.astro'].includes(x.ext))) {
  const re = /(?:import\s+(?:type\s+)?([\s\S]*?)\s+from\s+|import\s*\(\s*|require\s*\(\s*)['"]([^'"]+)['"]/g;
  let m;
  while ((m = re.exec(f.text))) {
    const mod = m[2];
    const note = 'Imported as an npm SDK: initialise/render it only after consent (check PlacetConsent.has(...) or your CMP callback).';
    if (mod === '@next/third-parties/google') {
      for (const [name, id] of Object.entries(NEXT_TP)) if (new RegExp(`\\b${name}\\b`).test(m[1] || '')) {
        const finalId = id === 'CKE-01' && hasCMP ? 'CKE-05' : id;
        if (id === 'CKE-01') trackerHits.push(f);
        add(finalId, f.full, m.index, f.text, `${name} from ${mod}`, note);
      }
      continue;
    }
    for (const [rx, id] of SDK_RULES) {
      if (!rx.test(mod)) continue;
      let finalId = id;
      if (id === 'CKE-01') { trackerHits.push(f); if (hasCMP) finalId = 'CKE-05'; }
      add(finalId, f.full, m.index, f.text, `import ${mod}`, id === 'CKE-03' ? 'Cookieless analytics: may run without consent only if aggregate and not shared; list the provider in the privacy policy.' : note);
    }
  }
}
if (trackerHits.length && !hasCMP) add('CKE-02', null, null, null, null, `Trackers found in ${new Set(trackerHits.map((f) => rel(f.full))).size} file(s), no consent manager detected.`);
const PREFS_RE = /(data-consent-open|#cookie-preferences|preferenze cookie|cookie preferences|cookie settings|impostazioni (dei )?cookie|rivedi le tue scelte|gestisci (i )?cookie|manage cookies|iubenda-cs-preferences-link|Cookiebot\.renew|showPreferences|showSettings|show-preferencesModal|cky-banner-element|cmplz-manage-consent|termly-display-preferences|Didomi\.preferences)/i;
if (hasCMP && !anyText(PREFS_RE)) add('CKE-04');

// ---------------------------------------------------------------- privacy & policies
const PRIVACY_LINK_RE = /(privacy[-_ ]?policy|informativa[-_ ]?(sulla[-_ ])?privacy|\/privacy\b|datenschutz|politica de privacidad|iubenda\.com\/privacy-policy)/i;
const COOKIE_LINK_RE = /(cookie[-_ ]?policy|informativa[-_ ]?(sui[-_ ])?cookie|\/cookie(s)?\b|iubenda\.com\/privacy-policy\/\d+\/cookie-policy)/i;
if (markup.length && !anyMarkup(PRIVACY_LINK_RE)) add('PRV-01');
if (markup.length && !anyMarkup(COOKIE_LINK_RE)) add('PRV-02', null, null, null, null, trackerHits.length ? 'Trackers are present: a cookie policy is mandatory.' : undefined);

let formCount = 0;
for (const f of markup) {
  const text = stripComments(f.text);
  const formRe = /<form\b[\s\S]*?<\/form>/gi;
  let m;
  while ((m = formRe.exec(text))) {
    const form = m[0];
    const personal = /type\s*=\s*["']?(email|tel)|name\s*=\s*["'{]?[^"'\s>]*(email|mail|phone|telefono|tel|nome|name|cognome|surname)/i.test(form);
    if (!personal) continue;
    formCount++;
    if (!/(privacy|informativa|datenschutz|data protection)/i.test(form)) add('PRV-03', f.full, m.index, text, form.slice(0, 120));
    const open = readTag(form, 0);
    if (/action\s*=\s*["']mailto:/i.test(open)) add('PRV-06', f.full, m.index, text, open);
    if (/action\s*=\s*["']http:\/\//i.test(open)) add('SEC-01', f.full, m.index, text, open, 'Form submits over plain HTTP.');
  }
  for (const { index, tag } of tags(text, 'input')) {
    if (!/type\s*=\s*["']?checkbox/i.test(tag)) continue;
    const literallyChecked = /\s(checked|defaultChecked)(\s*=\s*("checked"|'checked'|"true"|\{\s*true\s*\}))?(?=[\s/>])/.test(tag) && !/checked\s*=\s*\{\s*(false|[a-z_$][\w$.]*)\s*\}/i.test(tag);
    if (!literallyChecked) continue;
    const near = tag + text.slice(index + tag.length, index + tag.length + 300);
    if (/(privacy|consens|newsletter|marketing|accett|consent|agree|promo|offert|comunicazioni|terze parti|profilazione)/i.test(near)) add('PRV-04', f.full, index, text, tag);
  }
}
const LEGAL_FILE_RE = /(privacy|cookie|termini|terms|condizioni|legal|note-legali|imprint|recesso|withdrawal|accessibilit)/i;
for (const f of markup) {
  if (!LEGAL_FILE_RE.test(rel(f.full))) continue;
  const m = f.text.match(/(lorem ipsum|\[(nome|ragione sociale|indirizzo|company|your company|azienda|partita iva|p\.?\s?iva|email|data)[^\]]{0,30}\]|\{\{\s*[A-Z_]{3,}\s*\}\}|your company name|nome azienda|XXXXXXXX)/i);
  if (m) add('PRV-05', f.full, m.index, f.text, m[0]);
}

// ---------------------------------------------------------------- business identity (Italy)
function validPIVA(n) {
  if (!/^\d{11}$/.test(n)) return false;
  let s = 0;
  for (let i = 0; i < 10; i++) {
    let d = n.charCodeAt(i) - 48;
    if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9; }
    s += d;
  }
  return (10 - (s % 10)) % 10 === n.charCodeAt(10) - 48;
}
const HOME_RE = /(^|\/)(index\.(html?|php|astro|vue|svelte|jsx|tsx|liquid|njk|hbs|md|mdx)|page\.(tsx|jsx|js)|\+page\.svelte|front-page\.php|home\.(php|html|astro|vue|tsx|jsx)|theme\.liquid)$/i;
const GLOBAL_RE = /(footer|layout|base|_app|_document|app\.(vue|svelte|tsx|jsx)|default\.(html|vue|astro|njk|hbs)|header|partials?\/|includes?\/|shell|main-layout|site)/i;
const PIVA_RE = /(p\.?\s?iva|partita\s+iva|vat(\s+(no\.?|number|id|nr\.?))?|c\.?\s?f\.?\s*(e|\/|-)\s*p\.?\s?iva)\s*[:.#°ºn]*\s*(it)?\s?(\d{11})\b/gi;
let pivaHome = false, pivaAnywhere = false;
for (const f of markup) {
  const text = f.text;
  PIVA_RE.lastIndex = 0;
  let m;
  while ((m = PIVA_RE.exec(text))) {
    pivaAnywhere = true;
    const r = rel(f.full);
    if (HOME_RE.test(r) || GLOBAL_RE.test(r)) pivaHome = true;
    if (!validPIVA(m[6])) add('BIZ-02', f.full, m.index, text, m[0]);
  }
  if (/(p\.?\s?iva|partita\s+iva)/i.test(text) && /\{\{?\s*[^}]*(piva|vat|partita)/i.test(text)) {
    pivaAnywhere = true;
    if (HOME_RE.test(rel(f.full)) || GLOBAL_RE.test(rel(f.full))) pivaHome = true;
  }
}
if (markup.length && !pivaHome) add('BIZ-01', null, null, null, null, pivaAnywhere
  ? 'A P.IVA exists on some page but not on the homepage/footer: art. 35 DPR 633/1972 requires it on the home page.'
  : 'If the site belongs to a VAT-registered business or professional, add the P.IVA to the footer of every page (at least the home page).');
if (markup.length && !anyMarkup(/(mailto:|tel:|\b[\w.+-]+@[\w-]+\.[\w.]+\b|\+39[\s\d]{6,}|\bvia\s+[A-ZÀ-Ú][\w'À-ú]+)/i)) add('BIZ-03');
const companyFile = markup.find((f) => (HOME_RE.test(rel(f.full)) || GLOBAL_RE.test(rel(f.full))) && /\b(s\.?r\.?l\.?s?|s\.?p\.?a\.?|s\.?a\.?s\.?|s\.?n\.?c\.?|società (a responsabilità|per azioni|in accomandita|in nome))\b/i.test(f.text));
if (companyFile) {
  const missing = [];
  if (!anyMarkup(/\bREA\b/)) missing.push('REA');
  if (!anyMarkup(/registro (delle )?imprese/i)) missing.push('Registro Imprese');
  if (/\b(s\.?r\.?l|s\.?p\.?a|s\.?a\.?p\.?a)/i.test(companyFile.text) && !anyMarkup(/capitale sociale/i)) missing.push('capitale sociale');
  if (missing.length) add('BIZ-04', companyFile.full, null, null, null, `Missing: ${missing.join(', ')} (art. 2250 c.c.).`);
}

// ---------------------------------------------------------------- consumer law
for (const f of markup) {
  const m = f.text.match(/(ec\.europa\.eu\/consumers\/odr|piattaforma\s+(europea\s+)?(odr|di risoluzione online)|online dispute resolution|consumer-redress\.ec\.europa\.eu)/i);
  if (m) add('CON-01', f.full, m.index, f.text, m[0]);
}
if (isEcom) {
  if (!anyText(/(recedere dal contratto qui|recedi dal contratto qui|withdraw from (the )?contract here|vom vertrag zurücktreten|data-withdrawal-function)/i)) add('CON-02');
  if (!anyText(/(ordine con obbligo di pagare|order with obligation to pay|zahlungspflichtig bestellen|paga ora|acquista ora|compra ora|conferma e paga|pay now|buy now|place order and pay)/i)) add('CON-03', null, null, null, null, 'If checkout is hosted (Shopify, Stripe Checkout…), verify the final button there.');
  if (!anyMarkup(/(termini|condizioni (generali )?di vendita|terms (and|&) conditions|terms of sale|\/terms|\/termini|cgv)/i)) add('CON-04');
  add('CON-09', null, null, null, null, 'Each product page must show manufacturer (and EU responsible person) name + postal/electronic address, product identifiers and picture, warnings/safety info (Reg. UE 2023/988, art. 19).');
  if (!anyMarkup(/accessibilit/i)) add('A11Y-10', null, null, null, null, 'Exempt only if the business is a micro-enterprise (< 10 people and ≤ €2M turnover/balance sheet).');
}
for (const f of markup) {
  const text = stripComments(f.text);
  let m = text.match(/(<(del|s)\b[^>]*>[^<]{0,40}(€|eur|\d+[.,]\d{2})|line-through[^;]{0,80}(€|price|prezzo)|class\s*=\s*["'][^"']*(price--old|old-price|prezzo-barrato|compare-at|was-price|regular-price))/i);
  if (m) add('CON-05', f.full, m.index, text, m[0]);
  const plain = text.replace(/<[^>]*>/g, ' ');
  m = plain.match(/(solo \d+ (pezzi |posti )?rimast|only \d+ left|offerta scade|scade tra|ultimi pezzi|ultime ore|affrettati|hurry|selling fast|\d+ persone stanno guardando|\d+ people are (viewing|looking))/i);
  if (m) add('CON-06', f.full, null, null, m[0]);
  m = plain.match(/\b(eco[- ]?friendly|ecosostenibil\w*|sostenibile al 100|100% sostenibile|carbon[- ]neutral|climate[- ]neutral|neutral[ei] (per il|dal punto di vista del) clima|impatto zero|a impatto ambientale (zero|nullo)|net[- ]zero|zero emissioni|rispettos[oa] dell'ambiente|amic[oa] dell'ambiente|biodegradabil\w+|compostabil\w+|green (product|choice|packaging)|prodott[oi] green|scelta green|imballaggi? green|verde al 100)/i);
  if (m) add('CON-07', f.full, null, null, m[0]);
}
if (anyMarkup(/(recensioni|testimonianze|testimonial|dicono di noi|what our (clients|customers) say|reviews|aggregateRating|trustpilot|★★★)/i)) add('CON-08');

// ---------------------------------------------------------------- accessibility
let focusVisible = corpus.some((f) => /:focus-visible|focus-visible:/.test(f.text));
for (const f of markup) {
  const text = stripComments(f.text);
  const isDoc = /<html[\s>]/i.test(text);
  for (const { index, tag } of tags(text, 'html')) {
    if (!hasAttr(tag, 'lang')) add('A11Y-01', f.full, index, text, tag);
  }
  for (const { index, tag } of tags(text, 'img')) {
    if (/\{\s*\.\.\./.test(tag)) continue; // spread props: unknown
    if (!hasAttr(tag, 'alt')) add('A11Y-02', f.full, index, text, tag);
    if (f.ext === '.html' || f.ext === '.htm' || f.ext === '.php') {
      if (!(hasAttr(tag, 'width') && hasAttr(tag, 'height')) && !/aspect-ratio/i.test(tag)) add('PERF-03', f.full, index, text, tag);
    }
  }
  // labels
  const labelFor = new Set();
  for (const { tag } of tags(text, 'label')) { const v = attr(tag, 'for') ?? attr(tag, 'htmlFor'); if (v) labelFor.add(v.replace(/["'`]/g, '').trim()); }
  for (const name of ['input', 'select', 'textarea']) {
    for (const { index, tag } of tags(text, name)) {
      if (name === 'input' && /type\s*=\s*["']?(hidden|submit|button|reset|image)\b/i.test(tag)) continue;
      if (/\{\s*\.\.\./.test(tag)) continue;
      if (hasAttr(tag, 'aria-label') || hasAttr(tag, 'aria-labelledby') || hasAttr(tag, 'title')) continue;
      const id = attr(tag, 'id');
      if (id && labelFor.has(id.replace(/["'`]/g, '').trim())) continue;
      const before = text.slice(Math.max(0, index - 2000), index);
      const opens = (before.match(/<label\b/gi) || []).length, closes = (before.match(/<\/label>/gi) || []).length;
      if (opens > closes) continue; // wrapped in <label>
      add('A11Y-03', f.full, index, text, tag);
    }
  }
  for (const { index, tag } of tags(text, 'meta')) {
    if (/name\s*=\s*["']viewport/i.test(tag) && /(user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b)/i.test(tag)) add('A11Y-04', f.full, index, text, tag);
  }
  for (const name of ['a', 'button']) {
    const re = new RegExp(`<${name}\\b`, 'gi');
    let m;
    while ((m = re.exec(text))) {
      const open = readTag(text, m.index);
      if (/\{\s*\.\.\./.test(open)) continue;
      const end = text.indexOf(`</${name}>`, m.index + open.length);
      if (end < 0 || end - m.index > 4000) continue;
      const inner = text.slice(m.index + open.length, end);
      if (hasAttr(open, 'aria-label') || hasAttr(open, 'aria-labelledby') || hasAttr(open, 'title')) continue;
      const innerAlt = /<img\b[^>]*\salt\s*=\s*["'][^"']+["']/i.test(inner) || /aria-label\s*=/.test(inner) || /<title>[^<]+<\/title>/i.test(inner) || /sr-only|visually-hidden|screen-reader-text/.test(inner);
      const visible = inner.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
      if (!visible && !innerAlt) add('A11Y-05', f.full, m.index, text, open);
    }
  }
  let m = text.match(/tabindex\s*=\s*["'{]?\s*[1-9]/i);
  if (m) add('A11Y-07', f.full, m.index, text, m[0]);
  for (const name of ['video', 'audio']) {
    for (const { index, tag } of tags(text, name)) {
      if (hasAttr(tag, 'autoplay') && !hasAttr(tag, 'muted')) add('A11Y-08', f.full, index, text, tag);
    }
  }
  // Only static documents: SPA shells (React/Vue mount points) and framework layouts render headings elsewhere.
  const isShell = /id\s*=\s*["'](root|app|__next|__nuxt|svelte)["']|\{\s*children\s*\}|<slot\b|<Outlet\b|<router-view/i.test(text);
  if (isDoc && ['.html', '.htm'].includes(f.ext) && !isShell) {
    const h1 = (text.match(/<h1[\s>]/gi) || []).length;
    if (h1 !== 1) add('A11Y-09', f.full, null, null, `${h1} <h1> elements`);
  }
}
for (const f of corpus.filter((x) => ['.css', '.scss', '.sass', '.less'].includes(x.ext) || MARKUP_EXT.has(x.ext))) {
  const m = f.text.match(/outline\s*:\s*(none|0)\b/i);
  if (m && !focusVisible) add('A11Y-06', f.full, m.index, f.text, m[0]);
}

// ---------------------------------------------------------------- security
const SECRET_RULES = [
  [/sk_live_[0-9a-zA-Z]{20,}/, 'Stripe secret key'],
  [/rk_live_[0-9a-zA-Z]{20,}/, 'Stripe restricted key'],
  [/AKIA[0-9A-Z]{16}/, 'AWS access key'],
  [/-----BEGIN (RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/, 'Private key'],
  [/gh[pousr]_[A-Za-z0-9]{36,}/, 'GitHub token'],
  [/xox[baprs]-[A-Za-z0-9-]{10,}/, 'Slack token'],
  [/sk-ant-[A-Za-z0-9_-]{20,}/, 'Anthropic API key'],
  [/sk-(proj-)?[A-Za-z0-9_-]{32,}/, 'OpenAI-style API key'],
  [/AIza[0-9A-Za-z_-]{35}/, 'Google API key', 'SEC-09']
];
const FRONTEND_HINT = /(^|\/)(public|static|assets|src|app|pages|components|www|htdocs|dist|build|js|scripts?)\//i;
for (const f of corpus) {
  if (f.isEnv) continue;
  if (!['.js', '.mjs', '.cjs', '.ts', '.mts', '.jsx', '.tsx', '.vue', '.svelte', '.astro', '.html', '.htm', '.php', '.json', '.liquid'].includes(f.ext)) continue;
  for (const [re, label, id] of SECRET_RULES) {
    const m = f.text.match(re);
    if (m) add(id || 'SEC-02', f.full, m.index, f.text, `${label}: ${m[0].slice(0, 12)}…`);
  }
  const jwtRe = /eyJ[A-Za-z0-9_-]{10,}\.(eyJ[A-Za-z0-9_-]{10,})\.[A-Za-z0-9_-]{10,}/g;
  let m;
  while ((m = jwtRe.exec(f.text))) {
    try {
      const payload = JSON.parse(Buffer.from(m[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
      if (payload && payload.role === 'service_role') add('SEC-02', f.full, m.index, f.text, 'Supabase service_role key (full database access)');
    } catch { /* not a JWT */ }
  }
}
for (const f of files.filter((x) => x.isEnv)) {
  const r = rel(f.full);
  if (/(^|\/)(public|static|www|htdocs|dist|build|out|_site|assets)\//i.test(r)) add('SEC-07', f.full, null, null, r);
}
if (files.some((x) => x.isEnv && !rel(x.full).includes('/'))) {
  const gi = read(path.join(ROOT, '.gitignore'));
  if (!/^\s*\.env/m.test(gi)) add('SEC-08');
}
for (const f of markup) {
  const text = stripComments(f.text);
  const re = /<(script|link|img|iframe|source|video|audio|embed)\b[^>]*\s(src|href)\s*=\s*["']http:\/\/(?!localhost|127\.0\.0\.1|0\.0\.0\.0)/gi;
  let m;
  while ((m = re.exec(text))) add('SEC-01', f.full, m.index, text, m[0]);
  for (const { index, tag } of tags(text, 'script')) {
    const src = attr(tag, 'src');
    if (src && /^https?:\/\//i.test(src) && !hasAttr(tag, 'integrity') && !GATED_ATTR_RE.test(tag)) add('SEC-06', f.full, index, text, tag);
  }
}
const HEADER_FILES = corpus.filter((f) => f.name === '_headers' || f.name === '.htaccess' || /^nginx.*\.conf$/.test(f.name) ||
  ['vercel.json', 'netlify.toml', 'firebase.json', 'staticwebapp.config.json', 'serve.json'].includes(f.name) ||
  /^next\.config\.(js|mjs|ts|cjs)$/.test(f.name) || /^(astro|nuxt|svelte|vite)\.config\./.test(f.name) || /(middleware|hooks\.server)\.(ts|js)$/.test(f.name));
const headerText = HEADER_FILES.map((f) => f.text).join('\n');
const HEADER_CHECKS = [
  ['Strict-Transport-Security', /strict-transport-security/i],
  ['Content-Security-Policy', /content-security-policy/i],
  ['X-Content-Type-Options', /x-content-type-options/i],
  ['Referrer-Policy', /referrer-policy/i],
  ['Permissions-Policy', /permissions-policy/i],
  ['frame-ancestors / X-Frame-Options', /(frame-ancestors|x-frame-options)/i]
];
const presentHeaders = HEADER_CHECKS.filter(([, re]) => re.test(headerText));
if (!presentHeaders.length) add('SEC-03', null, null, null, null, 'Headers may also be set by the hosting provider: confirm with audit-live.mjs. Ready-made configs: assets/headers/.');
else {
  const missing = HEADER_CHECKS.filter((h) => !presentHeaders.includes(h)).map(([n]) => n);
  if (missing.length) add('SEC-04', null, null, null, null, `Missing: ${missing.join(', ')}.`);
}
if (/x-xss-protection['"\s:]*1/i.test(headerText)) add('SEC-04', null, null, null, null, 'X-XSS-Protection: 1 is obsolete and can introduce vulnerabilities: set it to 0 or remove it.');
const secTxt = files.find((f) => f.name === 'security.txt');
if (!secTxt) add('SEC-05');
else {
  const t = read(secTxt.full);
  const exp = t.match(/^Expires:\s*(.+)$/im);
  if (!/^Contact:/im.test(t) || !exp) add('SEC-10', secTxt.full, null, null, null, 'RFC 9116 requires Contact: and Expires:.');
  else if (Date.parse(exp[1].trim()) < Date.now()) add('SEC-10', secTxt.full, null, null, exp[0]);
}

// ---------------------------------------------------------------- SEO
const htmlDocs = markup.filter((f) => /<html[\s>]/i.test(f.text) || /<head[\s>]/i.test(f.text));
const TITLE_SIGNAL = /(<title[\s>]|export const metadata|generateMetadata|<Head\b|useHead\(|useSeoMeta\(|<svelte:head>|react-helmet|<Helmet\b|<SEO\b|<Seo\b|title\s*:\s*['"`])/;
if (markup.length && !anyText(TITLE_SIGNAL)) add('SEO-01');
const titles = new Map();
for (const f of htmlDocs) {
  const text = stripComments(f.text);
  const m = text.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!m && /<head[\s>]/i.test(text) && !/(<Head\b|<svelte:head>|<slot|\{\s*title\s*\}|<SEO\b)/.test(text)) add('SEO-01', f.full);
  if (m) {
    const t = m[1].replace(/\s+/g, ' ').trim();
    if (!t) add('SEO-01', f.full, m.index, text, m[0]);
    else if (!/[{}]|<%|\{\{/.test(t)) {
      if (t.length > 65) add('SEO-14', f.full, m.index, text, `${t.length} chars: ${t}`);
      titles.set(t, [...(titles.get(t) || []), rel(f.full)]);
    }
  }
}
for (const [t, where] of titles) if (where.length > 1) add('SEO-15', null, null, null, `"${t}"`, `Used by: ${where.slice(0, 5).join(', ')}`);
if (markup.length && !anyText(/(name\s*=\s*["']description["']|description\s*:\s*['"`{]|useSeoMeta\(\{[^}]*description)/i)) add('SEO-02');
if (markup.length && !anyText(/(rel\s*=\s*["']canonical["']|canonical\s*:|alternates\s*:\s*\{|metadataBase)/i)) add('SEO-03');
if (markup.length && !anyText(/(property\s*=\s*["']og:image["']|openGraph\s*:\s*\{[\s\S]{0,400}images|og:image|opengraph-image\.(png|jpg|tsx|jsx|js))/i)) add('SEO-04');
const allPaths = everything.map(rel);
if (!allPaths.some((p) => /(^|\/)(favicon\.(ico|svg|png)|icon\.(svg|png|ico|tsx|jsx)|apple-icon\.(png|tsx))$/i.test(p)) && !anyText(/rel\s*=\s*["'](shortcut )?icon["']/i)) add('SEO-05');
const robots = files.find((f) => f.name === 'robots.txt');
const robotsGen = allPaths.some((p) => /(^|\/)robots\.(ts|js|mjs)$/.test(p)) || anyText(/(next-sitemap|astro-robots-txt|@nuxtjs\/robots|robots\.txt\.(ts|js))/);
if (!robots && !robotsGen) add('SEO-06');
if (robots) {
  const t = read(robots.full);
  const blocks = t.split(/\n(?=\s*user-agent\s*:)/i);
  for (const b of blocks) if (/user-agent\s*:\s*\*/i.test(b) && /^\s*disallow\s*:\s*\/\s*$/im.test(b)) add('SEO-07', robots.full, null, null, 'User-agent: * / Disallow: /');
  if (!/^\s*sitemap\s*:/im.test(t)) add('SEO-16', robots.full);
}
const hasSitemap = allPaths.some((p) => /(^|\/)sitemap[\w-]*\.(xml|ts|js|mjs)$/.test(p)) ||
  anyText(/(next-sitemap|@astrojs\/sitemap|gatsby-plugin-sitemap|@nuxtjs\/sitemap|jekyll-sitemap|sveltekit-sitemap|eleventy-plugin-sitemap|wp-sitemap)/) || stack.includes('Hugo') || stack.includes('Shopify theme') || stack.includes('WordPress theme');
if (!hasSitemap) add('SEO-08');
if (!allPaths.some((p) => /(^|\/)(404\.(html?|php|astro|vue|svelte|tsx|jsx|js|md|mdx|liquid|njk)|not-found\.(tsx|jsx|js|ts)|\+error\.svelte|error\.vue|_error\.(tsx|jsx|js))$/i.test(p))) add('SEO-09');
const ldBlocks = [];
for (const f of markup) {
  const re = /<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(f.text))) ldBlocks.push({ f, m });
}
if (!ldBlocks.length && !anyText(/application\/ld\+json|"@context"\s*:\s*"https?:\/\/schema\.org"/)) add('SEO-10');
for (const { f, m } of ldBlocks) {
  const body = m[1].trim();
  if (!body || /[{]{2}|<%|\$\{|\{\s*JSON|__html/.test(body)) continue;
  try { JSON.parse(body); } catch (e) { add('SEO-11', f.full, m.index, f.text, e.message); }
}
if (markup.length && !isNext && !anyText(/name\s*=\s*["']viewport["']|viewport\s*:\s*\{|export const viewport/i)) add('SEO-12');
for (const f of markup) {
  const m = f.text.match(/<meta[^>]*name\s*=\s*["']robots["'][^>]*content\s*=\s*["'][^"']*noindex/i) || f.text.match(/robots\s*:\s*\{[^}]*index\s*:\s*false/);
  if (!m) continue;
  const r = rel(f.full);
  if (/(grazie|thank|success|conferma|confirm|admin|preview|staging|draft|404|not-found|login|account|cart|carrello|checkout)/i.test(r)) continue;
  add('SEO-13', f.full, m.index, f.text, m[0], (HOME_RE.test(r) || GLOBAL_RE.test(r)) ? 'Found in the home page or a shared layout: the whole site may be hidden from Google.' : 'Remove unless this page must stay out of search results.');
}

// Internal links. Orphans can only be judged on plain HTML files, where every page is a file;
// generic anchor text is checked in any markup.
const GENERIC_ANCHOR = /^(clicca qui|clicca|qui|qua|click here|click|here|leggi di più|leggi di piu|leggi tutto|leggi|scopri di più|scopri di piu|scopri|continua|vai|di più|altro|link|read more|learn more|more|more info|find out more)$/i;
const isInternalHref = (h) => h && !/^(https?:)?\/\//i.test(h) && !/^(mailto|tel|sms|javascript|data):/i.test(h) && !h.startsWith('#') && !/[{}$]/.test(h);
const staticPages = htmlDocs.filter((f) => ['.html', '.htm'].includes(f.ext));
const linked = new Map(); // target page -> pages that link to it
const linkTo = (t, from) => { if (!linked.has(t)) linked.set(t, new Set()); linked.get(t).add(from); };
for (const f of markup) {
  const text = stripComments(f.text);
  const lower = text.toLowerCase();
  for (const { index, tag: open } of tags(text, 'a')) {
    const href = attr(open, 'href');
    if (!isInternalHref(href)) continue;
    const end = lower.indexOf('</a', index + open.length);
    const inner = end < 0 ? '' : text.slice(index + open.length, end);
    const label = inner.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/[\s.…:!»›→>-]+$/u, '').replace(/\s+/g, ' ').trim();
    if (GENERIC_ANCHOR.test(label) && !attr(open, 'aria-label')) add('SEO-18', f.full, index, text, `${label} → ${href}`, 'Use words that say where the link goes: they help both search engines and screen readers.');
    if (!['.html', '.htm'].includes(f.ext)) continue;
    let target = href.split(/[?#]/)[0];
    try { target = decodeURI(target); } catch { /* keep as is */ }
    const from = path.posix.dirname(rel(f.full));
    target = target.startsWith('/') ? target.slice(1) : path.posix.join(from === '.' ? '' : from, target);
    target = path.posix.normalize(target || '.').replace(/^\.\/?/, '');
    if (target === '' || target.endsWith('/')) target += 'index.html';
    const src = rel(f.full);
    linkTo(target, src);
    if (!path.posix.extname(target)) { linkTo(`${target}.html`, src); linkTo(`${target}/index.html`, src); }
  }
}
if (staticPages.length >= 2) {
  for (const f of staticPages) {
    const r = rel(f.full);
    if (HOME_RE.test(r) && !r.includes('/')) continue;
    if (/(^|\/)(404|not-found|grazie|thank-?you|thanks|success|conferma|confirmation|google[0-9a-f]+|yandex_[0-9a-f]+|BingSiteAuth)\.html?$/i.test(r)) continue;
    if (/<meta[^>]*name\s*=\s*["']robots["'][^>]*noindex/i.test(f.text)) continue;
    const from = new Set([...(linked.get(r) || []), ...(linked.get(r.replace(/\.htm$/i, '.html')) || [])]);
    from.delete(r);
    if (!from.size) add('SEO-17', f.full, null, null, null, 'Link it from a related page or the menu, or remove it if it is no longer needed. Menus built by JavaScript are not seen by this check: confirm in the browser.');
  }
}

// ---------------------------------------------------------------- performance, IP
for (const b of binaries) {
  if (IMG_EXT.has(b.ext)) {
    if (b.size > 400 * 1024) add('PERF-01', b.full, null, null, `${Math.round(b.size / 1024)} KB`);
    else if (['.jpg', '.jpeg', '.png', '.bmp', '.tif', '.tiff'].includes(b.ext) && b.size > 200 * 1024) add('PERF-02', b.full, null, null, `${Math.round(b.size / 1024)} KB`);
  } else if (VIDEO_EXT.has(b.ext) && b.size > 5 * 1024 * 1024) add('PERF-06', b.full, null, null, `${(b.size / 1048576).toFixed(1)} MB`);
}
const fonts = binaries.filter((b) => FONT_EXT.has(b.ext));
if (fonts.length) add('IP-01', null, null, null, [...new Set(fonts.map((b) => path.basename(b.full).replace(/[-_.](latin|ext|cyrillic|greek|vietnamese|\d{3}|regular|bold|italic|variable|var|normal|wght|subset|v\d+).*$/i, '')))].slice(0, 8).join(', '));
for (const f of corpus.filter((x) => ['.css', '.scss', '.sass', '.less', '.html', '.htm', '.astro', '.vue', '.svelte'].includes(x.ext))) {
  const re = /@font-face\s*\{[^}]*\}/gi;
  let m;
  while ((m = re.exec(f.text))) if (!/font-display/i.test(m[0])) { add('PERF-04', f.full, m.index, f.text, m[0].slice(0, 80)); break; }
}
for (const f of markup.filter((x) => ['.html', '.htm', '.php'].includes(x.ext))) {
  const head = (f.text.match(/<head[\s\S]*?<\/head>/i) || [''])[0];
  const off = f.text.indexOf(head);
  for (const { index, tag } of tags(head, 'script')) {
    if (attr(tag, 'src') && !/\s(defer|async)\b/i.test(tag) && !/type\s*=\s*["'](module|text\/plain|application\/ld\+json)/i.test(tag)) add('PERF-05', f.full, off + index, f.text, tag);
  }
}

// ---------------------------------------------------------------- AI, marketing, UX
const AI_RE = /(chatbot|chat-bot|assistente virtuale|virtual assistant|ai assistant|assistente (ai|ia)|api\.openai\.com|openai\b|@ai-sdk|ai\/react|useChat\(|@anthropic-ai|generativelanguage\.googleapis|botpress|voiceflow|chatbase|landbot|dialogflow)/i;
if (anyText(AI_RE)) {
  const disclosed = anyText(/(sono un(a|')?\s?(intelligenza artificiale|assistente virtuale|assistente (ai|ia)|chatbot|ia\b|ai\b)|i am an ai|i'm an ai|you are (chatting|talking) with an ai|stai (parlando|chattando) con (un('|a )?)?(intelligenza artificiale|ia|ai|assistente virtuale|chatbot)|risposte generate (dall'|da(ll')?)\s?(ia|ai|intelligenza artificiale)|generated by ai|powered by ai|data-ai-disclosure)/i);
  if (!disclosed) add('AI-01');
}
if (anyMarkup(/(newsletter|iscriviti|subscribe|mailchimp|list-manage\.com|sendinblue|brevo|mailerlite|klaviyo|convertkit|substack\.com\/embed)/i)) add('MKT-01');
if (formCount && !allPaths.some((p) => /(grazie|thank-?you|thanks|success|conferma|confirmation)/i.test(p)) && !anyText(/(grazie per|thank you for|messaggio inviato|message sent|richiesta inviata)/i)) add('UX-01');

// ---------------------------------------------------------------- report
const order = { P0: 0, P1: 1, P2: 2 };
const counts = { P0: 0, P1: 0, P2: 0 };
for (const f of findings) counts[f.severity]++;
const grouped = new Map();
for (const f of findings.sort((a, b) => order[a.severity] - order[b.severity] || a.id.localeCompare(b.id, 'en', { numeric: true }))) {
  if (!grouped.has(f.id)) grouped.set(f.id, []);
  grouped.get(f.id).push(f);
}

const MANUAL = [
  'Run `audit-live.mjs` on a running copy: it records every request and cookie made BEFORE consent — the only real proof.',
  'Privacy policy and cookie policy describe the processing actually found (data map), not a copied template.',
  'Banner: "X" and "Rifiuta" really refuse; buttons have equal prominence; choice reopens from the footer link.',
  'Business identity data (P.IVA, sede, REA, PEC) match the Registro Imprese — never invented.',
  'Colour contrast ≥ 4.5:1 for text (3:1 large text/UI); keyboard-only navigation works; visible focus.',
  'Real-user Core Web Vitals (PageSpeed Insights / Search Console): LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.',
  'Search Console + Bing Webmaster Tools verified, sitemap submitted.'
];
if (isEcom) MANUAL.push('Checkout: total price incl. VAT and all costs shown before the order button; button says "ordine con obbligo di pagare" (or unambiguous equivalent).');

const report = {
  tool: `placet scan ${VERSION}`,
  target: ROOT,
  date: new Date().toISOString(),
  filesScanned: files.length + binaries.length,
  truncated,
  stack,
  signals: { ecommerce: !!isEcom, consentManager: hasCMP, trackers: [...new Set(trackerHits.map((f) => rel(f.full)))], personalDataForms: formCount },
  counts,
  findings,
  manualChecks: MANUAL
};

function toMarkdown(r) {
  const L = [];
  L.push('# placet — static audit report', '');
  L.push(`- **Target:** \`${r.target}\``);
  L.push(`- **Date:** ${r.date.slice(0, 10)} · **Files scanned:** ${r.filesScanned}${r.truncated ? ' (truncated)' : ''}`);
  L.push(`- **Stack:** ${r.stack.join(', ')}`);
  L.push(`- **Signals:** e-commerce: ${r.signals.ecommerce ? 'yes' : 'no'} · consent manager: ${r.signals.consentManager ? 'yes' : 'no'} · forms with personal data: ${r.signals.personalDataForms} · files with trackers: ${r.signals.trackers.length}`);
  L.push('', `## Summary: **${r.counts.P0} P0** (blockers) · **${r.counts.P1} P1** (important) · **${r.counts.P2} P2** (improvements)`, '');
  const sections = { P0: 'P0 — fix before going live', P1: 'P1 — important', P2: 'P2 — improvements' };
  for (const sev of ['P0', 'P1', 'P2']) {
    const ids = [...grouped.keys()].filter((id) => C[id][0] === sev);
    if (!ids.length) continue;
    L.push(`## ${sections[sev]}`, '');
    for (const id of ids) {
      const list = grouped.get(id);
      L.push(`### [${id}] ${C[id][1]}`);
      L.push(`Reference: \`references/${C[id][2]}\``);
      const notes = [...new Set(list.map((x) => x.note).filter(Boolean))];
      for (const n of notes.slice(0, 3)) L.push(`> ${n}`);
      const located = list.filter((x) => x.file || x.evidence);
      for (const x of located.slice(0, 6)) {
        const loc = x.file ? `\`${x.file}${x.line ? ':' + x.line : ''}\`` : '';
        L.push(`- ${loc}${x.evidence ? `${loc ? ' — ' : ''}\`${x.evidence.replace(/`/g, "'")}\`` : ''}`);
      }
      if (located.length > 6) L.push(`- …and ${located.length - 6} more`);
      L.push('');
    }
  }
  if (!findings.length) L.push('No issues detected by static analysis.', '');
  L.push('## Manual checks (not verifiable statically)', '');
  for (const m of r.manualChecks) L.push(`- [ ] ${m}`);
  L.push('', '_This report is an aid, not legal advice or a guarantee of compliance. Review every change and have legal texts checked by a professional where needed. See DISCLAIMER.md._');
  return L.join('\n');
}

const out = AS_JSON ? JSON.stringify(report, null, 2) : toMarkdown(report);
console.log(out);
if (OUT) fs.writeFileSync(OUT, AS_JSON ? out : toMarkdown(report));
process.exit(counts.P0 && !NO_FAIL ? 2 : 0);

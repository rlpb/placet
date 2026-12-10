#!/usr/bin/env node
/**
 * placet self-host-fonts — download Google Fonts once (at development time) and
 * serve them from your own domain, so visitors' IP addresses never reach Google.
 *
 *   node self-host-fonts.mjs "<Google Fonts CSS URL | Family:spec>" [--out public/fonts] [--url-prefix /fonts/] [--subsets latin,latin-ext|all]
 *
 * Examples:
 *   node self-host-fonts.mjs "https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap"
 *   node self-host-fonts.mjs "Inter:wght@400..700" --out static/fonts --url-prefix /fonts/
 *
 * Writes the .woff2 files plus fonts.css into --out. Replace the Google <link> with
 *   <link rel="stylesheet" href="/fonts/fonts.css">
 * Google Fonts are almost all under the SIL Open Font License, which allows self-hosting.
 * Node >= 18. Using a bundler? @fontsource/* packages (npm) or next/font do the same job.
 */
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
if (!argv.length || argv.includes('--help') || argv.includes('-h')) {
  console.log('Usage: node self-host-fonts.mjs "<Google Fonts CSS URL | Family:spec>" [--out public/fonts] [--url-prefix /fonts/] [--subsets latin,latin-ext|all]');
  process.exit(argv.length ? 0 : 1);
}
const opt = (n, d) => { const i = argv.indexOf(n); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const input = argv.find((a, i) => !a.startsWith('--') && !['--out', '--url-prefix', '--subsets'].includes(argv[i - 1]));
const OUT = path.resolve(opt('--out', 'public/fonts'));
let PREFIX = opt('--url-prefix', '/fonts/');
if (!PREFIX.endsWith('/')) PREFIX += '/';
const SUBSETS = opt('--subsets', 'latin,latin-ext');
const wanted = SUBSETS === 'all' ? null : new Set(SUBSETS.split(',').map((s) => s.trim()));

let cssUrl = input;
if (!/^https?:\/\//i.test(input)) {
  const families = input.split('|').map((f) => 'family=' + encodeURIComponent(f.trim()).replace(/%20/g, '+').replace(/%3A/gi, ':').replace(/%40/g, '@').replace(/%3B/gi, ';').replace(/%2C/gi, ','));
  cssUrl = `https://fonts.googleapis.com/css2?${families.join('&')}&display=swap`;
}
if (!/display=/.test(cssUrl)) cssUrl += (cssUrl.includes('?') ? '&' : '?') + 'display=swap';

// A modern browser UA makes Google serve woff2 split by unicode subset.
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

async function get(url, as) {
  const r = await fetch(url, { headers: { 'user-agent': UA, accept: as === 'text' ? 'text/css,*/*;q=0.1' : '*/*' } });
  if (!r.ok) throw new Error(`${r.status} ${r.statusText} — ${url}`);
  return as === 'text' ? r.text() : Buffer.from(await r.arrayBuffer());
}

const slug = (s) => s.toLowerCase().replace(/['"]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

try {
  const css = await get(cssUrl, 'text');
  if (!/@font-face/.test(css)) throw new Error('No @font-face found: check the family name and axes.');
  // Each block is optionally preceded by a /* subset */ comment.
  const re = /(?:\/\*\s*([\w-]+)\s*\*\/\s*)?@font-face\s*\{([^}]*)\}/g;
  const blocks = [];
  let m;
  while ((m = re.exec(css))) {
    const subset = m[1] || 'all';
    const body = m[2];
    const family = (body.match(/font-family:\s*['"]?([^;'"]+)['"]?\s*;/) || [])[1] || 'font';
    const style = (body.match(/font-style:\s*([^;]+);/) || [])[1]?.trim() || 'normal';
    const weight = (body.match(/font-weight:\s*([^;]+);/) || [])[1]?.trim() || '400';
    const src = (body.match(/url\(([^)]+)\)/) || [])[1]?.replace(/['"]/g, '');
    if (!src) continue;
    if (wanted && subset !== 'all' && !wanted.has(subset)) continue;
    blocks.push({ subset, family, style, weight, src, body });
  }
  if (!blocks.length) throw new Error(`No faces left after subset filter "${SUBSETS}". Try --subsets all.`);

  fs.mkdirSync(OUT, { recursive: true });
  const downloaded = new Map();
  let outCss = `/* Self-hosted with placet (source: Google Fonts, SIL OFL — check each family's licence)\n * Generated ${new Date().toISOString().slice(0, 10)} — no requests to Google at runtime. */\n`;
  for (const b of blocks) {
    let file = downloaded.get(b.src);
    if (!file) {
      const ext = (b.src.match(/\.(woff2|woff|ttf|otf)(\?|$)/) || [, 'woff2'])[1];
      file = `${slug(b.family)}-${slug(b.weight)}-${b.style}-${b.subset}.${ext}`;
      let n = 1;
      while ([...downloaded.values()].includes(file)) file = file.replace(/(\.\w+)$/, `-${++n}$1`);
      fs.writeFileSync(path.join(OUT, file), await get(b.src, 'buffer'));
      downloaded.set(b.src, file);
    }
    let body = b.body.replace(/url\([^)]+\)/, `url("${PREFIX}${file}")`);
    if (!/font-display/.test(body)) body += '  font-display: swap;\n';
    outCss += `/* ${b.subset} */\n@font-face {${body}}\n`;
  }
  fs.writeFileSync(path.join(OUT, 'fonts.css'), outCss);
  const first = [...downloaded.values()].find((f) => /-latin\.woff2$/.test(f)) || [...downloaded.values()][0];
  console.log(`✓ ${downloaded.size} font file(s) + fonts.css written to ${OUT}

Next steps:
1. Remove every <link>/@import pointing to fonts.googleapis.com or fonts.gstatic.com
   (and the matching <link rel="preconnect">).
2. Add in <head>:
   <link rel="preload" href="${PREFIX}${first}" as="font" type="font/woff2" crossorigin>
   <link rel="stylesheet" href="${PREFIX}fonts.css">
3. Re-run scan.mjs: TPR-01 must be gone.`);
} catch (e) {
  console.error('placet: ' + e.message);
  if (process.env.HTTPS_PROXY || process.env.https_proxy) console.error('Behind a proxy? Node needs: NODE_USE_ENV_PROXY=1 node self-host-fonts.mjs … (Node 22.21+ / 24+).');
  console.error('If the network blocks Google, download the files manually from https://gwfh.mranftl.com/fonts or use @fontsource packages.');
  process.exit(1);
}

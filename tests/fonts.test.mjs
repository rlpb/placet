import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { SKILL, runNodeAsync } from './helpers.mjs';

const SCRIPT = path.join(SKILL, 'scripts', 'self-host-fonts.mjs');

// Mimics the CSS returned by fonts.googleapis.com to a modern browser.
function mockGoogle() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const base = `http://127.0.0.1:${server.address().port}`;
      if (req.url.startsWith('/css2')) {
        const face = (subset, file, range) => `/* ${subset} */\n@font-face {\n  font-family: 'Inter';\n  font-style: normal;\n  font-weight: 400 700;\n  font-display: swap;\n  src: url(${base}/s/inter/v1/${file}) format('woff2');\n  unicode-range: ${range};\n}\n`;
        res.writeHead(200, { 'content-type': 'text/css' });
        res.end(face('cyrillic', 'cyr.woff2', 'U+0400-045F') + face('latin-ext', 'ext.woff2', 'U+0100-02BA') + face('latin', 'lat.woff2', 'U+0000-00FF'));
        return;
      }
      if (req.url.startsWith('/s/')) { res.writeHead(200, { 'content-type': 'font/woff2' }); res.end(Buffer.from('wOF2' + req.url)); return; }
      res.writeHead(404).end();
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

test('downloads only latin + latin-ext by default and rewrites the CSS', async () => {
  const server = await mockGoogle();
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'placet-fonts-'));
  const url = `http://127.0.0.1:${server.address().port}/css2?family=Inter:wght@400..700`;
  const r = await runNodeAsync(SCRIPT, [url, '--out', out, '--url-prefix', '/assets/fonts']);
  server.close();
  assert.equal(r.code, 0, r.stderr);
  const files = fs.readdirSync(out).sort();
  assert.deepEqual(files, ['fonts.css', 'inter-400-700-normal-latin-ext.woff2', 'inter-400-700-normal-latin.woff2']);
  const css = fs.readFileSync(path.join(out, 'fonts.css'), 'utf8');
  assert.ok(!css.includes('127.0.0.1'), 'no remote URL left');
  assert.match(css, /url\("\/assets\/fonts\/inter-400-700-normal-latin\.woff2"\)/);
  assert.match(css, /font-display: swap/);
  assert.match(css, /unicode-range/);
});

test('--subsets all keeps every subset', async () => {
  const server = await mockGoogle();
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'placet-fonts-'));
  const r = await runNodeAsync(SCRIPT, [`http://127.0.0.1:${server.address().port}/css2?family=Inter`, '--out', out, '--subsets', 'all']);
  server.close();
  assert.equal(r.code, 0, r.stderr);
  assert.equal(fs.readdirSync(out).filter((f) => f.endsWith('.woff2')).length, 3);
});

test('network error exits 1 with a helpful message', async () => {
  const r = await runNodeAsync(SCRIPT, ['http://127.0.0.1:9/css2?family=Inter', '--out', fs.mkdtempSync(path.join(os.tmpdir(), 'placet-fonts-'))]);
  assert.equal(r.code, 1);
  assert.match(r.stderr, /@fontsource|gwfh/);
});

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SKILL = path.join(ROOT, 'skills', 'placet');
export const FIX = path.join(ROOT, 'tests', 'fixtures');

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.txt': 'text/plain', '.xml': 'application/xml', '.svg': 'image/svg+xml' };

/** Minimal static server. `extra` maps URL paths to files outside `dir`. */
export function serve(dir, extra = {}) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let file = extra[url] || path.join(dir, url.endsWith('/') ? url + 'index.html' : url);
      if (!file.startsWith(dir) && !Object.values(extra).includes(file)) { res.writeHead(403).end(); return; }
      fs.readFile(file, (err, data) => {
        if (err) { res.writeHead(404, { 'content-type': 'text/plain' }).end('not found'); return; }
        res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }).end(data);
      });
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` }));
  });
}

export function runNode(script, args) {
  const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', timeout: 170000 });
  return { code: r.status, stdout: r.stdout, stderr: r.stderr };
}

export async function loadPlaywright() {
  try {
    const pw = await import('playwright');
    const chromium = pw.chromium || pw.default.chromium;
    for (const o of [{}, { channel: 'chrome' }, { channel: 'msedge' }]) {
      try { return await chromium.launch({ headless: true, ...o }); } catch { /* try next */ }
    }
  } catch { /* not installed */ }
  return null;
}

/** Async variant: keeps the event loop free so in-process servers can answer. */
export function runNodeAsync(script, args) {
  return new Promise((resolve) => {
    const p = spawn(process.execPath, [script, ...args]);
    let stdout = '', stderr = '';
    p.stdout.on('data', (d) => { stdout += d; });
    p.stderr.on('data', (d) => { stderr += d; });
    p.on('close', (code) => resolve({ code, stdout, stderr }));
  });
}

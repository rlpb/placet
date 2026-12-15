// Checks the skill against the Agent Skills specification (https://agentskills.io/specification)
// plus internal consistency: every referenced file and anchor exists, every scanner ID is catalogued.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { SKILL, ROOT } from './helpers.mjs';

const md = fs.readFileSync(path.join(SKILL, 'SKILL.md'), 'utf8');
const fmMatch = md.match(/^---\n([\s\S]*?)\n---\n/);

function parseFrontmatter(src) {
  const out = {};
  let current = null;
  for (const line of src.split('\n')) {
    if (!line.trim()) continue;
    const nested = line.match(/^\s{2,}([\w-]+):\s*(.*)$/);
    if (nested && current) { out[current][nested[1]] = nested[2].replace(/^"|"$/g, ''); continue; }
    const top = line.match(/^([\w-]+):\s*(.*)$/);
    assert.ok(top, `unparseable frontmatter line: ${line}`);
    if (top[2] === '') { out[top[1]] = {}; current = top[1]; } else { out[top[1]] = top[2].replace(/^"|"$/g, ''); current = null; }
  }
  return out;
}

test('SKILL.md has valid frontmatter per the Agent Skills spec', () => {
  assert.ok(fmMatch, 'frontmatter delimited by ---');
  const fm = parseFrontmatter(fmMatch[1]);
  assert.match(fm.name, /^[a-z0-9]+(-[a-z0-9]+)*$/, 'name: lowercase, digits, single hyphens');
  assert.ok(fm.name.length <= 64);
  assert.equal(fm.name, path.basename(SKILL), 'name matches the directory');
  assert.ok(fm.description.length > 0 && fm.description.length <= 1024, `description length ${fm.description.length}`);
  assert.ok(!/[<>]/.test(fm.description), 'no angle brackets in description');
  if (fm.compatibility) assert.ok(fm.compatibility.length <= 500);
  if (fm.metadata) for (const v of Object.values(fm.metadata)) assert.equal(typeof v, 'string');
  const allowed = new Set(['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools']);
  for (const k of Object.keys(fm)) assert.ok(allowed.has(k), `unknown frontmatter key ${k}`);
});

test('SKILL.md stays under 500 lines', () => {
  assert.ok(md.split('\n').length < 500);
});

test('every file referenced from SKILL.md exists', () => {
  for (const m of md.matchAll(/`((?:references|assets|scripts)\/[^`#\s]+)/g)) {
    const p = m[1].replace('{js,css}', 'js');
    assert.ok(fs.existsSync(path.join(SKILL, p)), `missing ${p}`);
  }
});

test('every anchor referenced in scripts and references exists', () => {
  const files = [path.join(SKILL, 'scripts', 'scan.mjs'), path.join(SKILL, 'SKILL.md'),
    ...fs.readdirSync(path.join(SKILL, 'references')).map((f) => path.join(SKILL, 'references', f))];
  for (const f of files) {
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/([a-z-]+\.md)#([a-z0-9-]+)/g)) {
      const target = path.join(SKILL, 'references', m[1]);
      assert.ok(fs.existsSync(target), `${path.basename(f)} → missing file ${m[1]}`);
      assert.ok(fs.readFileSync(target, 'utf8').includes(`id="${m[2]}"`), `${path.basename(f)} → missing anchor ${m[1]}#${m[2]}`);
    }
  }
});

test('every scanner check ID is documented in checklist.md', () => {
  const scan = fs.readFileSync(path.join(SKILL, 'scripts', 'scan.mjs'), 'utf8');
  const checklist = fs.readFileSync(path.join(SKILL, 'references', 'checklist.md'), 'utf8');
  const ids = [...scan.matchAll(/^\s+'([A-Z0-9]+-\d+)': \['P[012]'/gm)].map((m) => m[1]);
  assert.ok(ids.length > 50);
  for (const id of ids) {
    const [prefix, num] = id.split('-');
    const documented = checklist.includes(id) || new RegExp(`${prefix}-\\d+/[\\d/-]*\\b${num}\\b`).test(checklist) || new RegExp(`${prefix}-\\d+/${num}`).test(checklist);
    assert.ok(documented, `${id} not in checklist.md`);
  }
});

test('Claude Code marketplace manifest points at the skill', () => {
  const mk = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude-plugin', 'marketplace.json'), 'utf8'));
  assert.ok(mk.name && mk.owner && mk.owner.name && Array.isArray(mk.plugins));
  const p = mk.plugins[0];
  assert.equal(p.source, './');
  for (const s of p.skills) assert.ok(fs.existsSync(path.join(ROOT, s, 'SKILL.md')), `skill path ${s}`);
});

test('scripts have no runtime dependencies besides optional Playwright/axe', () => {
  for (const f of ['scan.mjs', 'self-host-fonts.mjs', 'audit-live.mjs']) {
    const src = fs.readFileSync(path.join(SKILL, 'scripts', f), 'utf8');
    for (const m of src.matchAll(/from '([^']+)'/g)) assert.ok(m[1].startsWith('node:'), `${f} imports ${m[1]}`);
  }
});

test('every file that states the version states the same one', () => {
  const read = (...p) => fs.readFileSync(path.join(...p), 'utf8');
  const pkg = JSON.parse(read(ROOT, 'package.json')).version;
  const lock = JSON.parse(read(ROOT, 'package-lock.json'));
  const plugin = JSON.parse(read(ROOT, '.claude-plugin', 'marketplace.json')).plugins.map((p) => p.version);
  const skill = md.match(/^ {2}version: "(.*)"$/m)[1];
  const scripts = ['scan.mjs', 'audit-live.mjs'].map((f) => read(SKILL, 'scripts', f).match(/const VERSION = '(.*)';/)[1]);
  for (const v of [lock.version, lock.packages[''].version, ...plugin, skill, ...scripts]) assert.equal(v, pkg);
  assert.match(read(ROOT, 'CHANGELOG.md'), new RegExp(`^## \\[${pkg.replace(/\./g, '\\.')}\\] - \\d{4}-\\d{2}-\\d{2}$`, 'm'));
});

test('SKILL.md makes the agent ask before it changes a site, and the workflow follows it', () => {
  assert.match(md, /\*\*Ask before changing the site\.\*\*/);
  assert.match(md, /### 4\. Fix what was approved/);
  assert.match(md, /no changes without their approval/);
});

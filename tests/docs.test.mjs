import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { ERD_DOMAINS, ERD_SCENARIOS } from '../src/data/databaseErd.js';
import { ENDPOINTS } from '../src/data/endpoints.js';
import { BUSINESS_FLOWS } from '../src/data/flows.js';
import { APP_GUIDES, MENU_GROUPS } from '../src/data/navigationAndGuides.js';
import { ARCHITECTURE_CONNECTIONS, SERVICES } from '../src/data/services.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

test('Build output is GitHub Pages compatible (relative assets + .nojekyll)', () => {
  const distDir = path.join(rootDir, 'dist');
  const indexHtmlPath = path.join(distDir, 'index.html');
  const nojekyllPath = path.join(distDir, '.nojekyll');

  assert.ok(fs.existsSync(indexHtmlPath), 'dist/index.html must exist after build');
  assert.ok(fs.existsSync(nojekyllPath), 'dist/.nojekyll must exist after build');

  const html = fs.readFileSync(indexHtmlPath, 'utf8');
  assert.ok(html.includes('./assets/'), 'dist/index.html must use relative ./assets/ paths');
  assert.ok(!/src="\/assets\//.test(html), 'dist/index.html must not use root-relative /assets/ script');
  assert.ok(!/href="\/assets\//.test(html), 'dist/index.html must not use root-relative /assets/ css');
});

test('Security: no real CMS admin password leaks in src/ or dist/', () => {
  const files = [
    ...walkFiles(path.join(rootDir, 'src')),
    ...walkFiles(path.join(rootDir, 'dist')),
  ].filter((f) => /\.(js|vue|html|css|md)$/i.test(f));

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    assert.ok(
      !content.includes('KAWebDeveloper'),
      `Found unmasked CMS password in ${path.relative(rootDir, file)}`
    );
  }
});

test('README.md is clean Indonesian without em-dash or emojis', () => {
  const readmePath = path.join(rootDir, 'README.md');
  assert.ok(fs.existsSync(readmePath), 'README.md must exist');
  const readme = fs.readFileSync(readmePath, 'utf8');
  assert.ok(!readme.includes('\u2014'), 'README.md must not contain em-dash (—)');
  assert.ok(!/[\u{1F300}-\u{1FAFF}]/u.test(readme), 'README.md must not contain emojis');
  assert.ok(readme.includes('NaulanDarmawan'), 'README.md should mention NaulanDarmawan deploy steps');
});

test('Navigation menu IDs and App Guides are consistent', () => {
  const allIds = MENU_GROUPS.flatMap((g) => g.items.map((i) => i.id));
  assert.equal(new Set(allIds).size, allIds.length, 'Menu IDs must be unique');

  const appMenuIds = allIds.filter((id) => id.startsWith('app-'));
  for (const id of appMenuIds) {
    assert.ok(APP_GUIDES[id], `Missing APP_GUIDES entry for ${id}`);
    assert.ok(APP_GUIDES[id].keyFiles.length >= 6, `Expected rich keyFiles for ${id}`);
  }
});

test('Architecture connections reference valid service IDs', () => {
  const serviceIds = new Set(SERVICES.map((s) => s.id));
  for (const conn of ARCHITECTURE_CONNECTIONS) {
    assert.ok(serviceIds.has(conn.from), `Invalid connection source: ${conn.from}`);
    assert.ok(serviceIds.has(conn.to), `Invalid connection target: ${conn.to}`);
  }
});

test('Business flows contain complete multi-step data', () => {
  assert.equal(BUSINESS_FLOWS.length, 8, 'Expected 8 business flows');
  for (const flow of BUSINESS_FLOWS) {
    assert.ok(flow.steps.length >= 5, `Flow ${flow.id} should have >= 5 steps`);
    for (const step of flow.steps) {
      assert.ok(step.title && step.action && step.technical && step.samplePayload);
    }
  }
});

test('API endpoints include valid methods, paths, and expected outputs', () => {
  assert.ok(ENDPOINTS.length >= 70);
  for (const ep of ENDPOINTS) {
    assert.ok(['GET', 'POST'].includes(ep.method), `Invalid method ${ep.method}`);
    assert.ok(ep.path.startsWith('/'), `Path must start with /: ${ep.path}`);
    assert.ok(ep.expectedOutput.trim().length > 0, `Missing expectedOutput for ${ep.path}`);
  }
});

test('ERD domains and SQL scenarios reference valid tables', () => {
  const domainMap = new Map(ERD_DOMAINS.map((d) => [d.id, d]));

  for (const dom of ERD_DOMAINS) {
    const tableNames = new Set(dom.tables.map((t) => t.name));
    for (const edge of dom.edges) {
      assert.ok(tableNames.has(edge.from), `ERD edge from missing table ${edge.from} in ${dom.id}`);
      assert.ok(tableNames.has(edge.to), `ERD edge to missing table ${edge.to} in ${dom.id}`);
    }
  }

  for (const sc of ERD_SCENARIOS) {
    const dom = domainMap.get(sc.domainId);
    assert.ok(dom, `Scenario ${sc.id} references unknown domain ${sc.domainId}`);
    const tableNames = new Set(dom.tables.map((t) => t.name));
    for (const step of sc.steps) {
      assert.ok(tableNames.has(step.table), `Scenario ${sc.id} references unknown table ${step.table}`);
    }
  }
});

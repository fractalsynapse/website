import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { expect } from '@playwright/test';
import { readCatalog } from './catalog.mts';
import { verify } from './scenarios/screen.mts';
import { artifacts, visualEnvironment } from './session.mts';

const { project } = visualEnvironment();
const website = new URL(process.env.WEBSITE_ORIGIN);
assert.equal(website.hostname, '127.0.0.1');
const run = promisify(execFile);
const stack = (...args) => run('docker', ['compose', '-p', project, ...args], { timeout: 160_000 });
const pages = new Map((await readCatalog()).map(page => [page.id, page]));
const library = '/record?type=strategy&goalSlug=pilot-self-hosted-deployments';
const preview = '/record?type=strategy&export=preview&shelves=goals&shelves=strategies';
const current = '/record/supplier-onboarding#onboarding-commitment';
const exact = '/record/supplier-onboarding/versions/ver_supplier_onboarding_4#onboarding-commitment';

function recovery(slug, prefix, state, path, title, action) {
  const mockup = Object.fromEntries(pages.get(slug).screens.filter(screen => screen.state.startsWith(prefix))
    .map(screen => [screen.width, screen.file]));
  assert.equal(Object.keys(mockup).length, 2, state);
  return {
    state, path: new URL(path, website).href, status: 503, mockup, viewportCapture: true,
    async prepareImage(page) {
      await page.locator('img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
    },
    async check(page) {
      await expect(page.getByRole('heading', { name: title })).toBeVisible();
      await expect(page.getByRole('link', { name: action, exact: true })).toHaveAttribute('href', path);
      if (state === 'preview-unavailable') {
        await expect(page.getByRole('link', { name: 'Change shelves' })).toHaveAttribute('href', preview.replace('=preview', '=choose'));
      }
    },
  };
}

const cases = [
  recovery('public-record', 'Temporary library', 'library-unavailable', library, 'Governance documents unavailable', 'Try again'),
  recovery('public-record', 'Temporary preview', 'preview-unavailable', preview, 'Export preview unavailable', 'Try preview again'),
  recovery('public-edition', 'Temporary failure', 'current-unavailable', current, 'Published record unavailable', 'Try again'),
  recovery('public-version', 'Temporary failure', 'exact-unavailable', exact, 'Published record unavailable', 'Try again'),
];

await stack('stop', 'app');
try {
  await verify({ slug: 'website-recovery', variant: 'upstream-failure', cases,
    desktop: [1440, 900], mobileHeight: 820, desktopContext: true, partialRaster: false });
  const results = artifacts('captures/website-recovery/upstream-failure/results.json');
  const rows = JSON.parse(await readFile(results, 'utf8'));
  for (const { state, viewport, comparison } of rows) console.log(state, viewport.width, comparison.changed);
  console.log(results.pathname);
  assert.ok(rows.length === 8 && rows.every(({ comparison }) => comparison?.matches), 'All eight recovery captures must match.');
} finally {
  await stack('up', '--wait', '--wait-timeout', '120', 'app');
}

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
const preview = '/record?export=preview&shelves=bylaws';
const current = '/record/supplier-onboarding#onboarding-commitment';
const exact = '/record/supplier-onboarding/versions/ver_supplier_onboarding_4#onboarding-commitment';

function recovery(slug, prefix, state, path, title, action) {
  const mockup = Object.fromEntries(pages.get(slug).screens.filter(screen => screen.state.startsWith(prefix))
    .map(screen => [screen.width, screen.file]));
  assert.equal(Object.keys(mockup).length, 2, state);
  const address = new URL(path, website).href;
  return {
    state, path: address, status: 503, mockup, viewportCapture: true,
    async before(page, { width }) {
      const coldFooter = (state === 'library-unavailable' && width === 1440)
        || (state === 'current-unavailable' && width === 390);
      if (!coldFooter) return;
      // Rasterize the shared footer on another outage page before capturing the reference viewport.
      expect((await page.goto(new URL(exact, website).href))?.status()).toBe(503);
      await page.locator('footer img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
      await page.screenshot({ animations: 'disabled', caret: 'hide', scale: 'css' });
    },
    async prepareImage(page) {
      await page.locator('img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
    },
    async check(page) {
      await expect(page.getByRole('heading', { name: title })).toBeVisible();
      await expect(page.getByRole('link', { name: action, exact: true })).toHaveAttribute('href', path);
    },
  };
}

const cases = [
  recovery('public-record', 'Temporary library', 'library-unavailable', library, 'Governance documents unavailable', 'Try again'),
  recovery('public-edition', 'Temporary failure', 'current-unavailable', current, 'Published record unavailable', 'Try again'),
  recovery('public-version', 'Temporary failure', 'exact-unavailable', exact, 'Published record unavailable', 'Try again'),
];

const xmlUnavailable = Object.fromEntries(pages.get('public-record').screens
  .filter(screen => screen.file.startsWith('docs/knowledge-xml-mockups/website-unavailable-'))
  .map(screen => [screen.width, screen.file]));
assert.deepEqual(Object.keys(xmlUnavailable).sort(), ['1440', '390']);
const xmlCases = [[1440, 900], [390, 844]].map(([width, viewportHeight]) => ({
  state: 'xml-preview-unavailable', width, viewportHeight, viewportCapture: true,
  path: new URL(preview, website).href, status: 503, mockup: xmlUnavailable,
  async check(page) {
    await expect(page.getByText('Teamseed is temporarily unavailable', { exact: true })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: /Bylaws/ })).toBeChecked();
    await expect(page.locator('input[name="shelves"]:checked')).toHaveCount(1);
    await expect(page.getByRole('button', { name: 'Retry preview' })).toBeEnabled();
  },
  async after(page) {
    await stack('up', '--wait', '--wait-timeout', '120', '--no-deps', 'app');
    try {
      const [response] = await Promise.all([
        page.waitForResponse(reply => reply.request().isNavigationRequest() && reply.url() === new URL(preview, website).href),
        page.getByRole('button', { name: 'Retry preview' }).click(),
      ]);
      assert.equal(response.status(), 200);
      await expect(page.getByRole('button', { name: 'Copy XML link' })).toBeVisible();
    } finally {
      await stack('stop', 'app');
    }
  },
}));

await stack('stop', 'app');
try {
  await verify({ slug: 'website-recovery', variant: 'upstream-failure', cases: [...cases, ...xmlCases],
    desktop: [1440, 900], mobileHeight: 820, desktopContext: true, partialRaster: false });
  const results = artifacts('captures/website-recovery/upstream-failure/results.json');
  const rows = JSON.parse(await readFile(results, 'utf8'));
  for (const { state, viewport, comparison } of rows) console.log(state, viewport.width, comparison.changed);
  console.log(results.pathname);
  assert.ok(rows.length === 8 && rows.every(({ comparison }) => comparison?.matches), 'All eight recovery captures must match.');
} finally {
  await stack('up', '--wait', '--wait-timeout', '120', 'app');
}

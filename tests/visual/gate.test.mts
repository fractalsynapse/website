import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import sharp from 'sharp';
import { compareImages } from './images.mts';
import { readCatalog } from './catalog.mts';
import { loadContracts } from '../../packages/contracts/src/approved.ts';
import { evaluatePage, type CaptureEvidence, type VisualException } from './report.mts';

const mockup = 'docs/mockups/example.png';
const page = { id: 'example', path: '/example', screens: [{ file: mockup, digest: 'approved-reference' }] };
const compared = { mockup, state: 'saved', role: 'operator', fixture: 'saved-edition', path: '/example',
  viewport: { width: 390, height: 844 }, actual: 'fresh-capture.png', referenceDigest: 'approved-reference', comparison: { matches: true } };

test('every indexed state, interaction, reference revision and fresh comparison must pass to close a page', () => {
  assert.equal(evaluatePage(page, [compared], true, []).closes, true);
  assert.equal(evaluatePage(page, [], true, []).closes, false);
  assert.equal(evaluatePage(page, [compared], false, []).closes, false);
  assert.equal(evaluatePage(page, [{ ...compared, actual: undefined }], true, []).results[0].status, 'missing capture');
  assert.equal(evaluatePage(page, [{ ...compared, role: undefined }], true, []).results[0].status, 'missing scenario metadata');
  assert.equal(evaluatePage(page, [{ ...compared, error: 'save did not finish' }], true, []).closes, false);
  assert.equal(evaluatePage(page, [{ ...compared, referenceDigest: 'older-reference' }], true, []).closes, false);
  assert.equal(evaluatePage(page, [{ ...compared, comparison: { matches: false } }], true, []).closes, false);
  assert.equal(evaluatePage(page, [compared, { ...compared, mockup: 'docs/mockups/unindexed.png' }], true, []).closes, false);
  assert.equal(evaluatePage(page, [], false, [], false).results[0].status, 'not run');
});

test('the website design index covers the public routes and fallback', async () => {
  const pages = await readCatalog();
  assert.deepEqual(new Set(pages.map(({ id }) => id)), new Set([...Object.keys(loadContracts().routes), 'public-fallback']));
  for (const { id, screens } of pages) {
    if (id !== 'investor-prospectus') assert.ok(screens.length > 0, `Missing approved states for ${id}`);
  }
});

test('Public knowledge XML indexes all eight approved states in both viewports', async () => {
  const page = (await readCatalog()).find(({ id }) => id === 'public-record')!;
  const references = page.screens.filter(screen => screen.file.startsWith('docs/knowledge-xml-mockups/'));
  assert.equal(references.length, 16);
  for (const pairs of Map.groupBy(references, screen => screen.state).values()) {
    assert.deepEqual(pairs.map(screen => screen.viewport), ['Desktop', 'Mobile']);
  }
});

test('an approved exception requires its exact reference and successful associated checks', () => {
  const exception = { page: page.id, mockup, digest: 'approved-reference', approval: 'maintainer decision' };
  assert.equal(evaluatePage(page, [], true, [exception]).closes, true);
  assert.equal(evaluatePage(page, [], false, [exception]).closes, false);
  assert.equal(evaluatePage(page, [], true, [{ ...exception, digest: 'older-reference' }]).closes, false);
  assert.equal(evaluatePage(page, [], true, [{ ...exception, approval: '' }]).closes, false);
});

test('a rendering exception requires the exact fresh capture and its approved browser scenario', () => {
  const exception = { page: page.id, mockup, digest: page.screens[0].digest, approval: 'maintainer decision',
    capture: { digests: ['approved-pixels', 'approved-alternate'], role: compared.role, fixture: compared.fixture,
      state: compared.state, viewport: compared.viewport } };
  const captured = { ...compared, comparison: { matches: false, changed: 2, captureDigest: 'approved-pixels' } };
  const review = (rows: CaptureEvidence[], entry: VisualException = exception, succeeded = true) => evaluatePage(page, rows, succeeded, [entry]);
  assert.equal(review([compared]).results[0].status, 'passed');
  assert.equal(review([captured]).results[0].status, 'approved exception');
  assert.equal(review([captured]).closes, true);
  assert.equal(review([{ ...captured, comparison: { ...captured.comparison, captureDigest: 'approved-alternate' } }]).closes, true);
  assert.equal(review([]).closes, false);
  assert.equal(review([], { ...exception, capture: null }).closes, false);
  assert.equal(review([captured], { ...exception, capture: undefined }).closes, false);
  assert.equal(review([captured], { ...exception, digest: 'older-reference' }).closes, false);
  assert.equal(review([captured], exception, false).closes, false);
  assert.equal(review([{ ...captured, comparison: { ...captured.comparison, captureDigest: 'other-pixels' } }]).closes, false);
  assert.equal(review([{ ...captured, role: 'supplier' }]).closes, false);
  assert.equal(review([{ ...captured, fixture: 'earlier-edition' }]).closes, false);
  assert.equal(review([{ ...captured, state: 'loading' }]).closes, false);
  assert.equal(review([{ ...captured, viewport: { ...captured.viewport, height: 850 } }]).closes, false);
  assert.equal(review([{ ...captured, error: 'save did not finish' }]).closes, false);
});

test('the comparator catches a single changed pixel and a full-page crop', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'teamseed-visual-'));
  const file = (name: string) => join(folder, name + '.png');
  try {
    const image = (pixels: number[], width: number, name: string) => sharp(Buffer.from(pixels), { raw: { width, height: 1, channels: 3 } }).png().toFile(file(name));
    await image([8, 45, 32, 250, 249, 244], 2, 'reference');
    await image([8, 45, 32, 250, 249, 244], 2, 'same');
    await image([8, 45, 32, 250, 248, 244], 2, 'one-pixel');
    await image([8, 44, 32, 250, 249, 244], 2, 'other-pixel');
    await image([8, 45, 32], 1, 'short');
    const compare = (name: string) => compareImages(file('reference'), file(name), file('difference'));
    const identical = await compare('same');
    const changed = await compare('one-pixel');
    const other = await compare('other-pixel');
    assert.equal(identical.matches, true);
    assert.equal(changed.changed, 1);
    assert.equal(other.changed, 1);
    assert.notEqual(identical.captureDigest, changed.captureDigest);
    assert.notEqual(changed.captureDigest, other.captureDigest);
    assert.equal((await compare('short')).matches, false);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});

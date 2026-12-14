import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadContracts, mcpPath } from '../src/approved.ts';
import { legacyTeamseedRedirect } from '../src/legacy-teamseed-paths.ts';
import pin from '../src/teamseed-route-pin.json' with { type: 'json' };

const office = 'http://127.0.0.1:4321';
const website = 'http://127.0.0.1:4322';
const redirect = (url: string, method = 'GET') => legacyTeamseedRedirect({ method, url }, website, office);

test('the website declares the local HTTP operations and browser-only member handoffs', () => {
  const { routes, operations, tools, resources } = loadContracts();
  assert.equal(Object.keys(routes).length, 11);
  assert.equal(operations.size, 9);
  for (const id of ['previewPublicKnowledgeXml', 'downloadPublicKnowledgeXml', 'listPublicKnowledgeXmlTemplates',
    'downloadPublicKnowledgeXmlTemplate', 'downloadPublicKnowledgeXmlSnapshot']) {
    assert.equal(operations.get(id)?.operation['x-policy'].actor, 'public');
  }
  assert.deepEqual(tools, {});
  assert.deepEqual(resources, {});
  assert.equal(mcpPath, null);
  assert.match(pin.revision, /^[a-f0-9]{40}$/);
});

test('legacy aliases preserve the saved path and restrict entry-route inputs', () => {
  for (const route of pin.paths) {
    const path = route.replaceAll(/\{[^}]+\}/g, 'Record_Or-Version_4') + '?tab=arguments&value=a%2Fb';
    for (const method of ['GET', 'HEAD']) assert.deepEqual(redirect(path, method), {
      status: 307,
      headers: { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer', Location: office + path },
    });
  }
  assert.equal(redirect('/sign-in?continue=%2Fwork%2Faccount&extra=1')?.headers.Location,
    office + '/sign-in?continue=%2Fwork%2Faccount');
  assert.equal(redirect('/sign-in/recovery?linked=1&provider=platfolio')?.headers.Location,
    office + '/sign-in/recovery?linked=1');
});

test('only registered routes, typed IDs, and browser read methods receive redirects', () => {
  for (const path of ['/work/nonexistent', '//work/knowledge', '/auth/oidc/callback', '/mcp',
    '/work/knowledge/a%2Fb', '/work/knowledge/!wrong', '/work/knowledge/' + 'a'.repeat(129), '/work#part']) {
    assert.equal(redirect(path), undefined, path);
  }
  assert.equal(redirect('/work/account', 'POST'), undefined);
  assert.equal(legacyTeamseedRedirect({ method: 'GET', url: '/work' }, website, website), undefined);
});

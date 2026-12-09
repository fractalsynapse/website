import assert from 'node:assert/strict';
import { test } from 'node:test';
import { teamseedPublicClient } from '../src/teamseed-public.ts';

test('the website builds an anonymous exact-edition request from allowlisted inputs', async () => {
  const client = teamseedPublicClient('http://127.0.0.1:4321', async (input, init) => {
    assert.equal(String(input), 'http://127.0.0.1:4321/api/v1/public/records/supplier-onboarding?versionId=ver_4');
    assert.equal(init?.credentials, 'omit');
    assert.equal(init?.redirect, 'error');
    assert.equal(init?.headers, undefined);
    return new Response(null, { status: 404 });
  });
  const response = await client.get('getPublicRecord', {
    path: { slug: 'supplier-onboarding' }, query: new URLSearchParams({ versionId: 'ver_4', token: 'ignored' }),
  });
  assert.equal(response.status, 404);
});

test('the website forwards selected shelves and returns the original stream and its download headers', async () => {
  const upstream = new Response('## Original export\r\n', { headers: {
    'Content-Type': 'text/markdown; charset=utf-8', 'Content-Disposition': 'attachment; filename="teamseed-public-knowledge.md"',
    'Cache-Control': 'no-store', 'Set-Cookie': 'internal=ignored',
  } });
  const client = teamseedPublicClient('http://127.0.0.1:4321', async input => {
    assert.equal(String(input), 'http://127.0.0.1:4321/api/v1/public/knowledge-export?shelves=goals&shelves=strategies');
    return upstream;
  });
  const response = await client.download(new URLSearchParams('shelves=goals&shelves=strategies'));
  assert.equal(response.body, upstream.body);
  assert.equal(await response.text(), '## Original export\r\n');
  assert.equal(response.headers.get('content-type'), upstream.headers.get('content-type'));
  assert.equal(response.headers.get('content-disposition'), upstream.headers.get('content-disposition'));
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.headers.has('set-cookie'), false);
});

test('download recovery preserves a throttle retry and reports a failed connection as unavailable', async () => {
  const limited = teamseedPublicClient('http://127.0.0.1:4321', async () => Response.json({
    code: 'rate_limited', message: 'Retry later',
  }, { status: 429, headers: { 'Retry-After': '47' } }));
  const retry = await limited.download(new URLSearchParams());
  assert.equal(retry.status, 429);
  assert.equal(retry.headers.get('retry-after'), '47');
  const unavailable = teamseedPublicClient('http://127.0.0.1:4321', async () => { throw new Error('connection closed'); });
  await assert.rejects(unavailable.download(new URLSearchParams()), { status: 503 });
});

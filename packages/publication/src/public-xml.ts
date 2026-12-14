import type { Context } from 'cordis';
import { OperationProblem } from '../../runtime/src/problem.ts';
import type { WebsiteConfig } from '../../runtime/src/website-config.ts';
import type { OperationInput } from '../../runtime/src/operations.ts';
import type { teamseedPublicClient } from './teamseed-public.ts';

export type PublicXmlSnapshot = {
  snapshotId: string; asOf: string; sha256: string; exactXmlUrl: string; counts: { kind: string; count: number }[];
};
export type PublicXmlSeries = {
  seriesId: string; profile: 'current_edition' | 'template'; scope: { shelves?: string[] };
  xmlUrl: string; audience: 'public'; head: PublicXmlSnapshot | null;
};
export type PublicXmlTemplates = {
  items: { templateId: string; title: string; publicSeries: PublicXmlSeries }[]; nextCursor: string | null;
};

const fileOperations = ['downloadPublicKnowledgeXml', 'downloadPublicKnowledgeXmlTemplate', 'downloadPublicKnowledgeXmlSnapshot'] as const;
const upstreamHeaders = ['Cache-Control', 'Content-Type', 'Content-Disposition', 'Content-Length', 'ETag',
  'Teamseed-Snapshot-Id', 'Teamseed-As-Of', 'Teamseed-SHA256', 'Retry-After', 'X-Content-Type-Options', 'Content-Security-Policy'];

function publicUnavailable() {
  return new OperationProblem(503, 'unavailable', 'The public XML export is unavailable. Try again.');
}

export function localizePublicXml(series: PublicXmlSeries, origin: string): PublicXmlSeries {
  function allowlisted(value: string, pathname: RegExp) {
    const url = new URL(value);
    if (!pathname.test(url.pathname)) throw publicUnavailable();
    return new URL(url.pathname + url.search, origin).href;
  }
  if (series.audience !== 'public') throw publicUnavailable();
  return { ...series, xmlUrl: allowlisted(series.xmlUrl, /^\/api\/v1\/public\/knowledge-xml\/(?:current|templates\/[A-Za-z0-9_-]+)\/file$/),
    head: series.head ? { ...series.head, exactXmlUrl: allowlisted(series.head.exactXmlUrl, /^\/api\/v1\/public\/knowledge-xml\/snapshots\/[A-Za-z0-9_-]+\/file$/) } : null };
}

function requestOptions(input: OperationInput) {
  const query = new URLSearchParams();
  const path: Record<string, string> = {};
  for (const [key, value] of Object.entries(input.path)) path[key] = String(value);
  for (const [key, value] of Object.entries(input.query)) {
    for (const entry of Array.isArray(value) ? value : [value]) query.append(key, String(entry));
  }
  return { query, path, signal: input.signal, ifNoneMatch: input.header['If-None-Match'] as string | undefined };
}

async function upstreamProblem(response: Response) {
  await response.body?.cancel().catch(() => {});
  if (response.status === 404) return new OperationProblem(404, 'not_found', 'This public XML export is unavailable.');
  if (response.status === 400 || response.status === 422) return new OperationProblem(response.status, 'invalid_input', 'The export selection is invalid.');
  if (response.status === 429) {
    const retryAfter = response.headers.get('Retry-After');
    return new OperationProblem(429, 'rate_limited', 'Try fetching the public XML export again later.', undefined,
      retryAfter ? { 'Retry-After': retryAfter } : {});
  }
  return publicUnavailable();
}

export function mountPublicXml(ctx: Context, config: WebsiteConfig, upstream: ReturnType<typeof teamseedPublicClient>) {
  const operations = ctx.teamseedOperations;
  async function read(operation: Parameters<typeof upstream.get>[0], input: OperationInput) {
    let response: Response;
    try { response = await upstream.get(operation, requestOptions(input)); }
    catch { throw publicUnavailable(); }
    if (!response.ok && response.status !== 304) throw await upstreamProblem(response);
    return response;
  }
  ctx.effect(() => operations.register('previewPublicKnowledgeXml', async input => {
    const response = await read('previewPublicKnowledgeXml', input);
    return localizePublicXml(await response.json() as PublicXmlSeries, config.origin);
  }));
  ctx.effect(() => operations.register('listPublicKnowledgeXmlTemplates', async input => {
    const response = await read('listPublicKnowledgeXmlTemplates', input);
    const page = await response.json() as PublicXmlTemplates;
    return { ...page, items: page.items.map(template => ({ ...template, publicSeries: localizePublicXml(template.publicSeries, config.origin) })) };
  }));
  for (const operation of fileOperations) {
    ctx.effect(() => operations.register(operation, async input => {
      const response = await read(operation, input);
      const headers = new Headers({ 'Cache-Control': 'no-store' });
      for (const name of upstreamHeaders) {
        const value = response.headers.get(name);
        if (value) headers.set(name, value);
      }
      if (response.status !== 304 && !response.body) throw publicUnavailable();
      return new Response(response.body, { status: response.status, headers });
    }));
  }
}

import { expandPath } from '../../contracts/src/path.ts';
import { OperationProblem } from '../../runtime/src/problem.ts';

// Anonymous HTTP operations pinned by the website sitemap to Teamseed's public contract.
const bindings = {
  listPublicRecords: ['/api/v1/public/records', ['q', 'type', 'kind', 'objectiveSlug', 'goalSlug', 'cursor', 'limit']],
  getPublicRecord: ['/api/v1/public/records/{slug}', ['versionId']],
  previewPublicKnowledgeExport: ['/api/v1/public/knowledge-export/preview', ['shelves']],
  downloadPublicKnowledgeExport: ['/api/v1/public/knowledge-export', ['shelves']],
  previewPublicKnowledgeXml: ['/api/v1/public/knowledge-xml/current/preview', ['shelves']],
  downloadPublicKnowledgeXml: ['/api/v1/public/knowledge-xml/current/file', ['shelves', 'attachment']],
  listPublicKnowledgeXmlTemplates: ['/api/v1/public/knowledge-xml/templates', ['cursor']],
  downloadPublicKnowledgeXmlTemplate: ['/api/v1/public/knowledge-xml/templates/{templateId}/file', ['attachment']],
  downloadPublicKnowledgeXmlSnapshot: ['/api/v1/public/knowledge-xml/snapshots/{snapshotId}/file', ['attachment']],
} as const;

export function teamseedPublicClient(origin: string, request = fetch) {
  async function get(operation: keyof typeof bindings, options: {
    path?: Record<string, string>; query?: URLSearchParams; signal?: AbortSignal; ifNoneMatch?: string;
  } = {}) {
    const [path, allowed] = bindings[operation];
    const url = new URL(expandPath(path, options.path ?? {}), origin);
    for (const key of allowed) {
      for (const value of options.query?.getAll(key) ?? []) url.searchParams.append(key, value);
    }
    const deadline = new AbortController();
    const timer = setTimeout(() => deadline.abort(), 10_000);
    const signal = options.signal ? AbortSignal.any([deadline.signal, options.signal]) : deadline.signal;
    try {
      return await request(url, { signal, redirect: 'error', credentials: 'omit',
        ...(options.ifNoneMatch && { headers: { 'If-None-Match': options.ifNoneMatch } }) });
    } finally {
      // Bound the connection and response headers without limiting the time or size of a successful stream.
      clearTimeout(timer);
    }
  }

  async function download(query: URLSearchParams, signal?: AbortSignal) {
    let upstream: Response;
    try { upstream = await get('downloadPublicKnowledgeExport', { query, signal }); }
    catch { throw new OperationProblem(503, 'unavailable', 'The public export is unavailable. Try again.'); }
    const headers = new Headers({ 'Cache-Control': 'no-store' });
    if (upstream.ok && upstream.body) {
      for (const name of ['Content-Type', 'Content-Disposition', 'Cache-Control']) {
        const value = upstream.headers.get(name);
        if (value) headers.set(name, value);
      }
      return new Response(upstream.body, { status: upstream.status, headers });
    }
    const retryAfter = upstream.headers.get('Retry-After');
    if (upstream.status === 429 && retryAfter) headers.set('Retry-After', retryAfter);
    if ([400, 422, 429].includes(upstream.status)) {
      const problem = await upstream.json().catch(() => null);
      if (problem && typeof problem.code === 'string' && typeof problem.message === 'string') {
        return Response.json(problem, { status: upstream.status, headers });
      }
    } else await upstream.body?.cancel().catch(() => {});
    throw new OperationProblem(503, 'unavailable', 'The public export is unavailable. Try again.');
  }

  return { get, download };
}

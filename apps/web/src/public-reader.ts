import type { PublicBook } from '../../../packages/publication/src/public-records.ts';
import { teamseedPublicClient } from '../../../packages/publication/src/teamseed-public.ts';
import { readWebsiteConfig } from '../../../packages/runtime/src/website-config.ts';

type PublicOperation = Exclude<Parameters<ReturnType<typeof teamseedPublicClient>['get']>[0], 'downloadPublicKnowledgeExport'>;

export async function readTeamseedPublic<T>(request: Request, operation: PublicOperation,
  query?: URLSearchParams, path?: Record<string, string>): Promise<T | null | undefined> {
  const client = teamseedPublicClient(readWebsiteConfig().teamseedApiOrigin);
  try {
    const response = await client.get(operation, { path, query, signal: request.signal });
    if (response.ok) return await response.json() as T;
    await response.body?.cancel();
    if (response.status === 404) return null;
  } catch {
    // Treat an unsuccessful required read independently from a confirmed hidden record.
  }
}

export async function loadPublicBook(request: Request, slug: string, versionId?: string) {
  const query = versionId ? new URLSearchParams({ versionId }) : undefined;
  return readTeamseedPublic<PublicBook>(request, 'getPublicRecord', query, { slug });
}

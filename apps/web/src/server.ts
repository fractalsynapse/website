import type { IncomingMessage, ServerResponse } from 'node:http';
import { fileURLToPath } from 'node:url';
import type { Context } from 'cordis';
import sirv from 'sirv';
import { legacyTeamseedRedirect } from '../../../packages/contracts/src/legacy-teamseed-paths.ts';
import type { WebsiteConfig } from '../../../packages/runtime/src/website-config.ts';

type NodeHandler = (request: IncomingMessage, response: ServerResponse) => void | Promise<void>;

declare module 'cordis' {
  interface Context {
    websiteWeb: NodeHandler;
  }
}

export const webGateway = {
  async apply(ctx: Context, config: WebsiteConfig) {
    const dist = new URL('../../../dist/', import.meta.url);
    const { handler }: { handler: NodeHandler } = await import(new URL('server/entry.mjs', dist).href);
    const assets = sirv(fileURLToPath(new URL('client/', dist)));
    ctx.provide('websiteWeb', (request, response) => {
      const redirect = legacyTeamseedRedirect(request, config.origin, config.teamseedBrowserOrigin);
      if (redirect) {
        response.writeHead(redirect.status, redirect.headers).end();
        return;
      }
      assets(request, response, () => {
        void Promise.resolve(handler(request, response)).catch((error) => {
          console.error('The website page could not render.', error);
          if (response.headersSent) return response.destroy();
          response.writeHead(503, { 'Cache-Control': 'no-store' }).end('The page is unavailable.');
        });
      });
    });
  },
};

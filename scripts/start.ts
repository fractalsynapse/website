import { createServer } from 'node:http';
import { once } from 'node:events';
import { getRequestListener } from '@hono/node-server';
import { Context } from 'cordis';
import type { Pool } from 'pg';
import { apiGateway, apiPrefix } from '../apps/api/src/gateway.ts';
import { webGateway } from '../apps/web/src/server.ts';
import { loadContracts } from '../packages/contracts/src/approved.ts';
import { inquiryPlugin } from '../packages/inquiries/src/plugin.ts';
import { websitePublicPlugin } from '../packages/publication/src/website-public-plugin.ts';
import { createMounts, requireServices, type GatewayMounts } from '../packages/runtime/src/mounts.ts';
import { createOperations, type Operations } from '../packages/runtime/src/operations.ts';
import { createPool } from '../packages/runtime/src/postgres.ts';
import { readWebsiteConfig } from '../packages/runtime/src/website-config.ts';

declare module 'cordis' {
  interface Context {
    teamseedMounts: GatewayMounts;
    teamseedPool: Pool;
    teamseedOperations: Operations;
  }
}

const websiteServices = {
  async apply(ctx: Context) {
    const pool = createPool();
    const mounts = createMounts();
    ctx.effect(() => () => pool.end());
    async function checkIntake() {
      const { rows: [row] } = await pool.query<{ ready: boolean }>(`
        SELECT to_regclass('public_inquiries') IS NOT NULL
          AND to_regclass('public_inquiry_deliveries') IS NOT NULL
          AND to_regclass('idempotent_writes') IS NOT NULL AS ready
      `);
      if (!row?.ready) throw new Error('The website inquiry schema is unavailable.');
    }
    await checkIntake();
    ctx.provide('teamseedPool', pool);
    ctx.provide('teamseedMounts', mounts);
    ctx.provide('teamseedOperations', createOperations(loadContracts()));
    ctx.effect(() => mounts.register('/readyz', async () => {
      try {
        await checkIntake();
        return Response.json({ status: 'ready' });
      } catch {
        return Response.json({ status: 'unavailable' }, { status: 503 });
      }
    }, { exact: true }));
  },
};

const config = readWebsiteConfig();
const root = new Context();
try {
  await root.use(websiteServices);
  for (const feature of [inquiryPlugin, websitePublicPlugin]) {
    requireServices(root, feature.inject);
    await root.use(feature, config);
  }
  requireServices(root, apiGateway.inject);
  await root.use(apiGateway);
  await root.use(webGateway, config);

  const mounts = root.teamseedMounts;
  const render = root.websiteWeb;
  if (!mounts.match(apiPrefix) || !render) throw new Error('A required website gateway is missing.');
  for (const id of root.teamseedOperations.contracts.operations.keys()) {
    if (!root.teamseedOperations.has(id)) throw new Error(`The website is missing its ${id} operation.`);
  }

  const dispatch = getRequestListener((request) => {
    return mounts.match(request.url)?.(request) ?? new Response(null, { status: 404 });
  }, { overrideGlobalObjects: false });
  const server = createServer((request, response) => {
    if (mounts.match(new URL(request.url ?? '/', config.origin))) void dispatch(request, response);
    else void render(request, response);
  });
  const port = Number(process.env.PORT ?? (new URL(config.origin).port || 4322));
  server.listen(port, process.env.HOST ?? '127.0.0.1');
  await once(server, 'listening');
  console.log(`Fractal Synapse website is ready at ${config.origin}.`);

  const stopped = once(server, 'close');
  const stop = () => server.close();
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
  try { await stopped; }
  finally {
    process.removeListener('SIGINT', stop);
    process.removeListener('SIGTERM', stop);
  }
} finally { await root.fiber.dispose(); }

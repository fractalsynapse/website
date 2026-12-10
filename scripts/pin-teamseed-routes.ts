import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import type { SiteRoute } from '../packages/contracts/src/approved.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const catalog = resolve(root, 'packages/contracts/src/teamseed-route-pin.json');
const checkout = resolve(process.env.WEBSITE_TEAMSEED_CHECKOUT ?? resolve(root, '../teamseed'));
const revision = process.argv[2] ?? JSON.parse(readFileSync(catalog, 'utf8')).revision;
if (!/^[a-f0-9]{40}$/.test(revision)) throw new Error('Specify an exact Teamseed contract revision.');

function workPaths(commit: string) {
  const { routes }: { routes: Record<string, SiteRoute> } = parse(execFileSync('git',
    ['show', `${commit}:docs/sitemap.yaml`], { cwd: checkout, encoding: 'utf8' }));
  return Object.values(routes).map(({ path }) => path).filter(path => /^\/work(?:\/|$)/.test(path)).sort();
}

const paths = workPaths(revision);
const historical = workPaths('c30e6c759860bc5a48fae444aeb08d3510f62d31');
for (const path of historical) if (!paths.includes(path)) throw new Error(`The Teamseed pin lacks the released path ${path}.`);
writeFileSync(catalog, `${JSON.stringify({ revision, paths }, null, 2)}\n`);

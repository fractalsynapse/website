import type { IncomingMessage } from 'node:http';
import { readApprovedFile } from './files.ts';
import pin from './teamseed-route-pin.json' with { type: 'json' };

type Handoff = { methods: string[]; status: number; headers: Record<string, string>;
  workRoutes: { parameterPattern: string }; entryRoutes: Record<string, string[]> };
const { browserHandoffs: { legacyTeamseed: rules } } = readApprovedFile<{ browserHandoffs: { legacyTeamseed: Handoff } }>('sitemap.yaml');
const parameter = new RegExp(rules.workRoutes.parameterPattern);
const workRoutes = pin.paths.map(path => path.split('/'));

function isMemberPath(path: string) {
  const parts = path.split('/');
  return workRoutes.some(route => route.length === parts.length && route.every((segment, index) =>
    segment.startsWith('{') ? parameter.test(parts[index]) : segment === parts[index]));
}

export function legacyTeamseedRedirect(request: Pick<IncomingMessage, 'method' | 'url'>, website: string, portal: string) {
  const raw = request.url;
  if (!request.method || !rules.methods.includes(request.method) || !raw || website === portal || /[#\u0000-\u001f\u007f]/.test(raw)) return;
  const separator = raw.indexOf('?');
  const path = separator === -1 ? raw : raw.slice(0, separator);
  const search = separator === -1 ? '' : raw.slice(separator + 1);
  if (isMemberPath(path)) return { status: rules.status, headers: { ...rules.headers, Location: portal + raw } };
  if (!Object.hasOwn(rules.entryRoutes, path)) return;
  const incoming = new URLSearchParams(search);
  const accepted = new URLSearchParams([...incoming].filter(([key]) => rules.entryRoutes[path].includes(key)));
  const location = new URL(path, portal);
  location.search = accepted.toString();
  return { status: rules.status, headers: { ...rules.headers, Location: location.href } };
}

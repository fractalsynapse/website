function readOrigin(value: string, name: string) {
  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.href !== `${url.origin}/`) {
    throw new Error(`${name} must be an HTTP or HTTPS origin.`);
  }
  return url.origin;
}

export function readWebsiteConfig(env = process.env) {
  return {
    origin: readOrigin(env.WEBSITE_ORIGIN ?? 'http://127.0.0.1:4322', 'WEBSITE_ORIGIN'),
    teamseedApiOrigin: readOrigin(env.TEAMSEED_PUBLIC_API_ORIGIN ?? 'http://127.0.0.1:4321', 'TEAMSEED_PUBLIC_API_ORIGIN'),
    teamseedBrowserOrigin: readOrigin(env.TEAMSEED_BROWSER_ORIGIN ?? 'http://127.0.0.1:4321', 'TEAMSEED_BROWSER_ORIGIN'),
    mailpitOrigin: readOrigin(env.WEBSITE_MAILPIT_ORIGIN ?? 'http://127.0.0.1:18085', 'WEBSITE_MAILPIT_ORIGIN'),
  };
}

export type WebsiteConfig = ReturnType<typeof readWebsiteConfig>;

export function memberPortalLink(entry?: 'platfolio' | 'membership') {
  const url = new URL('/sign-in', readWebsiteConfig().teamseedBrowserOrigin);
  if (entry === 'platfolio') url.searchParams.set('provider', 'platfolio');
  if (entry === 'membership') url.searchParams.set('continue', '/work/account/membership');
  return url.href;
}

import type { Context } from 'cordis';
import type { WebsiteConfig } from '../../runtime/src/website-config.ts';
import { publicSite } from './corporate.ts';
import { downloadProspectus } from './prospectus.ts';
import { mountPublicXml } from './public-xml.ts';
import { teamseedPublicClient } from './teamseed-public.ts';

export const websitePublicPlugin = {
  inject: ['teamseedOperations'],
  apply(ctx: Context, config: WebsiteConfig) {
    const { teamseedOperations: operations } = ctx;
    const governance = teamseedPublicClient(config.teamseedApiOrigin);
    mountPublicXml(ctx, config, governance);
    ctx.effect(() => operations.register('getPublicSite', () => publicSite()));
    ctx.effect(() => operations.register('downloadInvestorProspectus', downloadProspectus));
    ctx.effect(() => operations.register('downloadPublicKnowledgeExport', ({ query, signal }) => {
      const selection = new URLSearchParams();
      if (Array.isArray(query.shelves)) for (const shelf of query.shelves) selection.append('shelves', shelf);
      return governance.download(selection, signal);
    }));
  },
};

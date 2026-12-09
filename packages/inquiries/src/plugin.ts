import type { Context } from 'cordis';
import type { WebsiteConfig } from '../../runtime/src/website-config.ts';
import { pollTask } from '../../runtime/src/poll-task.ts';
import { deliverNextInquiry, mailpitDelivery } from './delivery.ts';
import type { InquiryInput } from './fields.ts';
import { submitInquiry } from './records.ts';

export const inquiryPlugin = {
  inject: ['teamseedOperations', 'teamseedPool'],
  apply(ctx: Context, config: WebsiteConfig) {
    const pool = ctx.teamseedPool;
    const send = mailpitDelivery(config.mailpitOrigin);
    // Keep the existing intake and receipt scope when historical inquiries are imported into the site database.
    const workspaceId = 'ws_fractal_synapse';
    ctx.effect(() => ctx.teamseedOperations.register('submitPublicInquiry', ({ body, header, browserCookie, browserOrigin }) =>
      submitInquiry(pool, body as InquiryInput, { workspaceId, expectedOrigin: config.origin, receivedOrigin: browserOrigin,
        cookie: browserCookie, csrf: typeof header['X-CSRF-Token'] === 'string' ? header['X-CSRF-Token'] : null,
        idempotencyKey: String(header['Idempotency-Key']) })));

    ctx.effect(() => pollTask(() => deliverNextInquiry(pool, workspaceId, send),
      () => console.error('The local inquiry delivery queue could not be read.')));
  },
};

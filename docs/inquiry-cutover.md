# Inquiry cutover and rollback proposal

After the replacement is verified, the Fractal Synapse website owns contact and investor inquiry intake, receipts, and delivery. Teamseed keeps identity, investor invitations, and admission. Rehearse the move in the disposable single-stack audit before using it on an existing installation. [Website extraction review](website-split-review.md) · [Teamseed backup procedure](../../teamseed/docs/local-development.md#back-up-and-restore-a-local-installation)

## Preserve the whole receipt

Transfer these rows for the recorded Fractal Synapse installation only. The destination uses the same private inquiry scope, normalized request digest, and browser proof for replay. It carries no Teamseed identity or governance data. [Website inquiry schema](../config/postgres/website/021_public_inquiries.sql) · [Idempotent write schema](../config/postgres/website/002_idempotent_writes.sql) · [Intake transaction](../packages/inquiries/src/records.ts)

| Source | Data and verification |
| --- | --- |
| `public_inquiries` | Preserve receipt ID and accepted time, topic, original contact data, and browser digest. The stored digest identifies the retry scope and supports the existing submission throttle. |
| `public_inquiry_deliveries` | Preserve one delivery record per receipt, including attempt count, next attempt time, and delivered time. Reconcile any possibly accepted delivery against the retained inbox before resuming. |
| `idempotent_writes` | Copy only `submitPublicInquiry` with the `public-inquiry` target for the source installation. Keep the same key, browser digest, normalized request digest, and receipt. One saved intent must match each imported receipt. |

Serve the website’s forms and inquiry endpoint on the original corporate origin during cutover. Keep the unexpired host-only inquiry cookie and the same input normalization so a pending retry in an open form can recover its receipt. The website issues its own anonymous proof on fresh visits and checks its own origin. The Teamseed portal has its own session handling. Use distinct hostnames during the integrated audit so ports alone cannot hide cookie overlap. The released form retains its retry key in the open page. A reload that loses the original key, an expired proof, or a move to a different hostname is outside automatic replay. [Browser proof code](../packages/access/src/browser-intents.ts) · [Form retry code](../packages/ui/src/work/useBrowserOperation.ts) · [HTTP cookie scope](https://www.rfc-editor.org/rfc/rfc6265.html#section-5.4)

## Proposed cutover sequence

1. Record the exact Teamseed and website builds and their locks. Verify the public library, old exact citations, and portal entry with both builds before switching the corporate origin. Prepare the website schema and keep its inquiry intake and worker stopped.
2. Pause the old inquiry endpoint and gracefully stop the old delivery worker. Wait for its current attempt to settle. Keep the old Mailpit inbox available to reconcile requests the sink may already have accepted. The released Compose configuration does not persist Mailpit’s database across container replacement. If the inbox cannot be kept available, preserve its delivery evidence before replacing it and resolve ambiguous attempts before sending again. [Released worker](../packages/inquiries/src/delivery.ts) · [Mailpit storage](https://mailpit.axllent.org/docs/configuration/email-storage/) · [SMTP acknowledgement and retry](https://www.rfc-editor.org/rfc/rfc5321.html#section-4.5.3.2.6)
3. Capture the pre-cutover Teamseed and Keycloak databases and export volume using the existing backup procedure. Take a consistent, scope-filtered inquiry bundle from the paused source. Record its checksum, scope, and counts. The bundle contains inquiry contents. Keep it in the same protected storage as the backup. [Draft export](website-contract-draft/export-inquiries.sql) · [PostgreSQL snapshot backup](https://www.postgresql.org/docs/18/app-pgdump.html)
4. Import the bundle into the website database while its writers remain disabled. The draft checks exactly one manifest, reconciles every inquiry with a delivery and matching replay receipt, and verifies equality after insert before committing. A truncated or inconsistent bundle aborts the transaction. An exact replay before cutover can safely run again. A conflicting existing receipt or changed delivery state requires investigation before retry. [Draft import](website-contract-draft/import-inquiries.sql)
5. Reconcile pending attempts while both applications are stopped. For each verified acceptance in the old inbox, record the inquiry reference, exact message ID, and reconciliation time. Mark the matching pending row delivered in the website database so its worker will skip it. Leave confirmed unsent rows pending. Resolve an unknown outcome before starting the website.
6. Start the website on the corporate origin. Intake and its delivery worker start together. Exercise a lost-response retry using the original browser and key, and verify the original receipt ID and accepted time. Confirm that previously delivered and reconciled records produce no new mail and that each pending unsent inquiry is delivered once. Submit a new contact and investor inquiry and verify their respective inboxes. Recheck that reports and member deep links still enter Teamseed. Keep the pre-cutover backup until the restore rehearsal passes.

The draft SQL uses PostgreSQL client service names for explicit source and destination connections. Set up those local connections with separate credentials before rehearsing. The commands assume the projects’ writers are stopped and should run from the website checkout.

```sh
umask 077
bundle=$(mktemp)
psql -Xq -d service=teamseed_source -v workspace_id=ws_fractal_synapse \
  -f docs/website-contract-draft/export-inquiries.sql > "$bundle"
sha256sum "$bundle"
psql -Xq -d service=website_destination -v workspace_id=ws_fractal_synapse \
  -f docs/website-contract-draft/import-inquiries.sql < "$bundle"
```

## Rollback boundary

Before the website accepts a new inquiry or sends mail, pause its writers and return intake to the untouched source. Verify the pre-cutover receipt and old worker before reopening the original endpoint.

After the website creates an inquiry or changes delivery state, the website database has newer records. Keep its intake and worker as the source of truth while rolling back the presentation or Teamseed independently. Restore the archived Teamseed bundle only after accounting for newer governance records as well.

If intake must move back, stop both writers and save scoped bundles from both databases. A direct import aborts when an existing delivery record disagrees with the incoming bundle. Resolve each difference by exact inquiry ID and retained inbox evidence before importing again. Preserve the verified delivery timestamp, attempt count, and next attempt time. The replay record must still match the original browser and exact receipt. After reconciliation, repeat the import and verify that both databases contain the same scoped receipt, delivery, and replay records. Reopen the original endpoint and retry an inquiry accepted by the website. Verify that the receipt is unchanged and that only a new submission generates mail on the restored service. [Import integrity checks](website-contract-draft/import-inquiries.sql) · [Saved delivery fields](../packages/inquiries/src/delivery.ts)

## Rehearsal evidence

Disposable audit `teamseed-audit-1453713` built and started Teamseed under its single-stack runner. The live application accepted three synthetic inquiries and returned the same receipt on each same-intent retry. The export omitted other workspace rows and a different operation’s replay record. The staged PostgreSQL import retained the exact fields for all three inquiries, deliveries, and replay records, including a settled delivery and two simulated pending states. A second import produced the same transfer records. A truncated bundle failed before writing, and a destination conflict rolled back all inserts in the test transaction. The runner removed its containers and volumes. The website application and its delivery worker were outside this rehearsal.

Run the [database rehearsal](website-contract-draft/verify-inquiry-transfer.mjs) from the Teamseed checkout using the same runner and a sibling website checkout.

```sh
npm run audit -- node ../fractalsynapse-website/docs/website-contract-draft/verify-inquiry-transfer.mjs
```

| Reviewed draft | SHA-256 used in the database rehearsal |
| --- | --- |
| [Export SQL](website-contract-draft/export-inquiries.sql) | `111b2dddcac8c7aeaf8b25d1b98cb1733f98cf909b4318db2b31d5acb205cce1` |
| [Import SQL](website-contract-draft/import-inquiries.sql) | `4dbc5722d954be24f10d97332e274189fc7d4e4ceedb719e7e413c88cd40a3c3` |

In `teamseed-audit-2279142` the two Phase 4 applications used their own databases and inboxes. The source accepted a live request whose response the browser never received. After stopping both applications, the runner imported into the website database twice and reproduced the original transfer bytes. It first reopened Teamseed and verified the original receipt on a dry rollback. It then started only the website at the original corporate address. The same open form retried with the same key and recovered the original receipt ID and accepted time. The website rejected a different origin and changed values under the original key. The delivered receipt stayed in the source inbox once, and a new submission reached only the website inbox once. The runner removed the disposable resources. [Live rehearsal](../../teamseed/tests/acceptance/inquiry-cutover.test.mjs)

The pending-delivery rehearsal in `teamseed-audit-2329295` recorded two additional synthetic inquiries. The old app failed a real delivery attempt for one inquiry while its inbox address was unreachable. For the other, the old inbox accepted the message and the test reconstructed an interrupted worker’s pending row. With both applications stopped, the test verified the old message ID and recorded reconciliation in the destination. The website delivered the unsent inquiry once, skipped the reconciled and previously delivered records, rejected invalid browser proof, and retained the delivery results across restart. The runner exited successfully and removed its disposable resources. [Delivery rehearsal](../../teamseed/tests/acceptance/inquiry-cutover.test.mjs)

Audit `teamseed-audit-2346404` extended the rollback through an inquiry accepted and delivered by the website. The first reverse import aborted and left the original database unchanged because two delivery records differed. After checking the exact messages in their retained inboxes, the test reconciled those two delivery rows, reran the import twice, and verified equality of all scoped records. The restored Teamseed endpoint returned the same website receipt to the original browser, delivered a new inquiry once, and left the existing inbox counts unchanged. The runner removed its disposable resources. [Rollback rehearsal](../../teamseed/tests/acceptance/inquiry-cutover.test.mjs)

Run the live rehearsal from the Teamseed checkout against the approved Phase 4 overlap. The test changes the port binding of the disposable website only.

```sh
npm run audit -- phase-4-website node --test tests/acceptance/inquiry-cutover.test.mjs
```

The migration is reviewed separately from the website’s locked API. These rehearsals used synthetic records and the compatible Phase 4 builds. Repeat applicable checks with the approved release builds before cutover. The [website page and fixture map](website-split-review.md#visual-handoff) remains the source for browser and visual coverage.

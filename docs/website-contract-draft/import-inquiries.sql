-- Proposed destination transfer. Run before enabling website intake or its worker.
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL TIME ZONE 'UTC';

CREATE TEMP TABLE inquiry_transfer (
  kind text NOT NULL CHECK (kind IN ('manifest', 'inquiry', 'delivery', 'replay')),
  value jsonb NOT NULL CHECK (jsonb_typeof(value) = 'object')
) ON COMMIT DROP;
\copy inquiry_transfer FROM pstdin WITH (FORMAT csv)

CREATE TEMP TABLE transfer_scope ON COMMIT DROP AS SELECT :'workspace_id'::text AS id;
CREATE TEMP TABLE staged_inquiries (LIKE public_inquiries INCLUDING ALL) ON COMMIT DROP;
CREATE TEMP TABLE staged_deliveries (LIKE public_inquiry_deliveries INCLUDING ALL) ON COMMIT DROP;
CREATE TEMP TABLE staged_replays (LIKE idempotent_writes INCLUDING ALL) ON COMMIT DROP;

INSERT INTO staged_inquiries
SELECT (jsonb_populate_record(NULL::public_inquiries, value)).* FROM inquiry_transfer WHERE kind = 'inquiry';
INSERT INTO staged_deliveries
SELECT (jsonb_populate_record(NULL::public_inquiry_deliveries, value)).* FROM inquiry_transfer WHERE kind = 'delivery';
INSERT INTO staged_replays
SELECT (jsonb_populate_record(NULL::idempotent_writes, value)).* FROM inquiry_transfer WHERE kind = 'replay';

DO $validate$
DECLARE
  scope text := (SELECT id FROM transfer_scope);
BEGIN
  IF scope = '' OR (SELECT count(*) FROM inquiry_transfer WHERE kind = 'manifest') <> 1 OR
    (SELECT value FROM inquiry_transfer WHERE kind = 'manifest') IS DISTINCT FROM jsonb_build_object(
      'format', 1, 'workspace', scope,
      'inquiries', (SELECT count(*) FROM staged_inquiries),
      'deliveries', (SELECT count(*) FROM staged_deliveries),
      'replays', (SELECT count(*) FROM staged_replays)
    ) THEN
    RAISE EXCEPTION 'The inquiry bundle manifest or scope does not match its staged rows';
  END IF;

  IF EXISTS (SELECT 1 FROM staged_inquiries WHERE workspace_id <> scope) OR
    EXISTS (
      SELECT 1 FROM staged_inquiries i FULL JOIN staged_deliveries d ON i.id = d.inquiry_id
      WHERE i.id IS NULL OR d.inquiry_id IS NULL
    ) THEN
    RAISE EXCEPTION 'The inquiry bundle has an out-of-scope inquiry or unmatched delivery';
  END IF;

  IF EXISTS (
    SELECT 1 FROM staged_inquiries i LEFT JOIN staged_replays r ON i.id = r.result->>'id'
    GROUP BY i.id HAVING count(r.actor_id) <> 1
  ) OR EXISTS (
    SELECT 1 FROM staged_replays r LEFT JOIN staged_inquiries i ON i.id = r.result->>'id'
    WHERE i.id IS NULL OR r.workspace_id <> scope OR r.actor_id <> i.browser_digest
      OR r.operation_id <> 'submitPublicInquiry' OR r.target_id <> 'public-inquiry'
      OR r.result - 'id' - 'receivedAt' <> '{}'::jsonb
      OR (r.result->>'receivedAt')::timestamptz IS DISTINCT FROM date_trunc('milliseconds', i.received_at)
  ) THEN
    RAISE EXCEPTION 'The inquiry bundle has missing or mismatched replay evidence';
  END IF;
END
$validate$;

INSERT INTO public_inquiries SELECT * FROM staged_inquiries ON CONFLICT DO NOTHING;
INSERT INTO public_inquiry_deliveries SELECT * FROM staged_deliveries ON CONFLICT DO NOTHING;
INSERT INTO idempotent_writes SELECT * FROM staged_replays ON CONFLICT DO NOTHING;

DO $reconcile$
BEGIN
  IF EXISTS (TABLE staged_inquiries EXCEPT TABLE public_inquiries) OR
    EXISTS (TABLE staged_deliveries EXCEPT TABLE public_inquiry_deliveries) OR
    EXISTS (TABLE staged_replays EXCEPT TABLE idempotent_writes) THEN
    RAISE EXCEPTION 'The destination has conflicting inquiry records, delivery state, or replay evidence';
  END IF;
END
$reconcile$;

COMMIT;

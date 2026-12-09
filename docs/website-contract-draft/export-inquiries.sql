-- Proposed transfer from the quiescent combined release. Keep stdout private.
\set ON_ERROR_STOP on
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL TIME ZONE 'UTC';

COPY (
  WITH inquiries AS (
    SELECT * FROM public_inquiries WHERE workspace_id = :'workspace_id'
  ), deliveries AS (
    SELECT delivery.* FROM public_inquiry_deliveries delivery
    JOIN inquiries inquiry ON inquiry.id = delivery.inquiry_id
  ), replays AS (
    SELECT * FROM idempotent_writes
    WHERE workspace_id = :'workspace_id'
      AND operation_id = 'submitPublicInquiry' AND target_id = 'public-inquiry'
  )
  SELECT 'manifest', jsonb_build_object(
    'format', 1, 'workspace', :'workspace_id',
    'inquiries', (SELECT count(*) FROM inquiries),
    'deliveries', (SELECT count(*) FROM deliveries),
    'replays', (SELECT count(*) FROM replays)
  )
  UNION ALL SELECT 'inquiry', to_jsonb(inquiry) FROM inquiries inquiry
  UNION ALL SELECT 'delivery', to_jsonb(delivery) FROM deliveries delivery
  UNION ALL SELECT 'replay', to_jsonb(replay) FROM replays replay
) TO STDOUT WITH (FORMAT csv);

COMMIT;

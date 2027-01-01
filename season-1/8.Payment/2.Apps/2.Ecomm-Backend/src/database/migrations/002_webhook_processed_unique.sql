-- Rejected webhook attempts must keep their audit row, but only one PROCESSED
-- row per (gateway, gateway payment, event) is allowed for idempotency.
ALTER TABLE webhook_events
  DROP CONSTRAINT IF EXISTS webhook_events_gateway_id_gateway_payment_id_event_type_key;

CREATE UNIQUE INDEX uq_webhook_events_processed
  ON webhook_events(gateway_id, gateway_payment_id, event_type)
  WHERE status = 'PROCESSED';

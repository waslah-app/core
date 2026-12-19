-- WASLA CORE — migration 0038 down: one global channel scope again.
--
-- Refuses rather than loses data: once two scopes hold a link for the same
-- channel value, the old UNIQUE (channel_type, external_id) cannot hold, and
-- dropping either row would delete a product's link. In that case the rollback
-- stops with an error and nothing changes.

BEGIN;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM identity_link GROUP BY channel_type, external_id HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION '0038 down refused: a channel value is linked in more than one scope (ADR 0038)';
  END IF;
END
$$;

ALTER TABLE identity_link DROP CONSTRAINT IF EXISTS identity_link_system_channel_key;
ALTER TABLE identity_link
    ADD CONSTRAINT identity_link_channel_type_external_id_key UNIQUE (channel_type, external_id);
ALTER TABLE identity_link DROP CONSTRAINT IF EXISTS identity_link_system_check;
ALTER TABLE identity_link DROP COLUMN IF EXISTS system;

DELETE FROM schema_migrations WHERE version = '0038_identity_link_system_scope';

COMMIT;

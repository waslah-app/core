-- WASLA CORE — migration 0038: channel links resolve per product (owner decision D-01)
-- Forward only. No row's value changes, and no row is deleted.
-- Rollback: db/migrations/0038_identity_link_system_scope.down.sql
--
-- Owner decision D-01 (2026-12-19): there is no automatic linking between the
-- identities of different WASLA products, whether by name, phone, e-mail or any
-- other evidence. Until now `identity_link` was unique on (channel_type,
-- external_id), so two products that verified the same phone were resolved to
-- one CORE identity (ADR 0027 Decision 5, and the note dated 2026-12-19). This
-- migration makes the resolution scope part of the key (ADR 0038):
--
--   * `system` names the scope: 'wasla-core' for identities CORE registers
--     itself, or the product that made the link through /v1/account-links;
--   * every existing row gets 'wasla-core' through the column default. Adding a
--     column with a constant default is a catalogue change, not a table
--     rewrite, and no row's values change;
--   * the key becomes (system, channel_type, external_id), so a product's link
--     never collides with, or resolves to, another scope's link for the same
--     value.
--
-- Historical cross-product links (one identity already linked from two
-- products) are kept as they are. D-01 does not authorise deleting or
-- rewriting them; whether to separate them is an owner decision.

BEGIN;

ALTER TABLE identity_link
    ADD COLUMN IF NOT EXISTS system text NOT NULL DEFAULT 'wasla-core';

ALTER TABLE identity_link
    ADD CONSTRAINT identity_link_system_check
    CHECK (system IN ('wasla-core', 'wasla-market', 'wasla-move', 'wasla-trust'));

ALTER TABLE identity_link DROP CONSTRAINT IF EXISTS identity_link_channel_type_external_id_key;
ALTER TABLE identity_link
    ADD CONSTRAINT identity_link_system_channel_key UNIQUE (system, channel_type, external_id);

COMMENT ON COLUMN identity_link.system IS
  'Resolution scope (0038, owner decision D-01): wasla-core, or the product whose account link created this channel link. A channel resolves a person only inside its own scope.';

INSERT INTO schema_migrations (version) VALUES ('0038_identity_link_system_scope')
  ON CONFLICT (version) DO NOTHING;

COMMIT;

#!/usr/bin/env node
// wasla-backup — generic CLI over the v2 contract. Configuration by environment only;
// no value is ever printed. Names are provider-neutral (no SUPABASE_*, no NEON_*):
//
//   BACKUP_PRODUCT              core | market | move-pro | trust | tools
//   BACKUP_SERVICE              e.g. wasla-market
//   BACKUP_SOURCE_ID            short non-secret id of the source, e.g. market-prod-pg
//   BACKUP_SOURCE_ENGINE        postgresql (default) | file-snapshot
//   BACKUP_SOURCE_DATABASE_URL  postgresql://… (read-only role)       [postgresql]
//   BACKUP_SOURCE_FILES         comma-separated paths                  [file-snapshot]
//   BACKUP_MIGRATION_QUERY      optional SQL returning the migration head as one value
//   BACKUP_AGE_RECIPIENTS       age public keys (space/comma separated)
//   BACKUP_SIGNING_KEY          path to an Ed25519 private key (PKCS#8 PEM); held apart
//                               from storage credentials and the age identity [backup]
//   BACKUP_LOCATOR_KEY          path to >=32 random bytes; HMAC key for opaque object names.
//                               Needed by backup AND verify; not a decryption key  [both]
//   BACKUP_STORAGE_DESTINATIONS comma list: local | s3
//   BACKUP_STORAGE_LOCAL_ROOT   directory or mounted volume            [local]
//   BACKUP_STORAGE_S3_PROFILE   neon | generic                         [s3]
//   BACKUP_STORAGE_S3_ENDPOINT, _REGION, _BUCKET, _ACCESS_KEY_ID, _SECRET_ACCESS_KEY, _PREFIX
//   RESTORE_AGE_IDENTITY        path to the age identity file          [verify]
//   RESTORE_TRUSTED_SIGNERS     path to pinned Ed25519 public key(s) (SPKI PEM) [verify]
//   RESTORE_WRITE_RESULT=1      also store an encrypted, signed verification record:
//   RESTORE_SIGNING_KEY         verifier's own Ed25519 private key      [verify, record]
//   RESTORE_RECORD_RECIPIENTS   age recipients for the record (default BACKUP_AGE_RECIPIENTS)
//   RESTORE_ADMIN_DATABASE_URL  server where a NEW database is created  [verify, postgresql]
//   RESTORE_TARGET_DATABASE     name of that new database               [verify, postgresql]
//   RESTORE_TARGET_DIRECTORY    new/empty directory                     [verify, file-snapshot]
//   RESTORE_FROM                destination to verify from: local | s3  [verify]
//
//   wasla-backup backup
//   wasla-backup verify <backup_id>
import { createPostgresAdapter } from './adapters/postgres.mjs';
import { createFileSnapshotAdapter } from './adapters/file-snapshot.mjs';
import { createLocalStorage } from './storage/local.mjs';
import { createS3Storage } from './storage/s3.mjs';
import { runBackup } from './engine.mjs';
import { verifyRestore } from './verifier.mjs';
import { BackupRefusal, redact } from './crypto.mjs';
import { loadLocatorKey } from './contract.mjs';
import { loadSigningKey, loadTrustedSigners } from './seal.mjs';

const env = process.env;
const log = (event, fields = {}) => process.stderr.write(JSON.stringify({ component: 'wasla-backup', event, ...fields }) + '\n');

function storageFor(kind) {
  if (kind === 'local') return createLocalStorage({ root: env.BACKUP_STORAGE_LOCAL_ROOT });
  if (kind === 's3') return createS3Storage({ endpoint: env.BACKUP_STORAGE_S3_ENDPOINT, region: env.BACKUP_STORAGE_S3_REGION, bucket: env.BACKUP_STORAGE_S3_BUCKET, accessKeyId: env.BACKUP_STORAGE_S3_ACCESS_KEY_ID, secretAccessKey: env.BACKUP_STORAGE_S3_SECRET_ACCESS_KEY, profile: env.BACKUP_STORAGE_S3_PROFILE ?? 'generic', prefix: env.BACKUP_STORAGE_S3_PREFIX ?? '' });
  throw new BackupRefusal('unknown_destination', kind);
}

function dbAdapter() {
  const engine = env.BACKUP_SOURCE_ENGINE ?? 'postgresql';
  if (engine === 'postgresql') return createPostgresAdapter({ url: env.BACKUP_SOURCE_DATABASE_URL ?? env.RESTORE_ADMIN_DATABASE_URL, migrationQuery: env.BACKUP_MIGRATION_QUERY || null, requireReadOnlyRole: env.BACKUP_ALLOW_WRITE_ROLE !== 'ci-fixture-only' });
  if (engine === 'file-snapshot') return createFileSnapshotAdapter({ files: (env.BACKUP_SOURCE_FILES ?? '/nonexistent').split(',').filter(Boolean) });
  throw new BackupRefusal('unknown_engine', engine);
}

async function main([cmd, arg]) {
  if (cmd === 'backup') {
    const storages = (env.BACKUP_STORAGE_DESTINATIONS ?? '').split(',').filter(Boolean).map(storageFor);
    const { manifest } = await runBackup({ product: env.BACKUP_PRODUCT, service: env.BACKUP_SERVICE, sourceId: env.BACKUP_SOURCE_ID, db: dbAdapter(), storages, recipients: env.BACKUP_AGE_RECIPIENTS, signingKey: loadSigningKey(env.BACKUP_SIGNING_KEY), locatorKey: loadLocatorKey(env.BACKUP_LOCATOR_KEY), log });
    process.stdout.write(JSON.stringify({ backup_id: manifest.backup_id, sha256: manifest.ciphertext.sha256, bytes: manifest.ciphertext.bytes, destinations: manifest.storage_receipts.map((r) => r.destination) }) + '\n');
  } else if (cmd === 'verify') {
    const target = (env.BACKUP_SOURCE_ENGINE ?? 'postgresql') === 'postgresql' ? { adminUrl: env.RESTORE_ADMIN_DATABASE_URL, database: env.RESTORE_TARGET_DATABASE } : { directory: env.RESTORE_TARGET_DIRECTORY };
    const writeResult = env.RESTORE_WRITE_RESULT === '1';
    const r = await verifyRestore({ storage: storageFor(env.RESTORE_FROM ?? 'local'), product: env.BACKUP_PRODUCT, service: env.BACKUP_SERVICE, backupId: arg, identityPath: env.RESTORE_AGE_IDENTITY, trustedSigners: loadTrustedSigners(env.RESTORE_TRUSTED_SIGNERS), locatorKey: loadLocatorKey(env.BACKUP_LOCATOR_KEY), db: dbAdapter(), target, writeResult, recordSigningKey: writeResult ? loadSigningKey(env.RESTORE_SIGNING_KEY) : null, recordRecipients: writeResult ? (env.RESTORE_RECORD_RECIPIENTS ?? env.BACKUP_AGE_RECIPIENTS) : null });
    process.stdout.write(JSON.stringify(r) + '\n');
  } else {
    process.stderr.write('usage: wasla-backup backup | verify <backup_id>\n'); process.exit(2);
  }
}

main(process.argv.slice(2)).catch((e) => { log('failed', { reason: e.reason ?? e.stage ?? 'error', detail: redact(e.message) }); process.exit(e.exitCode ?? 1); });

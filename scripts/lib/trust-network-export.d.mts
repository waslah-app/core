/** Types for `trust-network-export.mjs` (plain ESM: the exporter runs under bare node, no build). */
import type { Client } from "pg";

export type BatchTable = "relationships" | "circles" | "circle_members" | "consent_log" | "endorsements";
export declare const BATCH_FORMAT: "wasla.trust-network-export.v1";
export declare const REPORT_FORMAT: "wasla.trust-network-export-report.v1";
export declare const TRUST_SYSTEM: "wasla-trust";
export declare const FIELDS: Readonly<Record<BatchTable, readonly string[]>>;
export declare const SOURCE_TABLE: Readonly<Record<BatchTable, string>>;
export declare const SNAPSHOT_SQL: Readonly<Record<string, string>>;

export interface Snapshot {
  [table: string]: { rows: number; sha256: string };
}
export interface TableCounts {
  source: number;
  exported: number;
  frozen: Record<string, number>;
  invited_by_unlinked_nulled?: number;
}
export interface Batch {
  format: string;
  source_system: "core";
  export_id: string;
  exported_at: string;
  as_of: string;
  accounts: { account_id: string; account_link_id: string }[];
  counts: Record<BatchTable, number>;
  checksums: Record<BatchTable, string>;
  relationships: Record<string, unknown>[];
  circles: Record<string, unknown>[];
  circle_members: Record<string, unknown>[];
  consent_log: Record<string, unknown>[];
  endorsements: Record<string, unknown>[];
}
export interface CoreReport {
  format: string;
  core_internal: true;
  export_id: string;
  as_of: string;
  batch_sha256: string;
  linked_trust_accounts: number;
  invalid_trust_links: number;
  counts: Record<BatchTable, TableCounts>;
  source_snapshot: Snapshot;
  frozen: { table: string; reason: string; key: Record<string, string> }[];
}

export declare function sha256(text: string): string;
export declare function canonicalLine(table: BatchTable, row: Record<string, unknown>): string;
export declare function tableChecksum(table: BatchTable, rows: Record<string, unknown>[]): string;
export declare function sourceRowKey(table: BatchTable, row: Record<string, unknown>): string;
export declare function sourceSnapshot(client: Client): Promise<Snapshot>;
export declare function exportTrustNetwork(
  client: Client,
  options?: { asOf?: string; exportId?: string; now?: () => Date; allowEmpty?: boolean },
): Promise<{ batch: Batch; batchText: string; batchSha256: string; coreReport: CoreReport }>;
export declare function verifySourceUnchanged(
  client: Client,
  coreReport: CoreReport,
): Promise<{ unchanged: boolean; differences: string[]; snapshot: Snapshot }>;
export declare function assertDisposableHost(url: string, options?: { allowNonLoopback?: boolean }): void;
export declare class EmptyExportError extends Error {}
export declare const LOOPBACK_HOSTS: readonly string[];
export declare function connectionTargets(url: string): { hosts: string[]; hostaddrs: string[] };

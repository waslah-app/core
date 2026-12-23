/**
 * Routes frozen by an owner decision (ADR 0039, waslah-app/core#185).
 *
 * A frozen route stays registered and answers one fixed refusal that is not a
 * CORE `Error`: its own schema, documented on that route alone, because adding
 * a value to the shared `Error.code` vocabulary would change the contract of
 * every operation to describe one route. The refusal gates that read every
 * `>= 400` answer as an `Error` consult this list, and only this list, so a
 * second non-`Error` refusal cannot appear without a reviewed entry here.
 */
export interface FrozenRoute {
  readonly label: string;
  readonly status: number;
  readonly code: string;
  /** `#/components/schemas/<schema>` */
  readonly schema: string;
}

export const FROZEN_ROUTES: readonly FrozenRoute[] = [
  { label: "POST /v1/trust/commands", status: 410, code: "TRUST_MOVED", schema: "TrustMoved" },
];

/** The frozen route's own answer, matched by operation, status and code together. */
export function frozenAnswer(label: string, status: number, body: unknown): FrozenRoute | undefined {
  const code = (body as { code?: unknown } | null | undefined)?.code;
  return FROZEN_ROUTES.find((route) => route.label === label && route.status === status && route.code === code);
}

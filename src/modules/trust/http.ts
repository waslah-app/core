/**
 * The trust routes.
 *
 * One command endpoint rather than twelve verbs. The commands are one closed
 * vocabulary that a client sends as `{command, ...}`, and splitting them into a
 * dozen paths would have meant a dozen places to keep the same validation in
 * step. The command name is parsed by the domain, and an unknown one is a
 * `400`, exactly like a known one with a field missing.
 *
 * Frozen for writes since ADR 0039: `POST /v1/trust/commands` answers `410`.
 *
 * Reads are `identity.read` and writes are `identity.write`: the graph is about
 * an identity and lives beside it. A separate `trust.write` permission would
 * have to be granted to every principal that already has `identity.write`, and
 * a permission nobody can hold without another one is a rename, not a boundary.
 */

import { AUTHENTICATED } from "../../platform/http/authentication.js";
import { opaqueBody } from "../../platform/http/body.js";
import { natural } from "../../platform/http/retry.js";
import type { Router } from "../../platform/http/router.js";
import { requirePrincipal } from "../identity-access/http.js";
import type { AuthenticatedPrincipal, IdentityService } from "../identity-access/service.js";
import type { TrustService } from "./service.js";

/**
 * The answer to every legacy trust write (owner decision 2026-12-23, ADR 0039).
 *
 * Returned, not thrown as a `CoreError`: the shared `Error.code` vocabulary is
 * referenced by every operation CORE publishes, so adding a `gone` code there
 * would change the contract of all of them (C1 counts an enum change as
 * breaking) to announce the state of one. This body has its own schema,
 * `TrustMoved`, documented on this route alone. `code` is `TRUST_MOVED`, the
 * reason the owner decision names; `owner` is where the trust network lives now.
 */
export const TRUST_MOVED_STATUS = 410;
export function trustMovedBody(correlationId: string) {
  return {
    code: "TRUST_MOVED" as const,
    message: "the trust network moved to WASLA Trust; CORE accepts no trust writes",
    owner: "wasla-trust" as const,
    decision: "ADR 0039" as const,
    retryable: false as const,
    correlation_id: correlationId,
  };
}

export function registerTrustRoutes(
  router: Router<AuthenticatedPrincipal>,
  trust: TrustService,
  identity: IdentityService,
): void {
  // Frozen (owner decision 2026-12-23, ADR 0039, core#185): the trust network
  // belongs to WASLA Trust (ADR 0028), so CORE accepts no new trust writes. The
  // route stays registered so a caller gets `410 gone` with the reason and the
  // new owner, never a `404` that reads as a typo. The body is not read and no
  // key is required: nothing is written, so there is nothing to make repeatable.
  // Authentication still comes first, as on every CORE route. Historical rows
  // are kept and the read routes below keep serving them until the migration
  // plan (trust/docs/migration/TRUST_OWNERSHIP_MIGRATION.md) is approved.
  router.post(
    "/v1/trust/commands",
    opaqueBody(
      "the route is frozen and answers `410` without reading the body (ADR 0039); declaring fields would make a retired command vocabulary look accepted",
    ),
    AUTHENTICATED,
    natural(
      "the route writes nothing and answers the same `410` every time, so a repeat is the same answer by construction (ADR 0039)",
    ),
    // `AUTHENTICATED` answers `401` before this runs. No entitlement check after
    // it: `403` would tell an unentitled caller the route still works for
    // someone, and it works for no one.
    async (ctx) => ({ status: TRUST_MOVED_STATUS, body: trustMovedBody(ctx.correlation_id) }),
  );

  // A person's card. The code is in the path because it is the thing a person
  // shares; the answer is the same shape whether or not the viewer may see them.
  router.get(
    "/v1/trust/people/:wasla_code",
    // Path parameters are read from the matched route, not declared as accepted
    // query parameters: declaring one here would make the router expect it in
    // the query string as well (the same convention every other module uses).
    [],
    AUTHENTICATED,
    async (ctx) => {
      const actor = await requirePrincipal(ctx, identity, "identity.read");
      return {
        status: 200,
        body: await trust.person(actor.identity_id, ctx.params["wasla_code"] ?? ""),
      };
    },
  );

  // The viewer's own graph: saved contacts, circles, invitations waiting on
  // them, and how much of each limit is spent.
  router.get("/v1/trust/overview", [], AUTHENTICATED, async (ctx) => {
    const actor = await requirePrincipal(ctx, identity, "identity.read");
    return { status: 200, body: await trust.overview(actor.identity_id) };
  });

  router.get(
    "/v1/trust/circles/:circle_id",
    [],
    AUTHENTICATED,
    async (ctx) => {
      const actor = await requirePrincipal(ctx, identity, "identity.read");
      const circle = await trust.circle(actor.identity_id, ctx.params["circle_id"] ?? "");
      // A circle the viewer may not see is absent, not forbidden, and answers in
      // the same shape as one that does not exist. A status would be a second
      // channel, and `403` would confirm the circle is there.
      return { status: 200, body: circle };
    },
  );
}

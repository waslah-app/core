# A CI job owns the host resources it binds

## What broke

On 2026-12-12 the `container` job — the independent host bundle: image, TLS
edge, restart, backup and restore drill — failed before any assertion ran:

```
failed to bind host port 0.0.0.0:443/tcp: address already in use
```

The compose file published the Caddy edge as `80:80` and `443:443`, which asks
the wildcard address for both ports. A GitHub-hosted runner is not a machine we
own exclusively: another process on the host already held 443. The job never got
as far as proving TLS, restarts, or the restore drill, so the gate reported a
failure that had nothing to do with the code under test.

## What not to do about it

Three repairs are available and two of them are wrong.

- Deleting the published port, or moving the edge off 443, makes the job pass
  while no longer exercising the deployment it claims to exercise: the bundle is
  meant to answer on the standard TLS port, and the assertion that `/ready` and
  `/metrics` are hidden behind that edge is only meaningful there.
- Skipping the job or marking it non-blocking converts a real gate into a
  nominal one. The port conflict would then hide the next, real failure.
- Retrying the same bind is a coin flip on who else is on the host.

The cause is environmental, so the fix belongs in the environment: the job must
own the addresses it publishes on.

## The rule

A CI job publishes on host addresses that belong to that job alone, on the same
ports the deployment uses. `deploy/compose.yaml` therefore takes the edge's host
address as an input, `CORE_HTTP_BIND` and `CORE_HTTPS_BIND`, defaulting to
`0.0.0.0` so a real host is unchanged. The `container` job sets both to
`127.0.0.2`, a loopback alias no other process on the runner has a reason to
hold, and reaches the edge with `curl --resolve localhost:443:127.0.0.2` so the
request still carries `localhost` as its name — the same certificate, the same
port, the same assertions.

Port numbers are not test parameters. If a job cannot have port 443, that is a
host problem to fix, not a reason to test a different port and call it the edge.

## What still holds

The job asserts everything it asserted before: the edge serves `/health` over
TLS, `/ready` and `/metrics` answer `404` through it, the API and relay restart
onto the same database, the backup restores into a scratch database with equal
row counts, and the first organization and MARKET credential are created. What
changed is only which host address the edge is published on.

## Addendum 2026-12-24 — the runner now holds 127.0.0.2:443 itself

Run 51459860829 (push, `339bfa74`) failed on its first `compose up` with
`127.0.0.2:443 address already in use`, on a fresh runner with no second run of
the same commit in flight; a rerun passed. Listing the listeners before
`compose up` (run 51506826235) named the holder: the runner's own
`outbound-proxy` (`LISTEN 127.0.0.2:443`). The alias was never ours to assume.

The rule stands — same ports, same TLS, same assertions — but the address is now
chosen, not fixed: the `container` job lists every listener on 80/443, fails with
the holder's name if one is on the wildcard address (no alias can help then), and
otherwise takes the first alias in `127.0.0.2`…`127.0.0.50` with nothing on 80 or
443. It exports it as `CORE_EDGE_ADDR`, feeds it to `CORE_HTTP_BIND` /
`CORE_HTTPS_BIND`, and every `curl --resolve localhost:443:…` uses it.

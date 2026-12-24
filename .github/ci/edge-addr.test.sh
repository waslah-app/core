#!/usr/bin/env bash
# Saved test for edge-addr.sh (review core#192 N3). Runs in the `container` job before the
# alias is chosen, and locally: bash .github/ci/edge-addr.test.sh
set -uo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; t="$(mktemp -d)"; trap 'rm -rf "$t"' EXIT
fail=0
check() { # name, expected-exit, expected-stdout, census-lines...
  local name="$1" want_rc="$2" want_out="$3"; shift 3
  printf '%s\n' "$@" > "$t/c"
  out="$(bash "$here/edge-addr.sh" "$t/c" 2>/dev/null)"; rc=$?
  if [ "$rc" = "$want_rc" ] && [ "$out" = "$want_out" ]; then echo "ok   $name"; else echo "FAIL $name: rc=$rc out='$out' (want $want_rc '$want_out')"; fail=1; fi
}
L() { echo "LISTEN 0      4096       $1          0.0.0.0:*    users:((\"x\",pid=1,fd=3))"; }
check "the runner's outbound-proxy on 127.0.0.2:443 (run 51506826235)" 0 127.0.0.3 "$(L 127.0.0.2:443)"
check "nothing listening -> first alias" 0 127.0.0.2 ""
check "80 held on .2, 443 held on .3 -> .4" 0 127.0.0.4 "$(L 127.0.0.2:80)" "$(L 127.0.0.3:443)"
check "127.0.0.20:443 is not 127.0.0.2:443 (exact match)" 0 127.0.0.2 "$(L 127.0.0.20:443)" "$(L 127.0.0.2:4430)"
check "other ports on .2 do not count" 0 127.0.0.2 "$(L 127.0.0.2:8443)"
check "wildcard IPv4 on 443 -> refuse" 3 "" "$(L 0.0.0.0:443)"
check "wildcard * on 80 -> refuse" 3 "" "$(L '*:80')"
check "wildcard IPv6 on 443 -> refuse" 3 "" "$(L '[::]:443')"
all=(); for n in $(seq 2 50); do all+=("$(L 127.0.0.$n:443)"); done
check "every alias held -> refuse" 4 "" "${all[@]}"
if bash "$here/edge-addr.sh" "$t/missing" >/dev/null 2>&1; then echo "FAIL unreadable census accepted"; fail=1; else echo "ok   unreadable census refused"; fi
exit $fail

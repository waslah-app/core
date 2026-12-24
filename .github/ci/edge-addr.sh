#!/usr/bin/env bash
# Chooses the loopback alias the CI edge publishes 80/443 on (docs/governance/CI_JOB_ISOLATION.md).
#   edge-addr.sh <census-file>
# <census-file> is the output of `ss -Htln '( sport = :80 or sport = :443 )'` (or with -p).
# Prints the alias on stdout. Exit 0 = chosen; 3 = a wildcard listener holds 80/443;
# 4 = no free alias in 127.0.0.2..127.0.0.50; 2 = usage. Column 4 of `ss -H` is the
# local address:port; matching is exact, no patterns.
set -euo pipefail
census="${1:?usage: edge-addr.sh <census-file>}"
[ -r "$census" ] || { echo "census file unreadable" >&2; exit 2; }
held() { awk -v want="$1" '$4 == want { f = 1 } END { exit !f }' "$census"; }
for w in 0.0.0.0 '*' '[::]'; do
  if held "$w:80" || held "$w:443"; then echo "wildcard listener $w holds 80/443" >&2; exit 3; fi
done
for n in $(seq 2 50); do
  if ! held "127.0.0.$n:80" && ! held "127.0.0.$n:443"; then echo "127.0.0.$n"; exit 0; fi
done
echo "no free loopback alias for 80/443" >&2
exit 4

#!/usr/bin/env bash
set -euo pipefail
exec >/dev/null 2>&1
# Ping senza corpo, solo al monitor scelto dal titolare.
[[ "$HEARTBEAT_URL" =~ ^https://hc-ping\.com/[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$ ]]
case "$1" in
 verifica) exit 0;;
 success) suffix=;;
 failure|cancelled) suffix=/fail;;
 *) exit 1;;
esac
curl -q --proto '=https' --fail --silent --max-time 12 --retry 2 --data '' "$HEARTBEAT_URL$suffix"

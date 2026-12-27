#!/usr/bin/env bash
set -euo pipefail
exec >/dev/null 2>&1
ulimit -c 0
# Ogni prova manuale e, quando verrà autorizzato il calendario, ogni domenica UTC.
if [[ "$GITHUB_EVENT_NAME" == schedule && $(date -u +%u) != 7 ]]; then exit 0; fi
id=$(docker run -d --network none --log-driver none --ulimit core=0 \
  --tmpfs /var/lib/postgresql/data:rw,nosuid,nodev,size=2g --tmpfs /tmp \
  -e POSTGRES_HOST_AUTH_METHOD=trust "${TEST_IMAGE:-postgres:17-alpine}")
trap 'docker rm -fv "$id" || exit 1' EXIT
for i in {1..60};do
 if docker exec "$id" pg_isready -h 127.0.0.1 -U postgres;then break;fi
 sleep 1
done
"$RUNNER_TEMP/copia" restore "$id"

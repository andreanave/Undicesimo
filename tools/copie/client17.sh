#!/usr/bin/env bash
# Stesso percorso del binario Go, sia nella prova sintetica sia nella copia.
set -euo pipefail
bin=/usr/lib/postgresql/17/bin
if ! dpkg-query -W -f='${Status}' postgresql-client-17 2>/dev/null | grep -qx 'install ok installed'; then
  pgdg=/usr/share/postgresql-common/pgdg/apt.postgresql.org.sh
  if [[ ! -x "$pgdg" ]]; then
    sudo apt-get update
    sudo apt-get install -y postgresql-common
  fi
  sudo "$pgdg" -y
  sudo apt-get update
  sudo apt-get install -y postgresql-client-17
fi
for tool in pg_dump pg_dumpall psql pg_restore; do
  "$bin/$tool" --version | grep -E 'PostgreSQL\) 17([.]|$)'
done

#!/usr/bin/env bash
set -euo pipefail
name=undicesimo-copia-test
id=$(docker run -d --name "$name" --network none -e POSTGRES_HOST_AUTH_METHOD=trust "${TEST_IMAGE:-postgres:17-alpine}")
trap 'docker rm -f "$id" >/dev/null' EXIT
for i in {1..60};do
 if docker exec "$id" pg_isready -h 127.0.0.1 -U postgres >/dev/null;then break;fi
 sleep 1
done
docker exec -i "$id" psql -U postgres -v ON_ERROR_STOP=1 <<'SQL'
create schema auth;
create table auth.users(id int);
insert into auth.users values (1);
create schema spogliatoio;
create table spogliatoio.gol as select generate_series(1,15000) id;
SQL
TEST_SINTETICO=1 go test -count=1 .

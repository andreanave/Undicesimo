#!/usr/bin/env bash
set -euo pipefail
umask 077
# Anche un errore del client potrebbe contenere URL o identificativi.
exec >/dev/null 2>&1
[[ "$R2_ACCOUNT_ID" =~ ^[a-f0-9]{32}$ && -n "$AWS_ACCESS_KEY_ID" && -n "$AWS_SECRET_ACCESS_KEY" ]]
[[ "$GITHUB_RUN_ID" =~ ^[0-9]+$ && "$GITHUB_RUN_ATTEMPT" =~ ^[0-9]+$ ]]
dir="${RUNNER_TEMP:?}/copie"
files=("$dir"/*.tar.age)
[[ ${#files[@]} == 1 && -f "${files[0]}" && ! -L "${files[0]}" ]]
file=${files[0]}
[[ $(head -c 21 "$file") == 'age-encryption.org/v1' ]]
endpoint="https://$R2_ACCOUNT_ID.eu.r2.cloudflarestorage.com"
export AWS_EC2_METADATA_DISABLED=true AWS_REQUEST_CHECKSUM_CALCULATION=when_required AWS_RESPONSE_CHECKSUM_VALIDATION=when_required
r2() {
 local op=$1
 shift
 aws --no-cli-pager --region auto --endpoint-url "$endpoint" s3api "$op" --bucket undicesimo-copie "$@"
}
invia() {
 r2 put-object --key "$1" --body "$file" --if-none-match '*'
 r2 get-object --key "$1" "$dir/$2.age"
 cmp -s "$file" "$dir/$2.age"
}
day=$(date -u +%F)
invia "giornaliere/$day-$GITHUB_RUN_ID-$GITHUB_RUN_ATTEMPT.tar.age" rilettura
# Primo successo del mese UTC, anche in caso di mancata esecuzione il giorno 1.
month=mensili/${day:0:7}.tar.age
found=$(r2 list-objects-v2 --prefix "$month" --no-paginate --query 'KeyCount' --output text)
case "$found" in
 0) invia "$month" mese;;
 1) [[ $(r2 head-object --key "$month" --query ContentLength --output text) -gt 0 ]];;
 *) exit 1;;
esac

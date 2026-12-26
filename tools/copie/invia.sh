#!/usr/bin/env bash
set -euo pipefail
umask 077
[[ "$R2_ACCOUNT_ID" =~ ^[a-f0-9]{32}$ && -n "$AWS_ACCESS_KEY_ID" && -n "$AWS_SECRET_ACCESS_KEY" ]]
[[ "$GITHUB_RUN_ID" =~ ^[0-9]+$ && "$GITHUB_RUN_ATTEMPT" =~ ^[0-9]+$ ]]
dir="${RUNNER_TEMP:?}/copie"
files=("$dir"/*.tar.age)
[[ ${#files[@]} == 1 && -f "${files[0]}" && ! -L "${files[0]}" ]]
file=${files[0]}
[[ $(head -c 21 "$file") == 'age-encryption.org/v1' ]]
endpoint="https://$R2_ACCOUNT_ID.eu.r2.cloudflarestorage.com"
key="giornaliere/$(date -u +%F)/$GITHUB_RUN_ID-$GITHUB_RUN_ATTEMPT.tar.age"
export AWS_EC2_METADATA_DISABLED=true AWS_REQUEST_CHECKSUM_CALCULATION=when_required AWS_RESPONSE_CHECKSUM_VALIDATION=when_required
r2() {
 aws --no-cli-pager --region auto --endpoint-url "$endpoint" s3api "$@" --bucket undicesimo-copie --key "$key" >/dev/null
}
r2 put-object --body "$file"
r2 get-object "$dir/rilettura.age"
cmp -s "$file" "$dir/rilettura.age"
echo 'Archivio cifrato riletto e verificato.'

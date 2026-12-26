#!/usr/bin/env bash
# Simulazione senza credenziali reali o chiamate di rete.
set -euo pipefail
cd "$(dirname "$0")"
export RUNNER_TEMP
RUNNER_TEMP=$(mktemp -d)
trap 'rm -rf -- "$RUNNER_TEMP"' EXIT
cd "$RUNNER_TEMP"
mkdir copie
printf 'age-encryption.org/v1\nprova' >copie/prova.tar.age
export PATH="$RUNNER_TEMP:$PATH" R2_ACCOUNT_ID=00000000000000000000000000000000 AWS_ACCESS_KEY_ID=test AWS_SECRET_ACCESS_KEY=test GITHUB_RUN_ID=123 GITHUB_RUN_ATTEMPT=1
cat >aws <<'MOCK'
#!/usr/bin/env bash
set -eu
[[ "$5" == "https://$R2_ACCOUNT_ID.eu.r2.cloudflarestorage.com" && "$9" == undicesimo-copie ]]
file=${11}
mkdir -p "$(dirname "$file")"
case "$7" in
 put-object) [[ ! -e "$file" && ${14} == --if-none-match ]];cp "${13}" "$file";;
 get-object) cp "$file" "${12}";if [[ -n ${BROKEN:-} ]];then echo X >>"${12}";fi;;
 list-objects-v2) if [[ -e "$file" ]];then echo 1;else echo 0;fi;;
 head-object) wc -c <"$file";;
 *) exit 2;;
esac
MOCK
cat >curl <<'MOCK'
#!/usr/bin/env bash
printf '%s' "${!#}" >ping
MOCK
chmod +x aws curl
src=$OLDPWD
bash "$src/invia.sh"
if bash "$src/invia.sh";then exit 1;fi
cmp "giornaliere/$(date -u +%F)-123-1.tar.age" copie/rilettura.age
GITHUB_RUN_ATTEMPT=2 bash "$src/invia.sh"
[[ $(find giornaliere -type f | wc -l) == 2 && $(find mensili -type f | wc -l) == 1 ]]
if BROKEN=1 GITHUB_RUN_ATTEMPT=3 bash "$src/invia.sh";then exit 1;fi
export HEARTBEAT_URL=https://hc-ping.com/00000000-0000-0000-0000-000000000000
bash "$src/avviso.sh" failure
[[ $(cat ping) == "$HEARTBEAT_URL/fail" ]]
bash "$src/avviso.sh" success
[[ $(cat ping) == "$HEARTBEAT_URL" ]]
echo 'OK simulazione locale'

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
if [[ "$7" == list-objects-v2 && "${10}" == --no-paginate ]]; then
 echo "${INVENTARIO}"
 exit 0
fi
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
chmod +x aws
src=$OLDPWD
for INVENTARIO in '{"KeyCount":1,"Contents":[{"Size":999999999}],"IsTruncated":false}' '{"KeyCount":0,"IsTruncated":true}' '{}'; do
 if INVENTARIO="$INVENTARIO" bash "$src/invia.sh";then exit 1;fi
 [[ ! -d giornaliere && ! -d mensili ]]
done
export INVENTARIO='{"KeyCount":0,"IsTruncated":false}'
bash "$src/invia.sh"
if bash "$src/invia.sh";then exit 1;fi
cmp "giornaliere/$(date -u +%F)-123-1.tar.age" copie/rilettura.age
GITHUB_RUN_ATTEMPT=2 bash "$src/invia.sh"
[[ $(find giornaliere -type f | wc -l) == 2 && $(find mensili -type f | wc -l) == 1 ]]
if BROKEN=1 GITHUB_RUN_ATTEMPT=3 bash "$src/invia.sh";then exit 1;fi
echo 'OK simulazione locale'

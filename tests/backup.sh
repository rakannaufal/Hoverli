#!/usr/bin/env bash
# Only synthetic rows, random credentials, and a private, disposable TLS cluster.
set -euo pipefail
umask 077
export PATH="$(pg_config --bindir):$PATH"
for binary in initdb pg_ctl psql pg_dump pg_restore age age-keygen openssl; do
    command -v "$binary" >/dev/null || { echo "Missing $binary" >&2; exit 1; }
done
root=$(mktemp -d /tmp/hoverli-backup.XXXXXXXX)
cleanup() {
    if test -s "$root/db/postmaster.pid"; then
        pg_ctl -D "$root/db" -m fast -w stop >/dev/null || return 1
    fi
    rm -rf -- "$root"
}
trap cleanup EXIT
unset PGSERVICE PGSERVICEFILE PGUSER PGHOST PGPORT PGPASSWORD PGDATABASE PGOPTIONS PGSSLMODE
export PGHOST="$root" PGPORT
PGPORT=$(node -e "const server = require('node:net').createServer().listen(0,'127.0.0.1',()=>{console.log(server.address().port);server.close()})")
initdb -D "$root/db" -A trust --auth-host=scram-sha-256 --no-locale -E UTF8 > /dev/null
openssl req -x509 -newkey rsa:2048 -nodes -keyout "$root/db/server.key" -out "$root/db/server.crt" \
    -days 1 -subj /CN=127.0.0.1 -addext 'subjectAltName=IP:127.0.0.1' >/dev/null 2>&1
pg_ctl -D "$root/db" -l "$root/log" -o "-k $root -h 127.0.0.1 -p $PGPORT -c ssl=on" -w start >/dev/null
password=$(openssl rand -hex 24)
psql -X -q -v ON_ERROR_STOP=1 postgres <<SQL
CREATE ROLE hoverli_owner LOGIN PASSWORD '$password';
GRANT USAGE,CREATE ON SCHEMA public TO hoverli_owner;
SET ROLE hoverli_owner;
CREATE TABLE public.synthetic (id integer primary key, note text);
INSERT INTO public.synthetic VALUES (1, 'sample-restore');
RESET ROLE;
CREATE DATABASE rehearsal;
SQL
printf '127.0.0.1:%s:postgres:hoverli_owner:%s\n' "$PGPORT" "$password" > "$root/pass"
printf '[hoverli]\nhost=127.0.0.1\nport=%s\nuser=hoverli_owner\ndbname=postgres\n' "$PGPORT" > "$root/service"
mkdir "$root/archive"
age-keygen -o "$root/key" 2>/dev/null
recipient=$(age-keygen -y "$root/key")
backup() {
    PGHOST= PGSERVICE=hoverli PGSERVICEFILE="$root/service" PGPASSFILE="$root/pass" \
    PGSSLROOTCERT="$root/db/server.crt" AGE_RECIPIENT="$1" BACKUP_DIR="$root/archive" \
        bash deploy/backup.sh
}
if backup invalid 2>/dev/null; then exit 1; fi
test -z "$(ls -A "$root/archive")"
backup "$recipient"
file=$(find "$root/archive" -name '*.dump.age' -type f -perm 600)
test -s "$file"
if grep -aq 'sample-restore' "$file"; then exit 1; fi
age -d -i "$root/key" "$file" | pg_restore --schema=public --exit-on-error --single-transaction --dbname=rehearsal
test "$(psql -XAt rehearsal -c 'SELECT note FROM public.synthetic WHERE id=1')" = sample-restore
if head -c 96 "$file" | age -d -i "$root/key" >/dev/null 2>&1; then exit 1; fi
echo 'TLS export, failed encryption cleanup, private archive, decryption, restore and truncation rejection OK'

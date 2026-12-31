#!/usr/bin/env bash
# Run on a separate trusted backup host, with a protected libpq service and passfile.
set -euo pipefail
umask 077
: "${PGSERVICE:?Missing backup service}"
: "${PGSERVICEFILE:?Missing service file}"
: "${PGPASSFILE:?Missing password file}"
: "${PGSSLROOTCERT:?Missing CA file}"
: "${AGE_RECIPIENT:?Missing age public key}"
: "${BACKUP_DIR:?Missing backup directory}"
[[ $PGSERVICE =~ ^[A-Za-z0-9_-]+$ ]]
db="service=$PGSERVICE sslmode=verify-full connect_timeout=10"
test -d "$BACKUP_DIR"
test -r "$PGSERVICEFILE"
test -r "$PGPASSFILE"
test -r "$PGSSLROOTCERT"
test "$(psql --dbname="$db" -X -w -A -t -v ON_ERROR_STOP=1 -c "SELECT current_user='hoverli_owner' AND current_database()='postgres' AND ssl FROM pg_stat_ssl WHERE pid=pg_backend_pid()")" = t
dest="$BACKUP_DIR/hoverli-$(date -u +%Y%m%dT%H%M%SZ).dump.age"
temp=$(mktemp "$BACKUP_DIR/.hoverli.XXXXXXXX")
trap 'rm -f -- "$temp"' EXIT
pg_dump --dbname="$db" --format=custom --schema=public --lock-wait-timeout=10s --no-password |
    age --encrypt --recipient "$AGE_RECIPIENT" > "$temp"
test -s "$temp"
ln "$temp" "$dest"
printf 'Encrypted public schema backup complete\n'

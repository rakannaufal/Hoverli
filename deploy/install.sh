#!/bin/bash
# Explicit opt-in on a dedicated Ubuntu server, from a reviewed root-owned setup directory.
set -euo pipefail
export PATH=/usr/sbin:/usr/bin:/sbin:/bin
umask 077
if [[ $# != 2 || $1 != --install || ! $2 =~ ^(web|monitor|tls)$ ]]; then
    echo 'Usage: deploy/install.sh --install web|monitor|tls' >&2
    exit 2
fi
[[ $(uname -s) == Linux && $EUID == 0 && -d /run/systemd/system ]]
[[ $(/usr/bin/node -p 'process.versions.node.split(".")[0]') == 24 ]]
/usr/bin/node --input-type=module -e "import { hostsFor } from './deploy/prepare.mjs'; if (hostsFor(process.env).demo) process.exit(1)"
/usr/bin/node deploy/prepare.mjs
config="build/vps/$SITE_HOST"
etc=/etc/hoverli
lib=/usr/local/lib/hoverli
units=/etc/systemd/system
if [[ -f $etc/profile ]]; then
    expected=$2
    if [[ $expected == tls ]]; then expected=web; fi
    [[ $(cat "$etc/profile") == "$expected" ]]
elif [[ -e $etc ]]; then
    echo 'Refusing to replace an unmanaged directory' >&2
    exit 1
fi
account() {
    if ! id "$1" >/dev/null 2>&1; then
        useradd --system --user-group --no-create-home --shell /usr/sbin/nologin "$1"
    fi
    [[ $(id -gn "$1") == "$1" && $(getent passwd "$1" | cut -d: -f7) == /usr/sbin/nologin ]]
}
initial() {
    if [[ ! -e $2 ]]; then install -m 0600 "$1" "$2"; fi
}
if [[ $2 == tls ]]; then
    # Run only after DNS, port 80 and the subscriber agreement have been approved.
    cmp "$etc/hosts.env" "$config/hosts.env"
    cmp /etc/nginx/conf.d/hoverli.conf "$config/acme.conf"
    for host in "$SITE_HOST" "$DEMO_HOST"; do
        [[ $(dig +short A "$host") == "$VPS_IPV4" && -z $(dig +short AAAA "$host") ]]
    done
    test -n "$ACME_EMAIL"
    certbot certonly --webroot -w /var/www/acme --cert-name hoverli --non-interactive \
        --agree-tos --email "$ACME_EMAIL" -d "$SITE_HOST" -d "$DEMO_HOST" --keep-until-expiring
    install -m 0644 "$config/hoverli.conf" /etc/nginx/conf.d/hoverli.conf
    if ! nginx -t || ! systemctl reload nginx; then
        install -m 0644 "$config/acme.conf" /etc/nginx/conf.d/hoverli.conf
        exit 1
    fi
    install -Dm 0755 deploy/renew.sh /etc/letsencrypt/renewal-hooks/deploy/hoverli
    systemctl enable --now certbot.timer
    certbot renew --dry-run --cert-name hoverli
    exit
fi
install -d -m 0755 "$lib"
if [[ ! -d $etc ]]; then
    install -d -m 0700 "$etc"
    printf '%s\n' "$2" > "$etc/profile"
fi
initial "$config/hosts.env" "$etc/hosts.env"
cmp "$etc/hosts.env" "$config/hosts.env"
if [[ $2 == web ]]; then
    for cmd in nginx certbot curl dig flock; do command -v "$cmd" >/dev/null; done
    account hoverli-serve
    account hoverli-frames
    account hoverli-retention
    install -d -m 0755 /srv/hoverli/releases /var/www/acme
    install -d -m 0700 "$etc/approved"
    initial "$config/frames.env" "$etc/frames.env"
    cmp "$etc/frames.env" "$config/frames.env"
    if [[ ! -e $etc/serve.env ]]; then
        /usr/bin/node --input-type=module - "$config/serve.env.example" "$etc/serve.env" <<'NODE'
import { randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
const template = readFileSync(process.argv[2], 'utf8')
const value = template.replace(/^GUIDE_QUOTA_KEY=$/m, 'GUIDE_QUOTA_KEY=' + randomBytes(32).toString('base64url'))
writeFileSync(process.argv[3], value, { mode: 0o600, flag: 'wx' })
NODE
    fi
    install -m 0644 deploy/hoverli@.service deploy/hoverli-check@.service deploy/hoverli-retention.* deploy/hoverli-reconcile.* "$units/"
    install -m 0755 deploy/promote.sh /usr/local/sbin/hoverli-promote
    if [[ ! -f /etc/nginx/conf.d/hoverli.conf ]]; then
        install -m 0644 "$config/acme.conf" /etc/nginx/conf.d/hoverli.conf
    fi
    nginx -t
    systemctl enable --now nginx
    systemctl reload nginx
    systemctl daemon-reload
    echo 'Web units staged. Complete server credentials and certificate before promotion.'
else
    for cmd in age pg_dump psql docker; do command -v "$cmd" >/dev/null; done
    docker compose -f deploy/uptime-kuma.compose.yml config --quiet
    account hoverli-backup
    install -d -m 0700 -o hoverli-backup -g hoverli-backup /var/lib/hoverli-backup
    # systemd reads the env files. The backup process itself needs the passfile and CA.
    install -d -m 0750 -o root -g hoverli-backup "$etc" "$etc/backup"
    initial deploy/backup.env.example "$etc/backup.env"
    initial deploy/monitor.env.example "$etc/monitor.env"
    install -m 0644 deploy/prepare.mjs deploy/monitor.mjs deploy/backup.sh deploy/uptime-kuma.compose.yml "$lib/"
    install -m 0644 deploy/hoverli-backup.* deploy/hoverli-monitor.* "$units/"
    systemctl daemon-reload
    docker compose -f "$lib/uptime-kuma.compose.yml" up -d
    echo 'Kuma is bound to loopback. Set up its admin account, backup credentials and push token before starting timers.'
fi

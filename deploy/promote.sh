#!/bin/bash
# The restricted deployment key can only request promotion of a pre-staged SHA.
set -euo pipefail
export PATH=/usr/sbin:/usr/bin:/sbin:/bin
umask 077
units=(hoverli@serve.service hoverli@frames.service)
activate() {
    ln -s "$1" ".next-$$" || return 1
    mv -Tf ".next-$$" current || return 1
    systemctl start "${units[@]}" || return 1
    local deadline=$((SECONDS + 300))
    while ((SECONDS < deadline)); do
        if ready "$site" && ready "$demo"; then return 0; fi
        sleep 2
    done
    return 1
}
ready() {
    test "$(curl -q --silent --max-time 3 --noproxy '*' --resolve "$1:443:127.0.0.1" \
        --output /dev/null --write-out '%{http_code}' "https://$1/readyz")" = 200
}
promote() {
    local revision=$1 approved=$2 candidate="releases/$1" previous=
    [[ $revision =~ ^[0-9a-f]{40}$ ]] || return 2
    test -d "$candidate"
    test ! -L "$candidate"
    test "$(stat -c %u "$candidate")" = 0
    test -f "$candidate/.release-evidence.json"
    # Only an operator can place a candidate and authorization in this directory.
    test -f "$approved/$revision"
    if [[ -L current ]]; then
        previous=$(readlink -f current)
        [[ $previous == "$PWD/releases/"* && ${previous##*/} =~ ^[0-9a-f]{40}$ ]]
        [[ $previous == "$PWD/releases/${previous##*/}" ]]
    elif [[ -e current ]]; then
        return 1
    fi
    systemctl start "hoverli-check@$revision.service"
    if [[ -n $previous && $previous != "$PWD/$candidate" ]]; then
        test -f "$approved/${previous##*/}"
        systemctl start "hoverli-check@${previous##*/}.service"
    fi
    systemctl stop "${units[@]}"
    if activate "$candidate"; then
        systemctl enable "${units[@]}"
        echo 'Approved revision active'
        return 0
    fi
    systemctl stop "${units[@]}"
    if [[ -n $previous && $previous != "$PWD/$candidate" && -f $approved/${previous##*/} ]]; then
        systemctl start "hoverli-check@${previous##*/}.service"
        if activate "$previous"; then
            echo 'Previous approved release restored' >&2
        else
            systemctl stop "${units[@]}"
        fi
    fi
    return 1
}
if [[ ${BASH_SOURCE[0]} == "$0" ]]; then
    IFS= read -r -t 15 revision
    [[ $revision =~ ^[0-9a-f]{40}$ && $EUID == 0 && $# == 0 ]] || exit 2
    exec 9>/run/hoverli-promote.lock
    flock -n 9
    cd /srv/hoverli
    site=$(sed -n 's/^SITE_HOST=//p' /etc/hoverli/hosts.env)
    demo=$(sed -n 's/^DEMO_HOST=//p' /etc/hoverli/hosts.env)
    [[ $site =~ ^[a-z0-9.-]+$ && $demo =~ ^[a-z0-9.-]+$ && $site != "$demo" ]]
    promote "$revision" /etc/hoverli/approved
fi

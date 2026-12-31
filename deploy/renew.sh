#!/bin/bash
set -euo pipefail
if [[ $RENEWED_LINEAGE == /etc/letsencrypt/live/hoverli ]]; then
    /usr/sbin/nginx -t
    /usr/bin/systemctl reload nginx
fi

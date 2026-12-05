#!/bin/sh
# Membangun ulang dan menjalankan ulang aplikasi (ada jeda singkat selama build).
set -eu
cd "$(dirname "$0")/.."
npm ci --no-fund --no-audit
systemctl stop lamaran
npm run build
install -d -o lamaran -g lamaran .next/cache
chown -R lamaran:lamaran .next/cache
systemctl start lamaran

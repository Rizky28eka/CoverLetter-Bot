#!/bin/sh
# Cadangan harian database; menyimpan 14 berkas terakhir.
set -eu
umask 077
dir=/var/backups/lamaran
mkdir -p "$dir"
file="$dir/lamaran-$(date +%Y%m%d-%H%M%S).dump"
runuser -u postgres -- pg_dump -Fc lamaran > "$file.tmp"
mv "$file.tmp" "$file"
ls -1t "$dir"/lamaran-*.dump | tail -n +15 | xargs -r rm --

#!/bin/sh
#
# Nightly dump of the Croom dashboard database, run by the chart's CronJob.
# What deploy/dashboard/backup.sh does under Docker Compose, for a cluster:
# BACKUP_DIR receives croom-dashboard-YYYY-MM-DD.sql.gz (mode 600), a dump that
# failed leaves no file, and files older than KEEP_DAYS days are deleted.
# The connection comes from PGHOST, PGPORT, PGUSER, PGDATABASE and PGPASSWORD.
#
set -eu

BACKUP_DIR="${BACKUP_DIR:?set BACKUP_DIR}"
KEEP_DAYS="${KEEP_DAYS:-14}"

umask 077

OUT="$BACKUP_DIR/croom-dashboard-$(date +%F).sql.gz"
PART="$OUT.part"
trap 'rm -f "$PART"' EXIT

# pg_dump compresses the plain dump itself: no pipe whose first half can fail unseen.
pg_dump --clean --if-exists --compress=6 --file="$PART"
mv "$PART" "$OUT"

find "$BACKUP_DIR" -name 'croom-dashboard-*.sql.gz' -mtime +"$KEEP_DAYS" -delete
echo "wrote $OUT"

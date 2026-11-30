#!/usr/bin/env bash
# Create local roles and databases. Safe to run more than once.
set -euo pipefail

# Debian/Ubuntu: start the cluster if it is down. On a Mac (Homebrew), start Postgres with
# `brew services start postgresql@16` first; this script then only creates roles and databases.
if command -v pg_lsclusters >/dev/null 2>&1 && ! pg_lsclusters | grep -q ' online '; then
  pg_ctlcluster 16 main start
  sleep 2
fi

psql_admin() {
  if [ "$(id -u)" = "0" ]; then
    su postgres -c "psql -v ON_ERROR_STOP=1 -tA $*"
  else
    psql -d postgres -v ON_ERROR_STOP=1 -tA "$@"
  fi
}

psql_admin -c "\"DO \\\$\\\$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='gradeapp') THEN
    CREATE ROLE gradeapp LOGIN PASSWORD 'gradeapp' CREATEDB;
  END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='gradeapp_app') THEN
    CREATE ROLE gradeapp_app LOGIN PASSWORD 'gradeapp_app' NOBYPASSRLS;
  END IF;
END \\\$\\\$;\""

for db in gradeapp gradeapp_test; do
  if [ -z "$(psql_admin -c "\"SELECT 1 FROM pg_database WHERE datname='$db'\"")" ]; then
    psql_admin -c "\"CREATE DATABASE $db OWNER gradeapp\""
  fi
done
echo "dev databases ready"

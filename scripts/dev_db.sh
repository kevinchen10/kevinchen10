#!/usr/bin/env bash
# Create local roles and databases. Safe to run more than once.
set -euo pipefail

if ! pg_lsclusters 2>/dev/null | grep -q ' online '; then
  pg_ctlcluster 16 main start
  sleep 2
fi

psql_admin() {
  if [ "$(id -u)" = "0" ]; then
    su postgres -c "psql -v ON_ERROR_STOP=1 -tA $*"
  else
    psql -v ON_ERROR_STOP=1 -tA "$@"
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

#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
	CREATE USER "${KC_DB_USERNAME}" WITH PASSWORD '${KC_DB_PASSWORD}';
	CREATE DATABASE kc_auth OWNER "${KC_DB_USERNAME}";
	GRANT ALL PRIVILEGES ON DATABASE kc_auth TO "${KC_DB_USERNAME}";
EOSQL

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" -f "$SCRIPT_DIR/init/sql/tables.sql";
for sql_file in "$SCRIPT_DIR"/init/sql/*functions.sql; do
	psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" -f "$sql_file";
done
for sql_file in "$SCRIPT_DIR"/init/sql/*triggers.sql; do
	psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" -f "$sql_file";
done
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" -f "$SCRIPT_DIR/init/sql/seed.sql";

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
	REVOKE UPDATE, DELETE, TRUNCATE ON TABLE audit_entries FROM "$POSTGRES_USER";
	REVOKE UPDATE, DELETE, TRUNCATE ON TABLE readings FROM "$POSTGRES_USER";
	GRANT INSERT, SELECT ON TABLE audit_entries TO "$POSTGRES_USER";
	GRANT INSERT, SELECT ON TABLE readings TO "$POSTGRES_USER";
EOSQL



psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" -c "CREATE EXTENSION pg_cron;";


psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" -f "$SCRIPT_DIR/init/sql/cron_jobs.sql";

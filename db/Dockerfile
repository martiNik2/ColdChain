FROM postgres:17.12-trixie

WORKDIR /docker-entrypoint-initdb.d/
COPY init-db.sh .
COPY init/sql/* ./init/sql/

RUN apt-get update && apt-get install -y postgresql-17-cron














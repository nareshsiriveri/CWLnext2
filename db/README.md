# db/

PostgreSQL 16 data tier. Schema is managed by Alembic (lives in `../api/alembic/`).

`init/01-extensions.sql` runs on first container boot to install pgcrypto and uuid-ossp.

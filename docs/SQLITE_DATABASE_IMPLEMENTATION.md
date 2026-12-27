# SQLite in isolated preview

The preview includes the SQLite schema, adapter and JSON migration utility from the staged backend work. SQLite is opt-in via `SQLITE_DATABASE_FILE` and requires Node.js 22.13+ and a durable disk. GitHub Pages cannot run the Node API or persist a database. Use only a disposable test database and synthetic data here. Do not migrate production records or change production runtime settings from this preview.

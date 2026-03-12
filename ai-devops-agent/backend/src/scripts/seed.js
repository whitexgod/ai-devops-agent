import pg from "pg";
import { config } from "./config.js";

const { Pool } = pg;

const pool = new Pool({
  host: config.postgres.host,
  port: config.postgres.port,
  user: config.postgres.user,
  password: config.postgres.password,
  database: config.postgres.database,
  max: 2
});

const seed = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS incident_errors (
      id SERIAL PRIMARY KEY,
      occurred_at TIMESTAMPTZ NOT NULL,
      service TEXT NOT NULL,
      error_code TEXT NOT NULL,
      message TEXT NOT NULL
    );
  `);

  await pool.query(`
    INSERT INTO incident_errors (occurred_at, service, error_code, message)
    VALUES
      ('2026-03-11T09:12:34Z', 'api-gateway', '502', 'Upstream timeout while calling user-service'),
      ('2026-03-11T09:13:05Z', 'user-service', 'DB_CONN_TIMEOUT', 'Connection timeout to postgres'),
      ('2026-03-11T09:14:21Z', 'user-service', 'DB_CONN_REFUSED', 'Database refused connection'),
      ('2026-03-11T09:20:10Z', 'auth-service', 'TOKEN_ISSUE', 'JWT signing key rotation failed')
  `);

  await pool.end();
};

seed()
  .then(() => {
    console.log("Seed completed");
  })
  .catch((error) => {
    console.error("Seed failed", error);
    process.exitCode = 1;
  });

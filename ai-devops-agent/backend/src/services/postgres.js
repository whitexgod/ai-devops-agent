import pg from "pg";
import { config } from "../config.js";

const { Pool } = pg;

const pool = config.databaseUrl
  ? new Pool({ connectionString: config.databaseUrl, max: 10 })
  : new Pool({
      host: config.postgres.host,
      port: config.postgres.port,
      user: config.postgres.user,
      password: config.postgres.password,
      database: config.postgres.database,
      max: 10
    });

export async function queryDatabase(sql) {
  const result = await pool.query(sql);
  return result.rows;
}

export { pool };

import dotenv from "dotenv";

dotenv.config();

const required = (key, fallback = undefined) => {
  const value = process.env[key] ?? fallback;
  if (value === undefined || value === "") {
    throw new Error(`Missing required env var: ${key}`);
  }
  return value;
};

export const config = {
  port: Number(process.env.PORT ?? 3000),
  ollamaBaseUrl: required("OLLAMA_BASE_URL", "https://llm-server-1.wordpress-studio.io"),
  ollamaModel: process.env.OLLAMA_MODEL ?? null,
  databaseUrl: process.env.DATABASE_URL ?? null,
  elasticsearchUrl: required("ELASTICSEARCH_URL", "http://localhost:9200"),
  elasticsearchIndex: required("ELASTICSEARCH_INDEX", "logs-*"),
  elasticsearchApiKey: process.env.ELASTICSEARCH_API_KEY ?? null,
  prometheusBaseUrl: required("PROMETHEUS_BASE_URL", "http://localhost:9090"),
  postgres: {
    host: required("PGHOST", "localhost"),
    port: Number(process.env.PGPORT ?? 5432),
    user: required("PGUSER", "postgres"),
    password: required("PGPASSWORD", "postgres"),
    database: required("PGDATABASE", "postgres")
  }
};

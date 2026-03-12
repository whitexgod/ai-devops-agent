import express from "express";
import cors from "cors";
import axios from "axios";
import { config } from "./config.js";
import chatRouter from "./routes/chat.js";
import sessionsRouter from "./routes/sessions.js";
import { logger } from "./utils/logger.js";
import { pool } from "./services/postgres.js";

const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(
  cors({
    origin: ["http://localhost:5173"],
    methods: ["GET", "POST", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type"]
  })
);

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const durationMs = Date.now() - start;
    logger.info("request", {
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      duration_ms: durationMs
    });
  });
  next();
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/healthz", (req, res) => {
  res.json({ status: "ok" });
});

app.use(chatRouter);
app.use(sessionsRouter);

const formatError = (error) => {
  if (!error) return "unknown_error";
  const message = error?.message ?? "";
  const code = error?.code ? `code=${error.code}` : "";
  const status = error?.response?.status ? `status=${error.response.status}` : "";
  const data =
    error?.response?.data && typeof error.response.data === "object"
      ? JSON.stringify(error.response.data)
      : error?.response?.data ?? "";
  const stack = error?.stack ?? "";
  return [message, code, status, data, stack].filter(Boolean).join(" | ");
};

const checkDependency = async (name, fn) => {
  try {
    await fn();
    logger.info("dependency_ok", { name });
  } catch (error) {
    logger.error("dependency_error", {
      name,
      message: formatError(error)
    });
  }
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const retry = async (fn, attempts, delayMs) => {
  let lastError;
  for (let i = 0; i < attempts; i += 1) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (i < attempts - 1) {
        await wait(delayMs);
      }
    }
  }
  throw lastError;
};

const runDependencyChecks = async () => {
  await checkDependency("postgres", async () => {
    await retry(() => pool.query("SELECT 1"), 20, 1000);
  });

  await checkDependency("elasticsearch", async () => {
    await axios.get(config.elasticsearchUrl, { timeout: 5000 });
  });

  await checkDependency("prometheus", async () => {
    await axios.get(`${config.prometheusBaseUrl}/-/ready`, { timeout: 5000 });
  });

  await checkDependency("ollama", async () => {
    await axios.get(`${config.ollamaBaseUrl}/api/tags`, { timeout: 5000 });
  });
};

app.listen(config.port, () => {
  logger.info(`AI DevOps Assistant listening on port ${config.port}`);
  runDependencyChecks();
});

import express from "express";
import { runAgent } from "../agent/agent.js";
import { logger } from "../utils/logger.js";
import {
  createSession,
  getChatHistory,
  saveMessage,
  sessionExists
} from "../services/chatService.js";

const router = express.Router();

const formatError = (error) => {
  if (!error) return "unknown_error";
  const message = error?.message ?? "";
  const code = error?.code ? `code=${error.code}` : "";
  const stack = error?.stack ?? "";
  const nested = Array.isArray(error?.errors)
    ? error.errors.map((err) => err?.message ?? String(err)).join(" | ")
    : "";
  return [message, code, nested, stack].filter(Boolean).join(" | ");
};

router.post("/chat", async (req, res) => {
  try {
    const sessionId = await createSession();
    return res.json({ sessionId });
  } catch (error) {
    logger.error("chat_create_error", { message: formatError(error) });
    return res.status(500).json({
      error: "Failed to create session",
      details: formatError(error)
    });
  }
});

router.get("/chat/:sessionId/history", async (req, res) => {
  try {
    const { sessionId } = req.params;
    const exists = await sessionExists(sessionId);
    if (!exists) {
      return res.status(404).json({ error: "Session not found" });
    }
    const messages = await getChatHistory(sessionId);
    return res.json({ sessionId, messages });
  } catch (error) {
    logger.error("chat_history_error", { message: formatError(error) });
    return res.status(500).json({ error: "Failed to fetch history" });
  }
});

router.post("/ask", async (req, res) => {
  try {
    const { question, sessionId } = req.body ?? {};
    if (!question || typeof question !== "string") {
      return res.status(400).json({ error: "question is required" });
    }

    const activeSessionId = sessionId ?? (await createSession());
    const exists = await sessionExists(activeSessionId);
    if (!exists) {
      return res.status(404).json({ error: "Session not found" });
    }

    await saveMessage(activeSessionId, "user", question);
    const history = await getChatHistory(activeSessionId);

    const llmHistory = history.map((msg) => ({
      role: msg.role,
      content: msg.content
    }));

    logger.info("agent_start", { question, sessionId: activeSessionId });
    const result = await runAgent(question, llmHistory);
    await saveMessage(activeSessionId, "assistant", JSON.stringify(result));

    logger.info("agent_complete", {
      root_cause: result?.root_cause ?? "unknown"
    });

    return res.json({
      sessionId: activeSessionId,
      result
    });
  } catch (error) {
    logger.error("agent_error", {
      message: formatError(error),
      detail: error?.response?.data ?? null
    });
    return res.status(500).json({
      error: "Failed to process request",
      details: formatError(error)
    });
  }
});

export default router;

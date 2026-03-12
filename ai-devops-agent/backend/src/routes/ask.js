import express from "express";
import { runAgent } from "../agent/agent.js";
import { logger } from "../utils/logger.js";
import { appendMessage, getHistory, getOrCreateChat } from "../utils/historyStore.js";

const router = express.Router();

router.post("/ask", async (req, res) => {
  try {
    const { question, chatId } = req.body ?? {};
    if (!question || typeof question !== "string") {
      return res.status(400).json({ error: "question is required" });
    }

    const chat = getOrCreateChat(chatId);
    appendMessage(chat.chatId, "user", question);

    logger.info("agent_start", { question, chatId: chat.chatId });
    const result = await runAgent(question);
    appendMessage(chat.chatId, "assistant", JSON.stringify(result));
    logger.info("agent_complete", {
      root_cause: result?.root_cause ?? "unknown"
    });
    return res.json({
      chatId: chat.chatId,
      result,
      history: getHistory(chat.chatId)
    });
  } catch (error) {
    logger.error("agent_error", {
      message: error?.message ?? "unknown_error",
      detail: error?.response?.data ?? null
    });
    return res.status(500).json({
      error: "Failed to process request",
      details: error?.message ?? String(error)
    });
  }
});

export default router;

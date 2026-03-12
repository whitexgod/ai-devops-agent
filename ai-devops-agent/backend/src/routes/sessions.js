import express from "express";
import { logger } from "../utils/logger.js";
import { deleteSession, getAllSessions } from "../services/chatService.js";

const router = express.Router();

router.get("/sessions", async (req, res) => {
  try {
    const sessions = await getAllSessions();
    return res.json(sessions);
  } catch (error) {
    logger.error("sessions_list_error", { message: error?.message ?? String(error) });
    return res.status(500).json({ error: "Failed to list sessions" });
  }
});

router.delete("/sessions/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params;
    const deleted = await deleteSession(sessionId);
    if (!deleted) {
      return res.status(404).json({ error: "Session not found" });
    }
    return res.json({ success: true });
  } catch (error) {
    logger.error("sessions_delete_error", { message: error?.message ?? String(error) });
    return res.status(500).json({ error: "Failed to delete session" });
  }
});

export default router;

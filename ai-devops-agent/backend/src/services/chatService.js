import { prisma } from "../lib/prisma.js";
import { randomUUID } from "crypto";

export const createSession = async () => {
  const id = randomUUID();
  await prisma.chatSession.create({
    data: { id }
  });
  return id;
};

export const sessionExists = async (sessionId) => {
  const result = await prisma.chatSession.findUnique({
    where: { id: sessionId },
    select: { id: true }
  });
  return Boolean(result);
};

export const saveMessage = async (sessionId, role, content) => {
  const id = randomUUID();
  await prisma.chatMessage.create({
    data: { id, sessionId, role, content }
  });
  await prisma.chatSession.update({
    where: { id: sessionId },
    data: { updatedAt: new Date() }
  });
  return id;
};

export const getChatHistory = async (sessionId) => {
  const rows = await prisma.chatMessage.findMany({
    where: { sessionId },
    orderBy: { createdAt: "asc" }
  });
  return rows.map((row) => ({
    id: row.id,
    role: row.role,
    content: row.content,
    created_at: row.createdAt.getTime()
  }));
};

export const getAllSessions = async () => {
  const sessions = await prisma.chatSession.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      messages: {
        where: { role: "user" },
        orderBy: { createdAt: "asc" },
        take: 1,
        select: { content: true }
      }
    }
  });

  return sessions.map((session) => ({
    id: session.id,
    title: (session.messages[0]?.content ?? "New chat").slice(0, 50),
    created_at: session.createdAt.getTime()
  }));
};

export const deleteSession = async (sessionId) => {
  const deleted = await prisma.chatSession.deleteMany({
    where: { id: sessionId }
  });
  return deleted.count > 0;
};

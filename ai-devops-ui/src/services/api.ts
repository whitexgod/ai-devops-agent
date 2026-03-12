import { ChatMessage, IncidentReport, SessionItem } from "../types/chat";
import { httpClient } from "./httpClient";

export interface AskResponse {
  sessionId: string;
  result: IncidentReport;
  history?: Array<Pick<ChatMessage, "role" | "content" | "timestamp">>;
}

export interface CreateChatResponse {
  sessionId: string;
}

export interface HistoryResponse {
  sessionId: string;
  messages: Array<{
    id: string;
    role: "user" | "assistant";
    content: string;
    created_at: number;
  }>;
}

export async function createChat(): Promise<CreateChatResponse> {
  const { data } = await httpClient.post<CreateChatResponse>("/chat");
  return data;
}

export async function getChatHistory(sessionId: string): Promise<HistoryResponse> {
  const { data } = await httpClient.get<HistoryResponse>(`/chat/${sessionId}/history`);
  return data;
}

export async function askAgent(question: string, sessionId?: string): Promise<AskResponse> {
  const { data } = await httpClient.post<AskResponse>("/ask", { question, sessionId });
  return data;
}

export async function checkHealth(): Promise<boolean> {
  try {
    const response = await httpClient.get("/health");
    return response.status >= 200 && response.status < 300;
  } catch {
    return false;
  }
}

export async function listSessions(): Promise<SessionItem[]> {
  const { data } = await httpClient.get<SessionItem[]>("/sessions");
  return data;
}

export async function deleteSessionById(sessionId: string): Promise<void> {
  await httpClient.delete(`/sessions/${sessionId}`);
}

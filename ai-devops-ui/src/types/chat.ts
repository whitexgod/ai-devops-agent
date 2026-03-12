export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: number;
  result?: IncidentReport;
}

export interface IncidentReport {
  root_cause: string;
  evidence: string[];
  suggested_fix: string[];
}

export interface SessionItem {
  id: string;
  title: string;
  created_at: number;
}

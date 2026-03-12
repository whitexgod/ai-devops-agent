import { IncidentReport } from "../types/chat";

export const isIncidentReport = (value: unknown): value is IncidentReport => {
  if (!value || typeof value !== "object") return false;
  const data = value as IncidentReport;
  return (
    typeof data.root_cause === "string" &&
    Array.isArray(data.evidence) &&
    Array.isArray(data.suggested_fix)
  );
};

export const normalizeToText = (value: unknown): string => {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
};

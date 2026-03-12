export interface ParsedIncidentReport {
  rootCause: string;
  evidence: string[];
  suggestedFix: string[];
  reasoning?: string;
}

const stripCodeFences = (input: string): string => {
  return input.replace(/```[a-zA-Z0-9_-]*\n([\s\S]*?)```/g, "$1");
};

const tryParseJson = (text: string): unknown | null => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

const findFirstJsonObject = (text: string): string | null => {
  const start = text.indexOf("{");
  if (start === -1) return null;
  let depth = 0;
  for (let i = start; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === "{") depth += 1;
    if (ch === "}") depth -= 1;
    if (depth === 0) {
      return text.slice(start, i + 1);
    }
  }
  return null;
};

const normalizeReport = (value: unknown): ParsedIncidentReport | null => {
  if (!value || typeof value !== "object") return null;
  const data = value as Record<string, unknown>;

  const rootCause =
    typeof data.rootCause === "string"
      ? data.rootCause
      : typeof data.root_cause === "string"
        ? data.root_cause
        : null;

  const evidence = Array.isArray(data.evidence) ? data.evidence.map(String) : null;
  const suggestedFix = Array.isArray(data.suggestedFix)
    ? data.suggestedFix.map(String)
    : Array.isArray(data.suggested_fix)
      ? data.suggested_fix.map(String)
      : null;

  if (!rootCause || !evidence || !suggestedFix) return null;

  const reasoning = typeof data.reasoning === "string" ? data.reasoning : undefined;

  return {
    rootCause,
    evidence,
    suggestedFix,
    reasoning
  };
};

export const parseAgentResponse = (raw: string) => {
  const cleaned = stripCodeFences(raw).trim();

  const directJson = tryParseJson(cleaned);
  const normalizedDirect = normalizeReport(directJson);
  if (normalizedDirect) {
    return { report: normalizedDirect, reasoning: normalizedDirect.reasoning, text: "" };
  }

  const jsonBlock = findFirstJsonObject(cleaned);
  const parsedJson = jsonBlock ? tryParseJson(jsonBlock) : null;
  const normalized = normalizeReport(parsedJson);

  let reasoning = "";
  if (jsonBlock) {
    const remainder = cleaned.replace(jsonBlock, "").trim();
    const reasoningMatch = remainder.match(/(Reasoning:|AI Analysis:)[\s\S]*$/i);
    reasoning = reasoningMatch ? reasoningMatch[0].replace(/^(Reasoning:|AI Analysis:)\s*/i, "") : remainder;
  }

  if (normalized) {
    const inferredReasoning = normalized.reasoning ?? (reasoning || undefined);
    return {
      report: { ...normalized, reasoning: inferredReasoning },
      reasoning: inferredReasoning,
      text: ""
    };
  }

  return { report: null, reasoning: undefined, text: cleaned };
};

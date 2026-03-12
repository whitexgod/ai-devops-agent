import { PromptTemplate } from "@langchain/core/prompts";
import { RunnableSequence } from "@langchain/core/runnables";
import { chat } from "./llmClient.js";
import { toolPlannerSystem, analysisSystem, analysisUserTemplate } from "./prompt.js";
import { search_logs, get_metrics, get_recent_errors } from "./tools.js";
import { logger } from "../utils/logger.js";

const plannerPrompt = PromptTemplate.fromTemplate("User question: {question}");
const analysisPrompt = PromptTemplate.fromTemplate(analysisUserTemplate);

const plannerChain = RunnableSequence.from([
  plannerPrompt,
  async (promptText) =>
    chat([
      { role: "system", content: toolPlannerSystem },
      { role: "user", content: String(promptText) }
    ])
]);

const safeJsonParse = (text, fallback) => {
  try {
    return JSON.parse(text);
  } catch (error) {
    return fallback;
  }
};

const extractJsonFromText = (text) => {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  const candidate = text.slice(start, end + 1);
  return safeJsonParse(candidate, null);
};

const normalizeAnalysis = (value, fallbackText) => {
  if (!value || typeof value !== "object") {
    return {
      root_cause: fallbackText,
      evidence: [],
      suggested_fix: []
    };
  }
  const data = value;
  const root = typeof data.root_cause === "string" ? data.root_cause : fallbackText;
  const evidence = Array.isArray(data.evidence) ? data.evidence.map(String) : [];
  const suggested = Array.isArray(data.suggested_fix) ? data.suggested_fix.map(String) : [];
  return { root_cause: root, evidence, suggested_fix: suggested };
};

const safeStep = async (name, fn) => {
  try {
    const data = await fn();
    return { ok: true, data, error: null, name };
  } catch (error) {
    return {
      ok: false,
      data: null,
      error: error?.message ?? String(error),
      name
    };
  }
};

const getDefaultWindow = () => {
  const end = new Date();
  const start = new Date(end.getTime() - 24 * 60 * 60 * 1000);
  return { startTime: start.toISOString(), endTime: end.toISOString() };
};

const summarizeLogs = (logs) => {
  const messages = logs
    .map((entry) => entry.source?.message || entry.source?.log || entry.source?.error || "")
    .filter(Boolean);

  const patterns = [];
  for (const msg of messages) {
    const match = msg.match(/(timeout|connection refused|5\d\d|exception|error|failed)/i);
    if (match) patterns.push(msg.slice(0, 200));
  }

  return {
    sample_count: logs.length,
    pattern_examples: Array.from(new Set(patterns)).slice(0, 10)
  };
};

export async function runAgent(question, history = []) {
  const plannerOutput = await safeStep("planner", () => plannerChain.invoke({ question }));
  const plan = plannerOutput.ok ? safeJsonParse(plannerOutput.data, {}) : {};
  logger.info("planner_output", { plan, question });
  const { startTime, endTime } = plan.start_time && plan.end_time
    ? { startTime: plan.start_time, endTime: plan.end_time }
    : getDefaultWindow();

  const logQuery = plan.log_query ?? "error OR exception OR timeout OR 5xx";
  logger.info("tool_queries", { logQuery, metricQuery: plan.metric_query });
  const metricQuery =
    plan.metric_query ??
    "rate(http_requests_total{status=~\"5..\"}[5m])";
  logger.info("time_window", { startTime, endTime });
  logger.info("metric_query", { metricQuery });

  // Always pull recent incident errors from database.

  // Step 1: Search logs
  const logsStep = await safeStep("logs", () =>
    search_logs({ query: logQuery, startTime, endTime })
  );
  logger.info("logs_result", {
    logCount: logsStep.ok ? logsStep.data.length : 0,
    error: logsStep.ok ? null : logsStep.error
  }); 
  const logSummary = logsStep.ok ? summarizeLogs(logsStep.data) : { sample_count: 0, pattern_examples: [] };

  // Step 2: Query metrics around failure time
  const metricsStep = await safeStep("metrics", () =>
    get_metrics({
      query: metricQuery,
      startTime,
      endTime,
      stepSeconds: plan.step_seconds ?? 60
    })
  );
  const metrics = metricsStep.ok ? metricsStep.data : { resultType: "error", result: [] };
  logger.info("metrics_result", {
    resultType: metrics.resultType,
    resultCount: Array.isArray(metrics.result) ? metrics.result.length : 0,
    error: metricsStep.ok ? null : metricsStep.error
  });

  // Step 3: Check incident errors from database
  const dbStep = await safeStep("incident_errors", () => get_recent_errors());
  const dbErrors = dbStep.ok ? dbStep.data : [];

  const toolFailures = [plannerOutput, logsStep, metricsStep, dbStep]
    .filter((step) => !step.ok)
    .map((step) => `${step.name}: ${step.error}`);
    logger.info("tool_failures", { failures: toolFailures });

  const incidentText = dbErrors
    .map(
      (err, index) =>
        `${index + 1}. ${err.service} | ${err.errorCode} | ${err.message}`
    )
    .join("\n");

  // Step 4: Analyze evidence and produce RCA
  const analysisPromptText = await analysisPrompt.format({
    question,
    logs: JSON.stringify(logSummary),
    metrics: JSON.stringify(metrics),
    incidentErrors: incidentText || "No recent incident errors found."
  });
  logger.info("analysis_prompt", { prompt: analysisPromptText });

  const analysisText = await chat([
    { role: "system", content: analysisSystem },
    ...history,
    { role: "user", content: analysisPromptText }
  ]);
  logger.info("analysis_output", { analysisText });

  const parsed = safeJsonParse(analysisText, null) ?? extractJsonFromText(analysisText);
  const analysis = normalizeAnalysis(parsed, analysisText);

  if (toolFailures.length) {
    analysis.evidence = [
      ...analysis.evidence,
      `Tool failures: ${toolFailures.join("; ")}`
    ];
  }

  return analysis;
}

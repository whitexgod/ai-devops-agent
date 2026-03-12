import { searchLogs } from "../services/elastic.js";
import { queryMetrics } from "../services/metrics.js";
import { getRecentErrors } from "../tools/getRecentErrors.js";

export async function search_logs({ query, startTime, endTime }) {
  return searchLogs(query, startTime, endTime);
}

export async function get_metrics({ query, startTime, endTime, stepSeconds }) {
  return queryMetrics(query, startTime, endTime, stepSeconds);
}

export const toolDescriptions = {
  search_logs: "Search Elasticsearch logs by query and time range",
  get_metrics: "Query Prometheus metrics by query and time range",
  get_recent_errors: "Retrieve recent error logs from the incident_errors database table"
};

export async function get_recent_errors() {
  return getRecentErrors();
}

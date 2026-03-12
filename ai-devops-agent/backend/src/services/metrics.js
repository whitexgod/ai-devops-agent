import axios from "axios";
import { config } from "../config.js";

const client = axios.create({
  baseURL: config.prometheusBaseUrl,
  timeout: 15000
});

export async function queryMetrics(query, startTime, endTime, stepSeconds = 60) {
  const params = {
    query,
    start: startTime,
    end: endTime,
    step: stepSeconds
  };

  const { data } = await client.get("/api/v1/query_range", { params });
  if (data?.status !== "success") {
    throw new Error(`Prometheus query failed: ${JSON.stringify(data)}`);
  }
  return data.data;
}

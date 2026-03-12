# AI DevOps Assistant – Flow Documentation

## Overview
The AI DevOps Assistant investigates DevOps incidents by collecting evidence from logs, metrics, and database telemetry, then synthesizing a root-cause analysis (RCA) using a remote Ollama LLM.

The agent is exposed through a single REST endpoint:

- `POST /ask` – Accepts a user question and returns a structured RCA response.

## End‑to‑End Flow
1. **User sends question**
   The client (UI or API user) sends a JSON payload to `/ask`:
   ```json
   {
     "question": "Why did my API fail yesterday?"
   }
   ```

2. **Planner step (LLM)**
   The agent first asks the LLM to generate a **tool plan**. The plan returns:
   - `log_query`
   - `metric_query`
   - `db_query`
   - `start_time`
   - `end_time`
   - `step_seconds`

3. **Tool execution**
   The backend executes tools in order:
   - **Search logs** (Elasticsearch)
   - **Query metrics** (Prometheus)
   - **Query database** (PostgreSQL)

4. **Evidence summarization**
   Log results are summarized into error patterns. Metrics and DB results are passed as structured data.

5. **Analysis step (LLM)**
   The agent sends the combined evidence to the LLM and asks for a structured RCA output.

6. **Structured response**
   The response is returned to the caller as JSON:
   ```json
   {
     "root_cause": "Database connection pool exhaustion",
     "evidence": [
       "Logs show ECONNRESET errors",
       "DB metrics show connection pool saturation"
     ],
     "suggested_fix": [
       "Increase DB pool size",
       "Investigate slow queries"
     ]
   }
   ```

## Tooling Details
### 1) Logs (Elasticsearch)
- Module: `backend/src/services/elastic.js`
- Tool: `search_logs`
- Query type: `query_string` with optional time range filter

### 2) Metrics (Prometheus)
- Module: `backend/src/services/metrics.js`
- Tool: `get_metrics`
- Uses `/api/v1/query_range`

### 3) Database (PostgreSQL)
- Module: `backend/src/services/postgres.js`
- Tool: `query_database`

## LLM Interaction
- The backend fetches the **first available model** from:
  `GET http://192.168.68.140:11434/api/tags`
- It then calls:
  `POST http://192.168.68.140:11434/api/chat`

Two LLM calls are performed:
1. **Planner call** – Creates tool inputs
2. **Analysis call** – Produces RCA JSON

## Important Files
- `backend/src/agent/agent.js` – Orchestrates flow
- `backend/src/agent/llmClient.js` – Custom Ollama HTTP client
- `backend/src/agent/tools.js` – Tool adapter layer
- `backend/src/agent/prompt.js` – Prompt templates

## Notes
- If the user does not specify a service/API, the planner uses a broad error query.
- You can improve precision by ensuring logs include a `service` field and asking specific questions.


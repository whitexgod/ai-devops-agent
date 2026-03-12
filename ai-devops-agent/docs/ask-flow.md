# /ask Request Flow

This document explains how `/ask` is processed end-to-end, from request to response generation.

## 1) Request Entry
**Endpoint:** `POST /ask`

**Payload:**
```json
{
  "sessionId": "optional-session-id",
  "question": "Why did my API fail yesterday?"
}
```

**Handler:** `backend/src/routes/chat.js`

**Behavior:**
- Validates `question` is present.
- Creates a session if `sessionId` is missing.
- Stores the user message in `chat_messages`.
- Loads prior chat history for context.

## 2) History Retrieval
**Service:** `backend/src/services/chatService.js`

**Function:** `getChatHistory(sessionId)`

**Purpose:**
- Fetches all previous messages for that session.
- Converts rows into LLM-friendly `{ role, content }` messages.

## 3) Agent Execution
**Module:** `backend/src/agent/agent.js`

**Flow:**
1. **Planner step**
   - The LLM reads the user question and outputs a strict JSON plan that specifies which log and metrics queries to run and the time window. This makes the tool calls deterministic and keeps the model from inventing data sources.
2. **Tool execution**
   The backend runs the planned tools:

    - search_logs queries Elasticsearch for error patterns in the specified time range.
    - get_metrics queries Prometheus for failure-related metrics in that window.
    - get_recent_errors pulls the latest rows from incident_errors via Prisma so DB evidence is real and current.

3. **Evidence assembly**
The backend summarizes noisy log results into representative error patterns, attaches the metrics response, and formats DB errors into a readable list. This produces a compact, high-signal evidence bundle.
   - Log patterns summarized
   - Metrics + DB errors formatted
4. **Analysis step**
   - The LLM receives the assembled evidence and returns a strict JSON incident report: root_cause, evidence, and         suggested_fix. This ensures the response is machine-readable and consistent for the UI.

## 4) Database Error Retrieval (Prisma)
**Tool:** `get_recent_errors`

**File:** `backend/src/tools/getRecentErrors.js`

**Query:**
- `incident_errors` table
- Sorted by `timestamp DESC`
- `take: 20`

These errors are inserted into the analysis prompt so the model uses real evidence.

## 5) Prompt Construction
**System prompt:** `backend/src/agent/prompt.js`

Rules enforced:
- **Return JSON only**
- **No markdown**
- **No reasoning text**
- Must use DB errors if present

## 6) Response Normalization
The agent extracts JSON if the LLM returns extra text.

Returned response object:
```json
{
  "root_cause": "...",
  "evidence": ["..."],
  "suggested_fix": ["..."]
}
```

## 7) Response Storage
The assistant response is stored in `chat_messages`:
- `role = "assistant"`
- `content = JSON.stringify(result)`

## 8) Final Response
The API responds with:
```json
{
  "sessionId": "...",
  "result": {
    "root_cause": "...",
    "evidence": ["..."],
    "suggested_fix": ["..."]
  }
}
```

## Files Involved
- `backend/src/routes/chat.js`
- `backend/src/agent/agent.js`
- `backend/src/agent/tools.js`
- `backend/src/agent/prompt.js`
- `backend/src/tools/getRecentErrors.js`
- `backend/src/services/chatService.js`
- `backend/src/lib/prisma.js`

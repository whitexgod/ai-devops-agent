import axios from "axios";
import { config } from "../config.js";

const client = axios.create({
  baseURL: config.ollamaBaseUrl,
  timeout: 30000
});

let cachedModel = null;

export async function getAvailableModel() {
  if (cachedModel) return cachedModel;
  const { data } = await client.get("/api/tags");
  const models = data?.models ?? [];
  if (!models.length) {
    throw new Error("No Ollama models available on remote server");
  }
  if (config.ollamaModel) {
    cachedModel = config.ollamaModel;
    return cachedModel;
  }

  const names = models.map((model) => model.name).filter(Boolean);
  const preferred =
    names.find((name) => name === "llama3.1:8b") ??
    names.find((name) => !name.includes("-cloud")) ??
    names[0];

  cachedModel = preferred;
  return cachedModel;
}

export async function chat(messages, options = {}) {
  const model = await getAvailableModel();
  const payload = {
    model,
    messages,
    stream: false,
    ...options
  };

  try {
    const { data } = await client.post("/api/chat", payload);
    const content = data?.message?.content;
    if (!content) {
      throw new Error(`Unexpected Ollama response: ${JSON.stringify(data)}`);
    }
    return content;
  } catch (error) {
    const status = error?.response?.status;
    const data = error?.response?.data;
    const detail = data ? JSON.stringify(data) : error.message;
    throw new Error(`Ollama chat failed${status ? ` (${status})` : ""}: ${detail}`);
  }
}

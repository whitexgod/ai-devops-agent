import { Client } from "@elastic/elasticsearch";
import { config } from "../config.js";

const client = new Client({
  node: config.elasticsearchUrl,
  auth: config.elasticsearchApiKey ? { apiKey: config.elasticsearchApiKey } : undefined
});

export async function searchLogs(query, startTime, endTime) {
  const must = [
    {
      query_string: {
        query
      }
    }
  ];

  if (startTime || endTime) {
    must.push({
      range: {
        "@timestamp": {
          gte: startTime ?? undefined,
          lte: endTime ?? undefined
        }
      }
    });
  }

  const result = await client.search({
    index: config.elasticsearchIndex,
    size: 50,
    sort: [{ "@timestamp": "desc" }],
    query: {
      bool: { must }
    }
  });

  const hits = result.hits?.hits ?? [];
  return hits.map((hit) => ({
    id: hit._id,
    index: hit._index,
    score: hit._score,
    source: hit._source
  }));
}

import { embedMany, embed } from 'ai';
import type { EmbeddingModelV1 } from 'ai';

export type RagDocument = {
  id: string;
  content: string;
  embedding: number[];
};

const ragStore: RagDocument[] = [];

function cosineSimilarity(a: number[], b: number[]) {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export async function addDocuments(params: {
  model: EmbeddingModelV1 | string;
  chunks: { id: string; content: string }[];
}) {
  const response = await embedMany({
    model: params.model,
    values: params.chunks.map(chunk => chunk.content),
  });

  response.embeddings.forEach((embedding, index) => {
    ragStore.push({
      id: params.chunks[index].id,
      content: params.chunks[index].content,
      embedding,
    });
  });
}

export async function retrieve(params: {
  model: EmbeddingModelV1 | string;
  query: string;
  topK: number;
}) {
  if (ragStore.length === 0) return [];
  const result = await embed({ model: params.model, value: params.query });
  return ragStore
    .map(doc => ({
      doc,
      score: cosineSimilarity(result.embedding, doc.embedding),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, params.topK)
    .map(item => item.doc);
}

export function clearStore() {
  ragStore.length = 0;
}

export function listDocuments() {
  return ragStore.map(doc => ({ id: doc.id, preview: doc.content.slice(0, 120) }));
}

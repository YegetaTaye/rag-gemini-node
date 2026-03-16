import { ChromaClient } from "chromadb";

const client = new ChromaClient();

export async function getCollection() {
  return await client.getOrCreateCollection({
    name: "docs",
    embeddingFunction: {
      generate: () => [] // We provide the embeddings manually in ingest.js
    }
  });
}
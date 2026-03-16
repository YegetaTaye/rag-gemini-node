import dotenv from "dotenv";
dotenv.config();

import { GoogleGenerativeAI } from "@google/generative-ai";
import { loadDocument } from "./utils/loader.js";
import { chunkText } from "./utils/chunker.js";
import { getCollection } from "./db/chroma.js";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const embeddingModel = genAI.getGenerativeModel({
  model: "gemini-embedding-001"
});

async function run() {
  const text = await loadDocument("./ethiopian_constitution.pdf");
  const chunks = chunkText(text);
  const collection = await getCollection();

  const BATCH_SIZE = 90;

  for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
    const batchChunks = chunks.slice(i, i + BATCH_SIZE);
    
    // Format requests for batchEmbedContents
    const requests = batchChunks.map(chunk => ({
      content: { role: "user", parts: [{ text: chunk }] }
    }));

    let success = false;
    while (!success) {
      try {
        console.log(`Embedding chunks ${i} to ${i + batchChunks.length - 1}...`);
        const response = await embeddingModel.batchEmbedContents({ requests });
        
        const ids = batchChunks.map((_, idx) => `chunk-${i + idx}`);
        const embeddings = response.embeddings.map(e => e.values);
        
        // Upsert to avoid errors if we retry after a partial success or previous run
        await collection.upsert({
          ids: ids,
          documents: batchChunks,
          embeddings: embeddings
        });
        console.log(`Ingested batch of ${batchChunks.length} chunks.`);
        success = true;
      } catch (e) {
        if (e.message && e.message.includes('429')) {
          console.log(`Hit the 100 chunks/minute speed limit! Waiting 60 seconds...`);
          await new Promise(resolve => setTimeout(resolve, 60000));
        } else {
          console.error(`Failed at batch starting at ${i}:`, e.message);
          success = true; // Skip this batch if it's not a rate limit issue
        }
      }
    }
  }

  console.log("Ingestion complete!");
}

run();
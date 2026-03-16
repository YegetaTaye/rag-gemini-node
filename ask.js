import dotenv from "dotenv";
dotenv.config();

import { GoogleGenerativeAI } from "@google/generative-ai";
import { getCollection } from "./db/chroma.js";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const embeddingModel = genAI.getGenerativeModel({
  model: "gemini-embedding-001"
});

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash"
});

async function ask(question) {
  const embedding = await embeddingModel.embedContent(question);

  const collection = await getCollection();

  const results = await collection.query({
    queryEmbeddings: [embedding.embedding.values],
    nResults: 3
  });

  const context = results.documents.flat().join("\n");

  const prompt = `
    Context:
    ${context}

    Question:
    ${question}

    Answer using only the context above.
    `;

  const result = await model.generateContent(prompt);

  console.log("\nAnswer:\n");
  console.log(result.response.text());
}

const question = process.argv.slice(2).join(" ");

if (!question) {
  console.error("Please provide a question!\nExample: node ask.js \"What are the main principles?\"");
  process.exit(1);
}

ask(question);
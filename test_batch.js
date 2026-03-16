import dotenv from "dotenv";
dotenv.config();
import { GoogleGenerativeAI } from "@google/generative-ai";
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const embeddingModel = genAI.getGenerativeModel({ model: "gemini-embedding-001" });
async function run() {
  const reqs = [{ content: { role: "user", parts: [{ text: "hello" }]}}, { content: { role: "user", parts: [{ text: "world" }]}}];
  try {
    const res = await embeddingModel.batchEmbedContents({ requests: reqs });
    console.log(res.embeddings.length);
  } catch (e) {
    console.error(e);
  }
}
run();

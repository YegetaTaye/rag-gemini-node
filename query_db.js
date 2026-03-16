import { getCollection } from "./db/chroma.js";

async function query() {
  const collection = await getCollection();

  // Get count of documents
  const count = await collection.count();
  console.log(`Total documents in DB: ${count}`);

  // Fetch a few sample documents
  const data = await collection.get({
    limit: 10,
    include: ["documents", "metadatas"]
  });

  console.log("\nSample documents:");
  for (let i = 0; i < data.ids.length; i++) {
    console.log(`\nID: ${data.ids[i]}`);
    console.log(`Text preview: ${data.documents[i].substring(0, 100)}...`);
  }
}
query();

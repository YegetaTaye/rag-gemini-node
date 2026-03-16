export function chunkText(text, chunkSize = 500, overlap = 100) {
  const chunks = [];
  let start = 0;

  while (start < text.length) {
    const chunk = text.slice(start, start + chunkSize);
    chunks.push(chunk);
    start += chunkSize - overlap;
  }

  // console.log("Chunks:", chunks);
  return chunks;
}
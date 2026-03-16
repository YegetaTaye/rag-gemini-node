import fs from "fs";
import { PDFParse } from "pdf-parse";

export async function loadDocument(filePath) {
  const buffer = fs.readFileSync(filePath);

  if (filePath.endsWith(".pdf")) {
    const parser = new PDFParse({ data: buffer });
    const data = await parser.getText();
    return data.text;
  }

  return buffer.toString();
}

const data = await loadDocument("./ethiopian_constitution.pdf");
// console.log("Successfully extracted text of length:", data.length);
// console.log("Eextracted text :", data);

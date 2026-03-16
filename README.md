# 🔍 RAG with Gemini + ChromaDB (Node.js)

A minimal but fully functional **Retrieval-Augmented Generation (RAG)** pipeline built with Node.js. It lets you ingest PDF documents, embed them using Google's **Gemini Embedding API**, store the vectors in **ChromaDB**, and then ask natural-language questions answered using **Gemini 2.5 Flash** — grounded entirely in your documents.

---

## ✨ Features

- 📄 **PDF ingestion** — extracts and chunks text from any PDF file
- 🧠 **Gemini embeddings** — uses `gemini-embedding-001` via the Google Generative AI SDK
- ⚡ **Batch embedding** — processes chunks in batches of 90 with automatic rate-limit retry
- 🗄️ **ChromaDB vector store** — persistent local vector database via Docker
- 💬 **Question answering** — retrieves the most relevant chunks and generates context-grounded answers with `gemini-2.5-flash`

---

## 🏗️ Architecture

```
PDF File
   │
   ▼
loader.js  ──► extracts raw text (pdf-parse)
   │
   ▼
chunker.js ──► splits into overlapping chunks (500 chars, 100 overlap)
   │
   ▼
ingest.js  ──► batch-embeds chunks via Gemini API → upserts into ChromaDB
                                                           │
                                                           ▼
ask.js  ──► embeds question → queries ChromaDB → generates answer via Gemini
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Docker](https://www.docker.com/) & Docker Compose
- A [Google Gemini API key](https://aistudio.google.com/app/apikey)

### 1. Clone the repository

```bash
git clone https://github.com/your-username/rag-gemini-node.git
cd rag-gemini-node
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 4. Start ChromaDB

```bash
docker compose up -d
```

This starts a persistent ChromaDB instance at `http://localhost:8000`.

### 5. Add your document

Replace (or place alongside) the default PDF with your own document:

```bash
cp /path/to/your/document.pdf ./my-document.pdf
```

Then update the file path in `ingest.js`:

```js
const text = await loadDocument("./my-document.pdf");
```

### 6. Ingest the document

```bash
npm run ingest
```

This will chunk the PDF, batch-embed all chunks, and store them in ChromaDB. If the Gemini API rate limit is hit (100 chunks/minute), it waits 60 seconds and retries automatically.

### 7. Ask a question

```bash
node ask.js "What are the fundamental rights guaranteed by the constitution?"
```

---

## 📁 Project Structure

```
rag-gemini-node/
├── ask.js              # CLI entrypoint — embeds a question and generates an answer
├── ingest.js           # Ingestion pipeline — loads, chunks, embeds, and stores
├── docker-compose.yml  # ChromaDB service definition
├── utils/
│   ├── loader.js       # PDF and text file loader (pdf-parse)
│   └── chunker.js      # Sliding-window text chunker
├── db/
│   └── chroma.js       # ChromaDB client and collection helper
└── .env                # API keys (not committed)
```

---

## 🛠️ Configuration

| Parameter | Location | Default | Description |
|---|---|---|---|
| `chunkSize` | `utils/chunker.js` | `500` | Characters per chunk |
| `overlap` | `utils/chunker.js` | `100` | Overlapping characters between chunks |
| `BATCH_SIZE` | `ingest.js` | `90` | Chunks per embedding API call |
| `nResults` | `ask.js` | `3` | Number of context chunks retrieved per query |
| ChromaDB port | `docker-compose.yml` | `8000` | Port exposed by the ChromaDB container |

---

## 📦 Dependencies

| Package | Purpose |
|---|---|
| `@google/generative-ai` | Gemini embedding & generation API |
| `chromadb` | Vector database client |
| `pdf-parse` | PDF text extraction |
| `dotenv` | Environment variable loading |

---

## 📝 Notes

- ChromaDB data is persisted in a Docker volume (`chroma_data`), so your vectors survive container restarts.
- The ingestion uses `upsert` — you can safely re-run `npm run ingest` without creating duplicates.
- Answers are strictly grounded in the retrieved context: the prompt instructs the model to answer *only* from the provided chunks.

---

## 📄 License

ISC

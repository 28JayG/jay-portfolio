import type { CaseStudy } from "../types";

/**
 * PaperPilot — open-source RAG literature-review assistant (solo side project).
 * Every claim below was checked against the paperpilot repo (backend/app, web/src).
 * Code samples are simplified from the real implementation and labelled as such.
 */
export const paperpilot: CaseStudy = {
  slug: "paperpilot",
  lede:
    "A literature-review assistant built on retrieval-augmented generation (RAG). Upload research PDFs, ask questions across all of them, and get streamed answers grounded in the papers, with inline citations to the exact paper and page and a side panel that shows the quoted source.",
  facts: [
    { label: "Type", value: "Solo side project" },
    { label: "Backend", value: "Python · FastAPI" },
    { label: "Frontend", value: "Next.js · TypeScript" },
    { label: "Runs", value: "Locally, free by default" },
  ],
  sections: [
    {
      id: "overview",
      title: "Project introduction",
      blocks: [
        {
          type: "p",
          text: "PaperPilot answers questions from your own papers, not from a model's memory. Every answer cites where it came from: a numbered marker in the text opens the paper, page range and quoted passage it was drawn from, so a claim can be checked in one click.",
        },
        {
          type: "image",
          src: "/assets/projects/paperpilot/chat-cited-answer.jpg",
          alt: "PaperPilot chat answering a question about self-attention with an inline [1] citation, and a Sources panel showing the cited paper, its page range and the quoted passage.",
          width: 1024,
          height: 768,
          caption: "A streamed answer with an inline [1] citation; the Sources panel shows the paper, page range and quoted passage.",
        },
        {
          type: "p",
          text: "It is built end to end: a typed Python backend for ingestion, retrieval and answering, and a Next.js frontend for the library and chat.",
        },
      ],
    },
    {
      id: "context",
      title: "Business context",
      blocks: [
        {
          type: "p",
          text: "A literature review means holding many papers in your head at once. General chatbots answer fluently but can't say which paper a statement came from, and that is exactly what a reviewer needs to know.",
        },
        {
          type: "list",
          items: [
            "Answers must be grounded in the uploaded papers and say where each point came from.",
            "Questions span many papers, not just one document.",
            "Research PDFs are often private or unpublished, so running locally matters.",
          ],
        },
      ],
    },
    {
      id: "problem",
      title: "The problem",
      blocks: [
        {
          type: "cards",
          items: [
            {
              title: "Finding the right passages",
              text: "Pure vector search misses exact terms; pure keyword search misses paraphrases. Retrieval has to handle both.",
            },
            {
              title: "Answers you can verify",
              text: "A citation is only useful if it points at the exact paper and page, and the quoted source is one click away.",
            },
            {
              title: "Responsive, not batch",
              text: "LLM answers take seconds. The text should appear as it is generated, citations included.",
            },
            {
              title: "Free to run",
              text: "Embeddings and the language model should run on a laptop by default, with a hosted model as an option rather than a requirement.",
            },
          ],
        },
      ],
    },
    {
      id: "architecture",
      title: "Technical architecture",
      blocks: [
        {
          type: "p",
          text: "Two pipelines share one Postgres database. Ingestion runs once per PDF: split it into chunks, embed them locally, and store both a vector index and a full-text index. Asking runs per question: retrieve candidates both ways, fuse the rankings, and stream a cited answer from the configured language model.",
        },
        {
          type: "diagram",
          id: "paperpilot-pipeline",
          caption: "Ingest once, ask many times. Both search methods live in the same Postgres database.",
        },
      ],
      subsections: [
        {
          id: "ingestion",
          title: "Ingestion and the library",
          blocks: [
            {
              type: "p",
              text: "The Library page uploads a PDF and shows its processing status until it is ready. The backend splits the paper into chunks that keep their page numbers for citations, then embeds each chunk with a local sentence-transformers model (BAAI/bge-small-en-v1.5). Chunks are stored in Postgres 16: the embedding goes in a pgvector column with an HNSW index, and a generated tsvector column feeds Postgres full-text search.",
            },
            {
              type: "image",
              src: "/assets/projects/paperpilot/library-ready.jpg",
              alt: "PaperPilot Library page with a drag-and-drop PDF upload area and one processed paper, Attention and Retrieval in Modern NLP, marked Ready.",
              width: 1024,
              height: 768,
              caption: "The Library: drag in a PDF, and it is split, embedded and indexed until it shows Ready.",
            },
          ],
        },
        {
          id: "retrieval",
          title: "Hybrid retrieval with Reciprocal Rank Fusion",
          blocks: [
            {
              type: "p",
              text: "Each question runs two searches: dense vector search for meaning, and Postgres full-text search for exact words such as names, acronyms and terminology. The two ranked lists are merged with Reciprocal Rank Fusion, which uses only each chunk's position in each list. That avoids comparing a cosine similarity with a text-match score, which are on different scales.",
            },
            {
              type: "code",
              file: "fusion.py",
              caption: "Simplified from the real implementation (k = 60, the constant from the original RRF paper).",
              code: `def reciprocal_rank_fusion(rankings, *, k=60):
    scores: dict[int, float] = {}
    for ranking in rankings:                    # e.g. [vector_ids, fulltext_ids]
        for position, chunk_id in enumerate(ranking, start=1):
            scores[chunk_id] = scores.get(chunk_id, 0.0) + 1 / (k + position)
    return sorted(scores.items(), key=lambda item: item[1], reverse=True)`,
            },
            {
              type: "list",
              items: [
                "A chunk found by both searches rises to the top; one found by only one still counts.",
                "Each search returns a bounded number of candidates (20 by default, capped at 40 because pgvector's HNSW search examines about 40 by default).",
              ],
            },
          ],
        },
        {
          id: "answers",
          title: "Streamed, cited answers",
          blocks: [
            {
              type: "p",
              text: "The retrieved chunks are numbered and given to the language model, which answers with [n] markers pointing at them. The answer streams to the browser over Server-Sent Events, and the frontend turns each [n] into a button that opens the Sources panel with the paper, page range and quoted text. A second mode produces a cited, structured summary across the papers.",
            },
            {
              type: "list",
              items: [
                "The model sits behind a provider interface: local Ollama (llama3.2) by default, or Claude by changing one environment variable.",
                "Embeddings are local too, so the whole app runs offline and free by default.",
              ],
            },
          ],
        },
        {
          id: "frontend",
          title: "Frontend",
          blocks: [
            {
              type: "p",
              text: "The web app is Next.js (App Router) with TypeScript and Tailwind CSS: a Library page for uploads and processing status, and a Chat page that renders the streamed answer with clickable citations and the Sources side panel.",
            },
            {
              type: "list",
              items: [
                "The chat transcript is an aria-live log, so screen readers announce streamed answers.",
                "Controls are labelled and have visible focus states.",
              ],
            },
          ],
        },
      ],
    },
    {
      id: "challenges",
      title: "Engineering challenges",
      blocks: [
        {
          type: "cards",
          items: [
            {
              title: "Merging two kinds of score",
              text: "Vector similarity and text-match rank can't be added together. Rank-based fusion sidesteps calibration entirely.",
            },
            {
              title: "Citations that survive streaming",
              text: "Markers arrive token by token, but each must resolve to a specific chunk, paper and page in the UI.",
            },
            {
              title: "Swappable models",
              text: "Local and hosted LLMs, and the embedding model, sit behind interfaces so the rest of the code doesn't care which one runs.",
            },
            {
              title: "Search inside one database",
              text: "Vector and full-text indexes live next to the paper metadata in Postgres, rather than in a separate search service.",
            },
          ],
        },
      ],
    },
    {
      id: "decisions",
      title: "Key decisions and trade-offs",
      blocks: [
        {
          type: "decisions",
          items: [
            {
              decision: "Hybrid retrieval fused with RRF",
              why: "Dense search catches paraphrases, full-text catches exact terms; RRF combines them without tuning score weights.",
              tradeoff: "Two searches per question, and the fusion ignores how confident each search was.",
            },
            {
              decision: "pgvector in Postgres, not a dedicated vector database",
              why: "One datastore for papers, chunks, vectors and full-text, with migrations, transactions and joins.",
              tradeoff: "A dedicated vector store would scale further; Postgres keeps the system simple at this size.",
            },
            {
              decision: "Local models by default, behind provider interfaces",
              why: "Free and offline out of the box, and private papers never leave the machine.",
              tradeoff: "A small local model writes weaker answers than a hosted one, so Claude stays one setting away.",
            },
            {
              decision: "Server-Sent Events for streaming",
              why: "Answers flow one way, server to browser, over plain HTTP; SSE is the simplest fit.",
              tradeoff: "No messages from the client mid-stream; a new question is a new request.",
            },
            {
              decision: "480-token chunks, not larger",
              why: "The embedding model reads at most 512 tokens; bigger chunks would be silently truncated when embedded, so search would miss text the answer later cites. The config refuses settings that would truncate.",
              tradeoff: "Smaller chunks mean more of them per paper; longer chunks need a long-context embedding model and a migration.",
            },
            {
              decision: "Background tasks instead of a job queue for ingestion",
              why: "Zero extra infrastructure; papers still stuck in processing are marked failed on startup.",
              tradeoff: "Work is lost if the process dies mid-ingest. A queue plus object storage is the documented next step.",
            },
          ],
        },
      ],
    },
    {
      id: "implementation",
      title: "Implementation approach",
      blocks: [
        {
          type: "list",
          items: [
            "Typed throughout: mypy in strict mode and ruff on the backend, TypeScript on the frontend.",
            "152 pytest tests, including integration tests against a separate Postgres test database and tests that load the real embedding model.",
            "GitHub Actions CI on every push and pull request: backend lint, types and unit + integration tests against a pgvector service; web lint, types and build.",
            "A Playwright end-to-end test drives the real stack (upload a PDF, wait for processing, ask, assert a clickable cited source) using a deterministic stub LLM provider. It runs locally; CI skips it to avoid downloading the embedding model.",
            "Database schema managed with SQLAlchemy 2 and Alembic migrations; docker-compose runs Postgres with pgvector, or the whole stack.",
            "MIT licensed, with contributor docs and written deployment notes (web on Vercel, API and database on Render or Fly.io).",
          ],
        },
        {
          type: "p",
          text: "Retrieval quality is measured, not guessed. An evaluation script ingests a small fixed corpus into its own database and scores whether search surfaces the paper that answers each question: hit rate (is the right paper in the top k?) and mean reciprocal rank (how high does it rank?).",
        },
        {
          type: "callout",
          tone: "note",
          title: "Current eval result",
          text: "On the built-in corpus (10 questions over 3 short papers), 90% hit rate at top-1, 100% at top-3, MRR 0.95. The corpus is small, so top-1 is the meaningful number: at top-3 the retriever barely has to choose.",
        },
      ],
    },
    {
      id: "outcome",
      title: "Outcome and learnings",
      blocks: [
        {
          type: "p",
          text: "A complete, open-source application: upload papers, ask questions across them, and check every claim against its source, with CI, an end-to-end test and a retrieval evaluation behind it.",
        },
        {
          type: "cards",
          items: [
            {
              title: "Measure retrieval, not vibes",
              text: "An answer can only be as good as the chunks it's given. A fixed eval turns changes to chunking or search into a number, as long as it's reported at a k where the retriever actually has to choose.",
            },
            {
              title: "Model limits shape the design",
              text: "The embedding model's 512-token window set the chunk size, and the config now refuses settings that would silently truncate text.",
            },
            {
              title: "Determinism makes tests possible",
              text: "Real LLM output varies. A stub provider behind the same interface gives the end-to-end test a stable answer, including a citation split across streamed pieces.",
            },
            {
              title: "Isolate every environment",
              text: "Tests, eval and E2E each use their own freshly migrated database, so runs are reproducible and never touch the dev library.",
            },
          ],
        },
        {
          type: "p",
          text: "Next steps already identified: run the end-to-end test in CI by caching the model download, and move ingestion to a job queue with stored PDFs so work survives a restart.",
        },
      ],
    },
  ],
  techGroups: [
    { group: "Backend", items: ["Python 3.12", "FastAPI", "SQLAlchemy 2", "Alembic"] },
    { group: "Search", items: ["Postgres 16", "pgvector (HNSW)", "Postgres full-text", "Reciprocal Rank Fusion"] },
    { group: "AI", items: ["sentence-transformers (bge-small)", "Ollama (llama3.2)", "Claude (optional)"] },
    { group: "Frontend", items: ["Next.js (App Router)", "TypeScript", "Tailwind CSS", "Server-Sent Events"] },
    { group: "Quality", items: ["pytest", "Playwright", "GitHub Actions CI", "Retrieval eval (hit rate, MRR)", "mypy (strict)", "ruff"] },
    { group: "Delivery", items: ["docker-compose", "Alembic migrations", "MIT license"] },
  ],
};

# AI Study Buddy API

The `server/` directory contains the Node.js/TypeScript backend for AI Study Buddy. It uses Express, Supabase, Google Gemini, and Firecrawl to support API health checks and the backend services for study-material ingestion and retrieval-augmented generation (RAG).

> **Current status:** The Express app currently exposes only `GET /health`. Authentication middleware and ingestion/RAG services are present in `src/`, but their API routes are not yet registered in `src/index.ts`. The mobile app's source-processing and AI API calls therefore need those routes wired up before they can be served by this backend.

## What is implemented

- **Express server:** JSON request parsing (up to 10 MB), CORS, and a health endpoint returning `{ "status": "ok" }`.
- **Supabase clients:** A server-side service-role client for database and Storage operations, plus an anon-key client used to validate access tokens.
- **Authentication middleware:** Reads a bearer token from `Authorization` (or `X-Access-Token`), validates it with Supabase Auth, and attaches the authenticated user ID to the request.
- **Source ingestion:** Loads a source belonging to the authenticated user, extracts text from PDFs, notes, or web pages, chunks the text, generates embeddings, saves chunks, and updates the source processing status.
- **PDF extraction:** Downloads PDFs from the private `study-materials` Storage bucket and extracts their text.
- **Web extraction:** Uses Firecrawl to scrape a URL's main content as Markdown.
- **RAG helpers:** Embeds a query and calls the `match_source_chunks` Postgres function to retrieve matching chunks; can also assemble text from ready study-set sources.
- **AI clients:** Configurable Google Gemini chat and embedding models.

The database schema and setup migrations are in [`../Supabase/migrations`](../Supabase/migrations).

## Requirements

- Node.js with support for `process.loadEnvFile`
- npm
- A configured Supabase project with the repository migrations applied
- Google Gemini API key
- Firecrawl API key

## Setup

From the repository root:

```sh
cd server
npm install
```

Create `server/.env` with:

```dotenv
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-publishable-or-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
GOOGLE_API_KEY=your-google-api-key
FIRECRAWL_API_KEY=your-firecrawl-api-key

# Optional model overrides
GOOGLE_CHAT_MODEL=gemini-2.5-flash
GOOGLE_EMBEDDING_MODEL=gemini-embedding-001

# Optional; used for server-side entitlement checks when configured
REVENUECAT_SECRET_API_KEY=
```

Keep the service-role key and all other secret keys on the server. Do not put them in the mobile app or expose them through `EXPO_PUBLIC_*` variables.

The environment loader requires the Supabase URL, anon key, service-role key, Gemini key, and Firecrawl key when backend modules that use it are loaded. The current health-only entry point does not load those modules.

## Run

Start the development server with automatic reload:

```sh
npm run dev
```

The current entry point listens on port `3000` and provides:

```text
GET http://localhost:3000/health
```

It responds with:

```json
{ "status": "ok" }
```

Although `PORT` is defined in `src/env.ts`, `src/index.ts` currently uses a hard-coded port (`3000`).

## Scripts

Run these commands from `server/`:

```sh
npm run dev        # Run src/index.ts with tsx watch
npm run typecheck  # Type-check without emitting files
npm run build      # Compile TypeScript to dist/
npm start          # Run the compiled server
```

## Source layout

```text
src/
  env.ts                 Environment loading and configuration
  index.ts               Express app and currently registered routes
  lib/
    ai.ts                Gemini chat and embedding models
    supabase.ts          Supabase clients and access-token validation
  middlware/
    auth.ts              Supabase bearer-token authentication middleware
  service/
    ingest.ts            Source text processing, chunking, and embeddings
    pdf.ts               PDF download and text extraction
    rag.ts               Vector retrieval and study-set context helpers
    web.ts               Firecrawl web-page extraction
  types/                 Express request and PDF package type declarations
```

The `middlware/` directory spelling reflects the existing source directory name.

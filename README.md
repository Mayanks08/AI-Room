# AI Study Buddy

AI Study Buddy is a cross-platform AI study workspace built with Expo and React Native. It provides Supabase authentication, persistent mobile sessions, and a study-set library backed by a PostgreSQL/Supabase database.

## Features

- Email/password sign-up and sign-in with Supabase Auth
- Persistent sessions on iOS, Android, and web
- Create and browse study sets
- Add source material as:
  - PDF uploads
  - Plain-text notes
  - Web URLs
- Track source processing status and errors
- Row-level security for study sets and source material
- Supabase Storage bucket for private PDF files
- Database support for summaries, flashcards, conversations, and vector-based RAG

The app currently includes the library and source-management flow. AI generation endpoints and their corresponding study screens are still being completed.

## Tech stack

- Expo SDK 55 and React Native 0.83
- Expo Router
- React 19
- Zustand
- TanStack Query
- Supabase Auth, PostgreSQL, Storage, and pgvector
- TypeScript
- Express API server
- Google Gemini and Firecrawl integrations on the server

## Prerequisites

- Node.js 20 or newer
- npm
- A Supabase project
- Google Gemini API credentials
- A Firecrawl API key if web ingestion is enabled

## Mobile app setup

1. Install the app dependencies:

   ```sh
   npm install
   ```

2. Create `.env` in the project root:

   ```dotenv
   EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   EXPO_PUBLIC_SUPABASE_KEY=your-publishable-or-anon-key
   EXPO_PUBLIC_API_URL=http://localhost:3000
   ```

   Use a Supabase publishable key or legacy anon key in the app. Never expose a service-role or secret key through `EXPO_PUBLIC_*` variables.

3. Start the Expo development server:

   ```sh
   npm start
   ```

   You can also start a platform directly:

   ```sh
   npm run android
   npm run ios
   npm run web
   ```

## Supabase setup

Run the SQL migrations in `Supabase/migrations` in the Supabase SQL Editor in this order:

1. `extensions_and_enums.sql`
2. `profile.sql`
3. `study_sets_and_sources.sql`
4. `rag_and_ai_tables.sql`
5. `match_source_chunks.sql`
6. `Rls_policies.sql`
7. `storage_bucket.sql`
8. `harden_functions_and_fk_indexes.sql`
9. `revoke_handle_new.sql`

The migrations add the application tables, row-level security policies, private `study-materials` storage bucket, and `match_source_chunks` vector-search function.

## API server setup

The optional Express server lives in `server/`.

1. Install server dependencies:

   ```sh
   cd server
   npm install
   ```

2. Create `server/.env`:

   ```dotenv
   PORT=3000
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your-publishable-or-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   GOOGLE_API_KEY=your-google-api-key
   GOOGLE_CHAT_MODEL=gemini-2.5-flash
   GOOGLE_EMBEDDING_MODEL=gemini-embedding-001
   FIRECRAWL_API_KEY=your-firecrawl-api-key
   REVENUECAT_SECRET_API_KEY=
   ```

   `SUPABASE_SERVICE_ROLE_KEY` and other secret keys must remain server-only.

3. Start the API:

   ```sh
   npm run dev
   ```

   The server currently listens on port 3000, and its health endpoint is available at `GET http://localhost:3000/health`.

## Validation

```sh
npm run lint
npx tsc --noEmit

cd server
npm run typecheck
npm run build
```

## Project layout

```text
src/
  app/                 Expo Router routes and layouts
  components/          Shared UI components
  features/
    auth/              Authentication store and screens
    study-sets/        Study-set queries and source actions
  lib/                 API, source, navigation, and theme helpers
  utils/               Supabase client
server/
  src/
    lib/               Supabase and AI clients
    service/           PDF, web, ingestion, and RAG services
    middlware/         Request authentication middleware
Supabase/
  migrations/          Database schema, RLS, storage, and indexes
```

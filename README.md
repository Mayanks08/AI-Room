# AI Study Buddy

AI Study Buddy is a cross-platform study app built with Expo and React Native. The project is developing a foundation for organizing study materials and studying them with AI.

## Current status

- Email and password sign-up and sign-in using Supabase Auth
- Persistent authentication sessions on mobile
- Library and settings tabs
- Supabase schema for study sets, notes/PDFs/web sources, summaries, flashcards, and conversations
- Vector storage and a similarity-search function for source chunks

The Library screen is currently a placeholder. The database schema provides a foundation for study features that are not yet available in the app UI.

## Requirements

- Node.js and npm
- A Supabase project

## Get started

1. Install dependencies:

   ```sh
   npm install
   ```

2. Create a `.env` file in the project root and add your Supabase project URL and client key:

   ```dotenv
   EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   EXPO_PUBLIC_SUPABASE_KEY=your-publishable-or-anon-key
   ```

   Use a Supabase publishable key (or legacy anon key) in the app. Never put a service-role or secret key in a client app.

3. Start the development server:

   ```sh
   npx expo start
   ```

   Open the app with Expo Go where supported, or use a development build. You can also start a platform-specific server with `npm run android`, `npm run ios`, or `npm run web`.

## Supabase database

The SQL migrations are in `Supabase/migrations`. For a new project, run them in the Supabase SQL Editor in this order:

1. `extensions_and_enums.sql`
2. `profile.sql`
3. `study_sets_and_sources.sql`
4. `rag_and_ai_tables.sql`
5. `match_source_chunks.sql`
6. `Rls_policies.sql`
7. `storage_bucket.sql`
8. `harden_functions_and_fk_indexes.sql`
9. `revoke_handle_new.sql`

These migrations create the app's tables, row-level security policies, private study-materials storage bucket, and vector search function.

## Useful commands

```sh
npm run lint
npx tsc --noEmit
```

## Project layout

```text
src/
  app/                 Expo Router routes and layouts
  features/
    auth/              Authentication screens and session state
    study-sets/         Study-set queries and actions
  utils/                Supabase client
Supabase/
  migrations/           Database schema and policies
```

The app uses Expo Router for navigation, Zustand for authentication state, TanStack Query for data fetching, and Supabase for authentication and data storage.

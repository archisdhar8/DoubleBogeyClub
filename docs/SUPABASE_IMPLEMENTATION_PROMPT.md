# Supabase Production Integration Prompt

Use this prompt in a future Codex task after creating the Supabase project and making its URL and anonymous key available locally.

---

You are working in the existing **Double Bogey Club** Expo 57 repository. Finish and validate the production Supabase integration without redesigning the current UI or removing the offline-development fallback.

Before changing code:

1. Read `AGENTS.md` and the exact Expo SDK 57 documentation relevant to any Expo APIs you touch.
2. Audit the existing implementation in:
   - `src/lib/supabase.ts`
   - `src/context/auth-context.tsx`
   - `src/repositories/social-repository.ts`
   - `src/repositories/golf-repository.ts`
   - `src/context/AppContext.tsx`
   - `src/features/golf/golf-context.tsx`
   - `supabase/migrations/202608150001_core_mvp.sql`
3. Preserve the current black and Augusta-green design system and the existing Golf GPS flow.

## Objective

Connect the existing private-beta app to a real Supabase project and make authentication, profiles, friendships, clubs, feed activity, rounds, scoring, shots, friendly matches, virtual stakes, and avatar storage production-ready.

## Required work

### Project and database setup

- Verify `.env` contains `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`. Never expose a service-role key in the Expo application.
- Link the Supabase CLI project and apply all migrations through the normal migration workflow.
- Review the existing schema for referential integrity, indexes, constraints, cascade behavior, timestamps, and idempotent client-generated IDs.
- Add new migrations instead of editing an already-applied migration.
- Enable Realtime only for the tables that need it: rounds or match state, reactions, and comments.
- Generate TypeScript database types from the live schema and commit them. Update the Supabase client and repositories to use those generated types; remove untyped payload assumptions where practical.

### Authentication and profiles

- Configure email OTP for the private beta and verify persistent sessions on iOS, Android, and web.
- Implement the complete signed-out, OTP requested, OTP verification, signed-in, expired-session, retry, and sign-out flows.
- Confirm the new-user trigger creates exactly one profile and safely handles missing display names.
- Add profile read/update hooks and avatar upload, replacement, and deletion using the `avatars` bucket.
- Show helpful UI states for invalid codes, rate limits, offline authentication, and expired sessions.

### Social data

- Replace remaining cloud-path mock mutations with repository methods for profiles, friendships, clubs, memberships, rounds, reactions, and comments.
- Keep local fixtures available only for development/test fallback when Supabase is not configured.
- Ensure feed queries hydrate authors, aggregate reaction counts, the current user's reactions, comments, and referenced round summaries efficiently.
- Make reaction and comment updates optimistic with rollback on failure and reconcile them with Realtime events without duplicates.
- Implement friend requests, acceptance/rejection, blocking, club membership, and profile privacy controls.

### Golf rounds and synchronization

- Persist draft and active rounds, participants, hole scores, confirmed shots, friendly matches, and virtual stakes—not only completed summaries.
- Make active-round writes local-first and queue cloud mutations with stable client-generated IDs.
- Implement retry-safe upserts and a durable sync queue that survives app restarts.
- Reconcile `draft`, `active`, `paused`, `completed`, `syncPending`, and `synced` states.
- Ensure a completed round stores immutable course and tee snapshots.
- Save the canonical round before creating an optional feed post/reference.
- Never upload continuous raw GPS history. Persist only confirmed shots and aggregate candidate acceptance/rejection metrics.
- Add realtime friendly-match status and leaderboard updates while preserving offline playability.

### Security and privacy

- Audit every Row Level Security policy using at least three test users: owner, accepted friend/member, and unrelated user.
- Verify private rounds cannot be read by unrelated users, friend-only rounds require an accepted friendship, club content requires the correct membership, and users can mutate only their own allowed records.
- Prevent participants from gaining owner privileges through writable foreign keys or payload JSON.
- Restrict avatar writes to each user's folder and validate supported content types and file-size limits.
- Add abuse-resistant limits for comments and other user-generated text where appropriate.
- Keep all stakes virtual. Do not add wallets, deposits, payouts, payment settlement, or real-money gambling mechanics.

### Tests and validation

- Add repository integration tests against a local Supabase instance or isolated test project.
- Add automated RLS tests for every table and visibility boundary.
- Test OTP authentication, session restoration, profile creation, friend-only feed visibility, reactions, comments, club access, interrupted round sync, duplicate retries, realtime updates, and avatar policies.
- Verify offline round completion followed by reconnection produces one canonical round with no duplicate scores, shots, match, reactions, or posts.
- Run and fix all failures from:

  ```bash
  npm run typecheck
  npm test
  npx expo install --check
  npx expo export --platform ios
  npx expo export --platform web
  ```

## Completion requirements

- Do not claim completion based only on compiling.
- Provide evidence that migrations applied, generated types match the live schema, critical RLS cases passed, OTP works, realtime updates propagate between two accounts, and an offline round synchronizes exactly once.
- Document all required Supabase dashboard settings, redirect URLs, environment variables, migration commands, type-generation commands, and local-test commands in `README.md`.
- Report any remaining manual dashboard or DNS/email-provider steps explicitly.

---

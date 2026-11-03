# Casebound Cloud Activation

R5.1 is local-first. The app remains fully playable with no cloud values. A
configured release adds private anonymous progress backup and aggregate verdict
statistics; it never needs an email, password or player name.

## 1. Create the project

1. Create a Supabase project.
2. In **Authentication → Providers**, enable anonymous sign-ins.
3. Review the anonymous sign-in rate limit before sharing a large public build.
   Supabase also recommends CAPTCHA or Turnstile where automated abuse is a
   realistic risk.

## 2. Install the schema

Open the project's SQL editor and run:

```text
supabase/migrations/20260809_casebound_cloud.sql
```

This creates:

- one private progress row per anonymous user, case and save version;
- an insert-only verdict event table;
- row-level security that restricts progress to `auth.uid()`;
- one aggregate-only verdict statistics function.

The mobile client cannot select raw verdict rows and must never receive a
Supabase service-role key.

## 3. Add local release values

Copy `.env.example` to `.env` and replace both values using the project's
**Connect** panel:

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_replace_me
```

The publishable key is designed for client use; security comes from the SQL
grants and row-level policies. Do not use the legacy service-role/secret key.

Restart Metro after changing an `EXPO_PUBLIC_` value:

```bash
npx expo start -c
```

For EAS Update, EAS Hosting or store builds, configure the same two environment
variables in the selected EAS environment before exporting or publishing. Expo
inlines public values at bundle time.

## 4. Acceptance check

1. Open Home and confirm **LOCAL SAVE · CLOUD READY** appears.
2. Start either case, make one action, return Home and allow the status to reach
   **DEVICE + CLOUD IN SYNC**.
3. Disable the connection, make another action and confirm the app remains
   playable and reports the queued update.
4. Restore the connection and press **RETRY**; the queue should clear.
5. Finish a case and confirm the verdict screen displays aggregate percentages.
6. In Supabase, confirm progress rows are owned by anonymous auth user IDs and
   raw verdict rows are not selectable through the mobile client.

## Activation record

The owner Supabase project was activated on 9 August 2026. Anonymous sign-in,
the production migration and the two local Expo public values were configured.
A live smoke test passed all of the following boundaries:

- anonymous authentication;
- private progress insertion and owner-only retrieval;
- insert-only verdict submission;
- aggregate verdict statistics through the RPC;
- denial or empty results for raw verdict-row selection by the mobile role.

The local `.env` is excluded by `.gitignore`. Neither the publishable key nor
any anonymous user identifier is copied into project or report documentation.

## Privacy limitation

Supabase anonymous authentication persists on the current installation. It is
not an account and cannot recover progress on another phone or after all app
data is erased. Cross-device recovery would require a later account-linking or
explicit transfer-code feature.

Official references:

- https://supabase.com/docs/guides/getting-started/quickstarts/expo-react-native
- https://supabase.com/docs/guides/auth/auth-anonymous
- https://supabase.com/docs/guides/database/postgres/row-level-security

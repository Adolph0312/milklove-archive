# MILKLOVE ARCHIVE — Supabase-connected web app

This is the Next.js frontend starter for the public archive. It includes:
- Public browsing of published records
- Owner email/password sign-in
- Admin-only create, edit, delete
- Direct image upload to Supabase Storage
- JSON backup export
- Pastel green MILK / pastel pink LOVE wordmark

## Requirements

- Node.js 20.9+
- Supabase project
- Supabase SQL migration from the companion `milklove_archive_backend_setup.zip`

## Setup

1. Extract this project.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from your Supabase project.
5. In Supabase SQL Editor, run the migration `001_archive_schema_and_rls.sql` from the backend setup pack.
6. Create your owner account in Supabase Authentication → Users. Keep public signups disabled.
7. Run the owner bootstrap SQL from the backend pack README to add your user UUID to `public.archive_admins`.
8. Run `npm run dev` and open http://localhost:3000.

## Security

- Do not put a Supabase service-role or secret key in frontend environment variables.
- Only the Supabase publishable/anon key belongs in `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- RLS is the security boundary. The UI hides admin controls for visitors, but database policies enforce permissions.
- Public bucket images are viewable by anyone with their URL. Only authorized admins can upload or delete them.

## Current implementation notes

- The app currently supports one cover image per entry. A gallery field exists in the database schema for future multi-image gallery support.
- Password reset flow, image gallery management, audit log, pagination, and advanced archive detail pages are planned follow-ups.
- The app has not been deployed. It requires your Supabase project values and owner account setup before cloud sync can be tested.

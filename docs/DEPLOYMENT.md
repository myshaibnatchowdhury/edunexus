# EduNexus — Deployment Guide (Vercel & Supabase Cloud)

This guide covers deploying EduNexus to production on Vercel with a Supabase PostgreSQL backend.

---

## 1. Supabase Cloud Setup

1. Create a new project in [Supabase Cloud](https://app.supabase.com).
2. Go to **Settings > API** to locate:
   - `Project URL`
   - `anon public key`
3. Execute `supabase/migrations/20261130000001_initial_schema.sql` in the Supabase SQL Editor.
4. Execute `supabase/seed.sql` to populate default classes, initial data, and roles.

---

## 2. Vercel Deployment

1. Push your repository to GitHub, GitLab, or Bitbucket.
2. Log in to [Vercel](https://vercel.com) and click **Add New Project**.
3. Import your `edunexus` repository.
4. Set the Environment Variables:
   ```env
   NEXT_PUBLIC_SUPABASE_URL = https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY = your-anon-key-here
   ```
5. Click **Deploy**. Vercel will run `npm run build` and launch the application on a global edge CDN.

---

## 3. Production Verification Checklist

- [ ] Confirm `/dashboard` loads KPI cards and Recharts graphs.
- [ ] Test student admission on `/people` and verify record persistence.
- [ ] Test daily roll call submission on `/academics?tab=attendance`.
- [ ] Test fee collection on `/finance?tab=collection` and download the generated PDF receipt.
- [ ] Test publish notice on `/administration?tab=notices`.
- [ ] Verify Row Level Security policies in Supabase dashboard.

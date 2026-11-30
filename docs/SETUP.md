# EduNexus — Setup Guide

EduNexus is an enterprise-grade School Management System built with Next.js (App Router), React, TypeScript, Tailwind CSS, and Supabase.

---

## 1. Prerequisites

- **Node.js**: v18.18+ or v20+ / v22+
- **npm** or **pnpm** or **yarn**
- **Supabase Account** (or local Supabase CLI instance)

---

## 2. Quick Start

1. Clone or navigate to the project directory:
   ```bash
   cd edunexus
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables:
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open your browser:
   Visit [http://localhost:3000](http://localhost:3000)

---

## 3. Database Migration Setup (Supabase)

EduNexus includes a comprehensive 36-table PostgreSQL schema with Row Level Security (RLS) policies.

1. Open your Supabase Dashboard: [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Go to **SQL Editor** > **New Query**.
3. Copy the contents of `supabase/migrations/20261130000001_initial_schema.sql` and run it.
4. Copy the contents of `supabase/seed.sql` to populate realistic initial school data, roles, classes, teachers, students, invoices, notices, and activity logs.

---

## 4. Storage Buckets

Configure the following storage buckets in Supabase Storage:
- `school-logos` (Public)
- `student-photos` (Restricted to school members)
- `teacher-photos` (Restricted to school members)
- `student-documents` (Restricted to authorized admins and guardians)
- `school-documents` (Restricted to staff)
- `receipts` (Restricted to accounting)

---

## 5. Persistent Local Sandbox Mode

If Supabase credentials are not provided initially, EduNexus automatically operates in **Persistent Local Sandbox Mode**:
- All 5 core pages (`/dashboard`, `/people`, `/academics`, `/finance`, `/administration`) are 100% interactive.
- CRUD operations for students, teachers, classes, attendance, marks, invoices, payments, and notices work persistently.
- Click the database badge in the sidebar or top bar to open the **Supabase PostgreSQL Connection Manager** at any time.

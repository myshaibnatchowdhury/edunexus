# EduNexus — Smart Education. Better Tomorrow.
### Professional Enterprise School Management System

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fmyshaibnatchowdhury%2Fedunexus&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY&project-name=edunexus)

![EduNexus Logo](/public/logo.png)

EduNexus is an enterprise-grade School Management System built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, and **Supabase PostgreSQL**.

---

## 🌟 Key Features

- **Strict 5-Page Architecture**:
  1. `/dashboard` — KPI metrics, enrollment charts, attendance rate, revenue vs expenses, recent audit feed.
  2. `/people` — Student admissions, faculty roster, detailed slide-out drawers, CSV and PDF export.
  3. `/academics` — Classes, sections, subjects, daily roll call attendance, examinations, GPA 5.0 calculation, PDF report cards, routine scheduler.
  4. `/finance` — Fee structures, payments via bKash/Nagad/Cash/Bank, printable PDF money receipts, invoice ledger, campus expenses.
  5. `/administration` — Institutional profile, 8-tier RBAC user management, bilingual notice board, branding colors, immutable audit logs, CSV backups.
- **Supabase Cloud + PostgreSQL**:
  - 36 production database tables with UUIDs, foreign keys, unique constraints, and indexes.
  - Row Level Security (RLS) policies for strict tenant and role isolation.
  - Persistent Local Sandbox Mode with immediate live CRUD functionality.
- **Bilingual & Localization**:
  - Full English and বাংলা language switcher.
  - Currency support: BDT (৳) and USD ($).
- **Design System**:
  - Primary Deep Emerald (`#087443`), Secondary Forest Green (`#064E3B`), Warm Gold Accent (`#D9A441`).
  - Interactive Recharts data visualizations.
  - Collapsible responsive sidebar and global quick search (`Ctrl+K`).

---

## 🚀 Getting Started

### 1. Installation
```bash
npm install
```

### 2. Configure Environment (Optional for Live Supabase)
Create `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```
*Note: If no Supabase key is provided, EduNexus seamlessly runs in Persistent Local Sandbox mode so you can test all features immediately.*

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

### 4. Build for Production
```bash
npm run build
npm run start
```

---

## 📁 Project Structure

```
edunexus/
├── src/
│   ├── app/
│   │   ├── page.tsx               # Landing & System Entry
│   │   ├── dashboard/page.tsx     # Page 1: Dashboard
│   │   ├── people/page.tsx        # Page 2: Students & Teachers
│   │   ├── academics/page.tsx     # Page 3: Academics Center
│   │   ├── finance/page.tsx       # Page 4: Finance Center
│   │   ├── administration/page.tsx# Page 5: Administration Center
│   │   ├── layout.tsx             # Root Layout & Theme
│   │   └── globals.css            # Tailwind & CSS Tokens
│   ├── components/
│   │   ├── layout/                # Sidebar, Navbar, AppShell
│   │   └── shared/                # Toasts, Search Modal, Supabase Modal
│   └── lib/
│       ├── context/               # Global App & Language Context
│       ├── database/              # TypeScript Database Types
│       ├── data/                  # School Data Service & Seeds
│       └── supabase/              # Supabase Client & Server
├── supabase/
│   ├── migrations/                # 36-table SQL schema & RLS
│   ├── seed.sql                   # Comprehensive initial seed data
│   └── config.toml                # Supabase local configuration
└── docs/                          # Architecture, Security & Deployment Guides
```

---

© 2026 EduNexus. All rights reserved.

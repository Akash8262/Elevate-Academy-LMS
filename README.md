# Elevate Academy — Learning Management System (POC)

A white-label Learning Management System (LMS) Proof of Concept designed for coaching institutes, educational businesses, and training organizations.

## Architecture & Persistence
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide React.
- **Database Schema:** `supabase/migrations/001_elevate_academy_schema.sql` (PostgreSQL schema + Row-Level Security policies).
- **Local POC Fallback:** Automatically uses `localStorage` persistence (`elevate_academy_lms_poc_v1`) when Supabase credentials are not configured, with a clean repository abstraction (`src/services/lmsRepository.ts`) ready for Supabase migration.
- **Sequential Progression Rule:** In this POC, completing **90%** of a lesson marks it completed and unlocks the next lesson in sequence.

## Running Locally
```bash
npm install
npm run dev
```

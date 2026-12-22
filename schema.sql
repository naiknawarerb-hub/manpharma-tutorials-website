-- MANPHARMA Tutorials database + security rules (Supabase/Postgres)
-- Run once in Supabase SQL editor after Raman creates the free project.
create table if not exists public.subjects(
  id text primary key, name text not null, code text, year int default 1, sort int default 0);
create table if not exists public.chapters(
  id uuid primary key default gen_random_uuid(),
  subject_id text references public.subjects(id),
  number int not null, title text not null check(char_length(title) between 3 and 120),
  status text not null default 'draft' check(status in ('draft','published')),
  pdf_path text, pages int, version int default 1,
  created_at timestamptz default now(), unique(subject_id,number));
create table if not exists public.profiles(
  id uuid primary key, email text unique not null,
  role text not null default 'student' check(role in ('student','admin')),
  created_at timestamptz default now());
create table if not exists public.progress(
  student_id uuid not null, chapter_id uuid references public.chapters(id),
  done boolean default false, bookmarked boolean default false,
  updated_at timestamptz default now(), primary key(student_id,chapter_id));
create table if not exists public.audit_log(
  id bigint generated always as identity primary key,
  admin_email text, action text, target text, at timestamptz default now());

alter table public.subjects enable row level security;
alter table public.chapters enable row level security;
alter table public.profiles enable row level security;
alter table public.progress enable row level security;
alter table public.audit_log enable row level security;

-- Admin = allowlisted email in JWT. Change only with Raman approval.
create or replace function public.is_admin() returns boolean language sql stable as $$
  select coalesce(auth.jwt() ->> 'email','') = 'manpharmatutorials@gmail.com' $$;

create policy "anyone reads subjects" on public.subjects for select using(true);
create policy "admin writes subjects" on public.subjects for all
  using(public.is_admin()) with check(public.is_admin());
create policy "students read published chapters" on public.chapters for select
  using(status='published' or public.is_admin());
create policy "admin writes chapters" on public.chapters for all
  using(public.is_admin()) with check(public.is_admin());
create policy "own profile only" on public.profiles for select
  using(id=auth.uid() or public.is_admin());
-- Students may create ONLY their own profile, and ONLY as student (no self-admin).
create policy "create own student profile" on public.profiles for insert
  with check(id=auth.uid() and role='student');
create policy "own progress only" on public.progress for all
  using(student_id=auth.uid())
  with check(student_id=auth.uid() and exists(
    select 1 from public.chapters c
    where c.id=chapter_id and c.status='published'));
create policy "admin reads audit" on public.audit_log for select using(public.is_admin());

-- Storage: create PRIVATE bucket named "notes" in Supabase dashboard FIRST,
-- then run the policies below. Never make the bucket public.
-- Admin: full write. Students: no direct table access; PDFs are served only
-- through short-lived signed URLs generated for published chapters.
create policy "admin manages note files" on storage.objects for all
  using(bucket_id='notes' and public.is_admin())
  with check(bucket_id='notes' and public.is_admin());
-- ADMIN-FIRST RULE: turn ON email confirmation in Supabase Auth settings and
-- register manpharmatutorials@gmail.com before the site is shared publicly,
-- so nobody else can claim the admin email.

-- API table privileges (RLS policies above decide who can actually use them)
grant select on public.subjects to anon, authenticated;
grant select on public.chapters to anon, authenticated;
grant insert, update, delete on public.subjects to authenticated;
grant insert, update, delete on public.chapters to authenticated;
grant select, insert on public.profiles to authenticated;
grant select, insert, update, delete on public.progress to authenticated;
grant select on public.audit_log to authenticated;

-- Round-2: course/year/semester for future-proof uploads (run in Supabase SQL editor)
alter table public.chapters add column if not exists course text default 'D.Pharm';
alter table public.chapters add column if not exists year int default 1;
alter table public.chapters add column if not exists semester text default 'Annual';
alter table public.chapters add column if not exists subject_name text;

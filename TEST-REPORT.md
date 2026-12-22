# Website v2 test report (local, 22 Dec 2026)
- JS syntax check (node --check): see build log
- Chapter data: 5 subjects, 53 chapters, exactly 1 ready
- No pricing/checkout/fake review/countdown strings in site files
- Login/admin UI present; activates only after Supabase config is filled
- Upload guard in code: PDF extension + MIME + %PDF- magic bytes + 20 MB cap
- Server-side security: schema.sql RLS (students published-only, own progress
  only, admin allowlist writes) — live attack tests run after Supabase connect:
  student->admin write, student->draft, student->other progress, bad upload,
  expired signed URL. All must fail before deploy approval.
- Evening audit 22 Dec 2026: fixed hosting-route contradiction in README/DOMAIN-CONNECT
  (Cloudflare Pages final, GitHub = source only; removed GitHub Pages DNS steps),
  added CSP header, profile-insert policy (own + student-only, no self-admin),
  progress limited to published chapters, explicit private-bucket storage policy,
  admin-first registration rule, privacy text corrected to email-only.
  JS syntax re-checked OK; chapter data unchanged (53 chapters, 1 ready).
  Live attack tests still pending Supabase connect — not claimed as done.

# Domain connect — manpharmatutorials.online (final step, Raman approval given 22 Dec 2026)
Route (corrected 22 Dec 2026 evening audit): Cloudflare Pages + Cloudflare DNS.
GitHub repo naiknawarerb-hub/manpharma-landing-page is only the source/backup;
GitHub Pages is NOT the final host (business-hosting terms + 100 GB/month soft cap).
Blocker found 22 Dec 2026: Muse GitHub connector is signed in as "ManPharma",
not "naiknawarerb-hub", so it cannot push to the repo yet. Fix: link/select
naiknawarerb-hub account + select manpharma-landing-page repository.
Alternative if GitHub access stays blocked: Cloudflare Pages direct upload of
this folder (needs Raman's Cloudflare sign-in; DNS already in Cloudflare).
Then:
1. Push website-v2 files to repo root (replaces old sales page; keep backup branch first).
2. Cloudflare dashboard -> Workers & Pages -> Create -> Pages -> connect the
   GitHub repo (or direct-upload this folder). No build command; output dir = root.
3. Pages project -> Custom domains -> add manpharmatutorials.online and
   www.manpharmatutorials.online (Cloudflare creates the DNS records itself;
   do NOT add GitHub Pages A records 185.199.x.x).
4. Wait for DNS + certificate, test https://manpharmatutorials.online on mobile,
   every link, PDF, login page. Report results to Raman.
Supabase login activates separately after Raman creates free project and
config.js gets URL + anon key; schema.sql runs once in SQL editor.
ADMIN-FIRST RULE: enable email confirmation in Supabase Auth BEFORE sharing the
site, and Raman registers manpharmatutorials@gmail.com first. If confirmation is
off and the admin email is unregistered, someone else could claim it.

## Scale decision (22 Dec 2026)
No separate/own server needed. Frontend on Cloudflare Pages CDN (free,
unlimited static bandwidth/requests; GitHub Pages avoided for final hosting
because its terms restrict online-business hosting and soft-cap 100 GB/month).
Backend on Supabase free (50,000 monthly active users, 1 GB file storage,
5 GB + 5 GB cached egress). First bottleneck will be PDF downloads egress,
not page visits: keep PDFs small/compressed, cache, monitor usage monthly;
upgrade Supabase Pro (~$25/mo) only when real usage nears limits and Raman
approves. Free Supabase pauses after ~1 week inactivity — keep-alive check
in maintenance routine.

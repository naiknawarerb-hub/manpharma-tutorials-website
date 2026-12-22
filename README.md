# MANPHARMA Tutorials — Website v1 (free D.Pharm notes hub)

Static site, no build step. Final host: Cloudflare Pages (GitHub repo = source/backup only, not GitHub Pages).
Domain: manpharmatutorials.online (DNS in Cloudflare; publish only after Raman approves).

## Files
- index.html — home, subjects, free guide, about, FAQ
- styles.css — one green/gold design system, mobile-first
- app.js — renders subjects/chapters from data
- data.js — THE chapter list (subjects → chapters → status/PDF)
- assets/logo.png — MANPHARMA Tutorials logo
- notes/ — chapter PDFs

## Adding a new chapter (only 2 steps)
1. Put the finished PDF in `notes/`
2. In `data.js`, find that chapter and set:
   `"status": "ready", "pdf": "notes/FILE-NAME.pdf", "note": "10 pages · source-checked"`
Re-upload those two files. Nothing else changes.

## Rules locked
- Notes free. No pricing, checkout, fake reviews, countdown or fake urgency.
- D.Pharm first; D.Pharm 2nd Year and B.Pharm shown as coming soon.
- A chapter shows Ready only when finished and source-checked.
- English copy only.

## Publish checklist (approval-gated)
1. Raman approves preview
2. Upload files to repo naiknawarerb-hub/manpharma-landing-page (replaces old sales page, backup branch first)
3. Cloudflare Pages: connect repo (or direct-upload this folder), no build command, output = root
4. Add custom domains manpharmatutorials.online + www in Pages (Cloudflare creates DNS; no GitHub A records)
5. Test every link and PDF on mobile

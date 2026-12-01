# Product

<!-- impeccable:product-schema 1 -->

> **Draft.** Everything below is inferred from the repo (`src/data/site.ts`,
> `README.md`, `public/resume.pdf`) and is marked _(inferred)_ until the owner
> confirms it. The owner's redesign brief will fill **Users**, **Product
> Purpose** and **Positioning**.

## Platform

web

## Users
_(inferred)_ People evaluating Sangam for a role or collaboration: recruiters
and engineering hiring managers (often arriving from an outreach email with a
tracking path), open-source maintainers and peers (KDE), and people who came
for the photography. They are usually skimming in a few seconds on a laptop,
or on a phone from an email or LinkedIn.

## Product Purpose
_(inferred)_ To show, fast and verifiably, that Sangam ships real software:
production work at Retsguide, merged KDE Plasma MRs, and working projects with
live demos. Success means the visitor reaches the resume, a project, or a
contact link (email / cal.com / LinkedIn / GitHub).

## Positioning
_Pending the owner's brief._ The candidate facts no neighbouring portfolio can
copy: merged KDE Plasma contributions with MR links; a full-stack internship
at a Danish legal-tech company while still a student; dual degree (B.Tech IT +
MBA) at ABV-IIITM Gwalior; a serious photography practice with its own
gallery; and the handle "Random-Pikachu".

## Operating Context
- Outreach emails link to `random-pikachu.dev/<token>`. Every path serves the home page (see `vercel.json`), so the first viewport is the outreach landing.
- The resume is `public/resume.pdf`, linked from the nav. There is a cal.com 15-minute booking link.
- Crawlers and LLMs read the prerendered HTML, JSON-LD and `llms.txt`.

## Capabilities and Constraints
- Single-page home (about, experience, projects, contact) plus a separate `/photography` gallery.
- A GitHub contribution heatmap is fetched from the DevTrackr API at runtime, so it has loading, error and empty states.
- A light/dark theme toggle exists today. Whether it stays is a design decision.
- Static hosting on Vercel; no backend of its own.

## Brand Commitments
_(inferred, confirm)_ The name "Sangam Pratap Singh" and the handle
"Random-Pikachu" / `random-pikachu.dev`. There is a playful Pikachu motif
(ASCII art, "Pokedex Entry #025"), and whether it stays is the owner's call.
Logo and favicons are in `public/`.

## Evidence on Hand
- Experience: Retsguide (Jun 2026–present), KDE Plasma (Dec 2025–May 2026, 5 MR links + a "This Week in Plasma" feature), OpenSphere (Jul–Sep 2025). All in `site.ts`.
- 8 projects with GitHub, live and video links (`site.ts`). Project screenshots are in `.archive/unused-project-images/` (large PNGs that need optimising before use).
- 27 photographs with derivatives in `public/photos/` and the manifest in `src/data/photos.ts`.
- **Absent, must not be fabricated:** testimonials, client logos, user counts, star counts, or metrics beyond those in `site.ts` and the resume.

## Product Principles
_(inferred, confirm)_
1. Proof over claims: every statement links to something checkable (an MR, a repo, a live demo).
2. Fast to scan: a recruiter gets who, what and how to reach him in one viewport.
3. Personality without noise: the site should feel like one specific person, not a template.

## Accessibility & Inclusion
WCAG 2.2 AA as the floor, enforced by `npm run design:gate`.

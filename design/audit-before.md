# Audit: the design on `main` before the redesign (2026-12-01)

Commit `eba3038`. First-viewport captures: `design/before/before-1440.png`, `design/before/before-390.png`.
This is the brownfield step: list the slop first, then run the design-first
workflow. The old look is **evidence and anti-reference**, not authority.

## Deterministic results

**`npm run design:gate`: FAILED, 49 failures and 13 warnings across `/` and `/photography`.**

| Rule | Where | Detail |
|---|---|---|
| `axe:color-contrast` (serious) | both pages | `#999` faint text on white = 2.8:1. Orange accent `#d97706` on white = 3.2:1. Section labels, nav links, "keep scrolling" and chips all fail 4.5:1 |
| `axe:label-content-name-mismatch` | home | Project links ("github", "live", "demo") and contact links carry aria-labels that don't contain their visible text |
| `banned-display-font` / `banned-font` | both pages | Inter is the display and body face everywhere |
| `reduced-motion` | home | An infinite `pulse` keeps running under `prefers-reduced-motion: reduce` |
| `tap-target` (<24px) | home @390 | 32 targets, mostly project link rows (17px tall) and contact links (23px) |
| `tap-target` (<44px, warn) | home @390 | Theme toggle 34px, menu button 36px, mobile nav items 28px |

**`impeccable detect` (built HTML): 8 anti-patterns.** `overused-font`
(Inter), `low-contrast` (×3 groups), and `wide-tracking` (0.15–0.18em on body
text, ×3).

## Slop by eye (ANTI_SLOP_CHECKLIST)

1. **Generic at a glance:** yes. The first viewport is a centred giant sans wordmark (`/sangam`) on a faint grid, with a tracked mono subtitle and "keep scrolling". That is the 2024–25 developer-portfolio default.
2. **Broadsheet hairlines + tracked mono labels**, one of the named convergence trios: `[ 00 ]` section labels, letter-spaced mono everywhere, hairline dividers.
3. **`01 / 02 / 03` numbering on things that are not a sequence:** section numbers `[ 00 ]–[ 03 ]` and project indices `01 //–08 //`.
4. **Bento grid as page structure** for projects: 8 near-identical bordered cards, each with a title, paragraph, chip row and link row. There are no images or demos, so the work is never shown, only described.
5. **Chip clouds standing in for content:** the skills cloud in About, a stack chip row per job, and a chip row per project.
6. **Monospace as a costume:** body copy of the experience bullets and the project links set in mono.
7. **An arrow on every link:** `resume ↗`, `schedule ↗`, `github ↗`, `live ↗`, `demo ↗`, `mail ↗`.
8. **Centred everything** in the hero and contact sections, with a left-aligned narrow column in between. The page has no structural idea.
9. **The first viewport proves nothing.** The only fact is "building a legal tech startup for denmark…". The KDE MRs, the Retsguide work and the projects are all below the fold. For outreach-email visitors (`/<token>` paths) this viewport *is* the pitch.
10. **Huge dead whitespace**: about 1 viewport of nothing between the hero and About at 1440, and long empty bands between sections.
11. **Photography**, a real differentiator, is a nav link and a chip. It never appears on the home page.

## What is worth keeping (product truth, not look)
- `src/data/site.ts` as the single source of truth, plus the prerender / JSON-LD / `llms.txt` pipeline.
- Real, checkable proof: 5 merged KDE MRs with links, the "This Week in Plasma" feature, and live demos and videos for most projects.
- The photography gallery (27 photos, all shot on a Nothing Phone (1)).
- The personality signals (Random-Pikachu, the Pikachu motif). They are a brand question for the owner, and the redesign may express them very differently.
- The light/dark toggle, the skip link and `SmoothScroll`'s reduced-motion handling are good instincts. Their implementations get redone with the new system.

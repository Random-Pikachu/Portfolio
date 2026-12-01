---
status: unlocked          # flip to `locked` once a direction is chosen; tokens below then become law
version: 0
# YAML tokens are normative once locked (Google Labs DESIGN.md format). Every
# colour has a ROLE; accent = the single primary action only.
colors: {}                # background, surface, text, muted, accent, border, focus, (dark variants)
typography: {}            # display, body, mono: family, weights, scale ratio, sizes (max 8)
spacing: [4, 8, 12, 16, 24, 32, 48, 64, 96]
rounded: {}               # small named radius scale; not one radius everywhere
elevation: {}             # named levels; not one grey 0.1 shadow on everything
motion: {}                # durations (<300ms UI), easing curves, the one signature moment
breakpoints: {}
---

# DESIGN.md: Portfolio

> **Status: UNLOCKED.** There is no approved visual world yet. Do not write UI
> code until the design workflow in `AGENTS.md` §2 has run and this file is
> locked.
>
> **Redesign note:** the look on `main` (Inter + JetBrains Mono, faint grid
> background, orange accent, centred `/sangam` hero, `[ 00 ]` section labels,
> chip clouds, bento project cards) is the **incumbent being replaced**. Treat it
> as evidence of the subject and as an anti-reference, not as authority. See
> `design/audit-before.md`.

## Overview
- **Brief (1–2 lines):** _pending the owner's brief_
- **Subject / audience / the one job:** _from PRODUCT.md once confirmed_
- **Mode:** Experience (a portfolio, where the work leads) with Read sections (experience detail)
- **Dials:** variance _/10 · motion _/10 · density _/10, and why
- **Differentiators (1–2):** the decisions that make this unmistakably *this* person's site and not a template

## References
Links and what was taken from each. The full steal/avoid notes are in `design/refs/notes.md`.

## Direction chosen and why
The three directions (`design/directions/`), how each scored against the
brief-derived checklist, and the winner (`design/approved.png`).

## Colors
Strategy: Restrained, Committed, Full palette or Drenched, and why. Write one
sentence of physical scene (who views this, where, under what light) that
decides light vs dark. Give each token's role and its contrast pair.

## Typography
At most 2 families plus mono for code and data only. Name the display face and
say why it fits this subject. One modular scale. Headings: line-height 1.0–1.2,
tracking −0.01 to −0.03em. Body: line-height 1.5, 45–75 characters per line.
Hierarchy uses at least 2 of size, weight and colour.

## Layout
A named page structure (not hero → cards → CTA). Grid, breakpoints, and how
mobile **differs** from desktop rather than just scaling down.

## Components and states
Reused components by name. Every interactive state: hover, focus-visible,
active, disabled. Every data state: empty, loading, error, success, each
visibly signified.

## Motion
What moves and why. One signature moment instead of scattered micro-motion.
UI motion stays under 300ms with a custom ease-out: never ease-in, never
`scale(0)`. Animate transform and opacity only. Reduced motion is always
honoured, with no infinite animations under `reduce`.

## Do's and Don'ts
- Everything in `design/ANTI_SLOP_CHECKLIST.md`.
- Project-specific bans: _added when locked_

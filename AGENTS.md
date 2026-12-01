# AGENTS.md

Rules for any coding agent working on this repo (Claude Code, Codex, Cursor,
Copilot, Gemini). Claude Code reads this through `CLAUDE.md`.

The owner wants **minimal intervention and maximum autonomy**: a 1–2 line
brief in, a finished and verified result out. The bar is **high-quality
output only**. A result that could pass for any AI-generated portfolio is a
failure, even if it works.

---

## 1. The project

Personal portfolio of Sangam Pratap Singh (Random-Pikachu), at
`https://random-pikachu.dev`. Product truth lives in `PRODUCT.md`. Visual
decisions live in `DESIGN.md`.

- **Stack:** React 19 + TypeScript, Vite 7, Tailwind CSS v4 (`@tailwindcss/vite`), deployed on Vercel.
- **Entries:** `index.html` (home, single page) and `photography.html` (gallery, a separate bundle). Both are listed in `vite.config.ts` `rollupOptions.input`.
- **Content source of truth:** `src/data/site.ts`. Bio, experience, projects and skills all come from here. Never hardcode content in components.
- **SEO pipeline:** `npm run build` does typecheck → client build → SSR build → `scripts/prerender.mjs`. That step bakes static HTML, JSON-LD (`src/data/structuredData.ts`), `sitemap.xml` and `llms.txt` into `dist/`. Do not add `sitemap.xml` or `llms.txt` to `public/`.
- **Photos:** `npm run photos` (`scripts/build-photos.mjs`) makes the webp derivatives in `public/photos/` and the manifest in `src/data/photos.ts`. Raw originals live in the gitignored `photos-raw/`.

### Invariants: never break these
1. `vercel.json` rewrites **every** path to `/` on purpose. Arbitrary URLs are open-tracking tokens for outreach emails. Keep the rewrite, the `noindex` header on non-root paths, and the canonical pointing at `/`.
2. Prerender must keep working. Every component must render under `renderToString` with no `window` or `document` at module scope or during render.
3. Content comes from `site.ts`, and the structured data is derived from it. Keep the page and the JSON-LD in sync.
4. Never invent facts: no made-up metrics, testimonials, logos, employers, dates or links. Use only what is in `site.ts`, `public/resume.pdf`, or what the owner says.
5. Analytics (Umami in `index.html`, `@vercel/analytics`) stays unless the owner says otherwise.
6. `.env` is local config. Never print its values or commit new secrets.

### Commands
```
npm run dev            # Vite dev server (http://localhost:5173)
npm run build          # full production build incl. prerender
npm run lint           # eslint
npm run design:shoot   # screenshots at 1440 + 390 → design/shots/
npm run design:gate    # deterministic design gate (exit 1 on failure)
npm run design:detect  # Impeccable slop detector on src/ (pattern rules)
npm run design:detect:built  # full rule set (contrast, tiny text…) on dist/*.html, after `npm run build`
npm run design:check   # detect + gate: run before showing anything
```
Add `-- --build` to `design:shoot` / `design:gate` to test the prerendered
production build (run `npm run build` first). Add `-- --url <url>` to test any
URL, such as the live site.

---

## 2. Design: mandatory, before any UI code

**Lead skill: Impeccable** (`.claude/skills/impeccable`, `/impeccable`). Use
only this one lead design skill. Do not also load `frontend-design` or any
other design skill for the same task, because stacking them causes conflicts.
Impeccable's reviewer agents live in `.claude/agents/`.

### The workflow
1. **Read** `PRODUCT.md` and `DESIGN.md`. If DESIGN.md says `status: unlocked`, run this whole workflow. Never invent a visual system inline.
2. **Research (no code).** Collect 8–12 real references, at least 2 from outside "developer portfolio". Sources: the Mobbin MCP connector when it is connected, live sites captured with `npm run design:shoot -- --url <site> --label ref-<name> --out design/refs`, and web search. Write **steal/avoid decisions**, not a screenshot dump, in `design/refs/notes.md`. Also list every screen and every state (empty, loading, error, success) before designing.
3. **Directions (no code in `src/`).** Run Impeccable's direction round (`impeccable concept-seed`, see `reference/new-work-world.md`). Produce **3 structurally different directions**: different layout, hierarchy and type, not colour swaps. Render each as a static HTML comp in `design/directions/<name>/index.html` and screenshot it at 1440 and 390. Score each against a predicate checklist derived from PRODUCT.md, not a taste vote, and recommend one.
   - *Cloud sessions:* the owner cannot open `localhost`. Show directions by publishing one private Artifact page with the screenshots and the recommendation, plus one short question. If there is no answer, go with the recommendation and say so.
4. **Lock.** Write the winner into `DESIGN.md`: tokens with roles, typography, spacing, motion, the 1–2 differentiators, and the project ban list. Set `status: locked`. Save the chosen comp screenshot as `design/approved.png`. Record the Impeccable direction contract in the surface brief.
5. **Build one section at a time.** After each section, run `design:shoot` and compare it with `design/approved.png`. Fix the section before moving on. Never build the whole site in one shot.
6. **Gate (deterministic first).** Run `npm run design:check`. Fix every failure, then run it again. Then do a **fresh-context critique**: spawn `impeccable-finish-reviewer` with the screenshots and the direction contract, and never let it inherit the build thread. Fix all P0/P1 findings.
7. **Deliver.** Give the owner the URL or branch, 1440px and 390px screenshots, the chosen direction and why, what the gate fixed, and the 2–3 easiest places for them to steer next.
8. **Learn.** Log every deviation you corrected in `MISTAKES.md`. When a mistake repeats, turn it into a DESIGN.md rule, a `gate.config.mjs` threshold, or a hook.

### Tokens are law
After DESIGN.md is locked, use only its values. The only way to add a value is
to amend DESIGN.md with a stated reason. When a skill's suggestion conflicts
with DESIGN.md, DESIGN.md wins. Use semantic role tokens (Tailwind v4
`@theme`) in components, never raw hex values.

### Components
Use existing project components first, then a maintained registry for this
stack (shadcn/ui for primitives; a showpiece source only sparingly). Never
hand-write a lookalike of a registry component.

### Ban list (default slop)
See `design/ANTI_SLOP_CHECKLIST.md` for the full list. The short version:
Inter, Roboto or Space Grotesk as display, purple or blue gradients, gradient
headline text, a centred hero over identical cards, bento grids as page
structure, glassmorphism everywhere, glow orbs, a single 0.1-opacity shadow
on everything, an all-caps eyebrow over every heading, `01 / 02 / 03` on things
that are not a sequence, an arrow on every button, emoji used as icons, fake
browser chrome, fade-in-on-scroll on everything, and vague copy (elevate,
unlock, seamless, passionate). Also: no invented stats or testimonials.

### The floor (never ship)
Text contrast below 4.5:1, missing focus states, no reduced-motion support,
horizontal overflow at 390px, tap targets under 24px (aim for 44px),
placeholder content, console errors, or more than 8 font sizes on a page.
`npm run design:gate` enforces all of these.

---

## 3. Working style
- **Autonomy:** decide what the code or a sensible default can decide. Ask the owner only about taste or product truth that cannot be inferred, and then one short question at a time.
- **Verify by looking.** Never report UI work as done without opening the screenshots yourself.
- **Git:** never commit to `main`. All work happens on a feature branch with small, clearly described commits, and reaches `main` only through a pull request the owner reviews and merges. Open the PR when a milestone is reviewable (directions locked and first section built, or the full redesign). Include 1440px and 390px screenshots and the gate result in the PR body.
- **Keep files current:** update `README.md` when structure or commands change, and update `PRODUCT.md` when the owner states a new product fact.

# MISTAKES.md

Every deviation that was caught and corrected goes here, newest first. When a
mistake **repeats**, promote it to a rule: a ban in `DESIGN.md`, a threshold
in `scripts/design/gate.config.mjs`, or a hook. Then mark the entry
`→ promoted`.

Format: `YYYY-MM-DD · area · what went wrong → the fix → (promoted to …)`

---

- 2026-12-01 · tooling · Full-page captures showed blank sections because entrance reveals had not fired. Scrolling too fast skipped IntersectionObserver callbacks → `settle()` in `scripts/design/lib.mjs` now scrolls in half-viewport steps and waits. Always open the full-page capture before trusting it.

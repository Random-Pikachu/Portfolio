# design/

Working folder for the design-first workflow (`AGENTS.md` §2).

| Path | What | Committed |
|------|------|-----------|
| `ANTI_SLOP_CHECKLIST.md` | The gate to pass before showing work | yes |
| `audit-before.md` | Audit of the design on `main` before the redesign | yes |
| `refs/notes.md` | Steal/avoid decisions from 8–12 references, plus a screens-and-states inventory | yes |
| `refs/*.png` | Reference captures | yes (keep them small) |
| `directions/<name>/` | The 3 direction comps (static HTML + screenshots) | yes |
| `approved.png` | The locked direction that the build is compared against | yes |
| `shots/` | Throwaway screenshots and `gate-report.json` | no (gitignored) |

Tooling: `scripts/design/shoot.mjs` (screenshots), `scripts/design/gate.mjs`
with `gate.config.mjs` (deterministic gate), and Impeccable in
`.claude/skills/impeccable` (lead skill, slop detector, reviewer agents).

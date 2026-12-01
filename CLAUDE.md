@AGENTS.md

@DESIGN.md

@PRODUCT.md

@MISTAKES.md

Claude Code specifics:
- The lead design skill is `/impeccable` (project skill in `.claude/skills/impeccable`). Its detector hooks run after every Edit/Write and on Stop (`.claude/settings.json`). Treat their findings as blocking.
- For a fresh-context critique, spawn the `impeccable-finish-reviewer` agent with no inherited history.
- In a cloud session, present direction choices and finished work as a private Artifact page, because the owner cannot reach `localhost`.

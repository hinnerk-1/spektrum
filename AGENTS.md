# Zusammenarbeit an diesem Modell

Lies `AUFTRAG.md`, `DESIGNREGELN.md` und bei Fachinhalten `RECHERCHE.md`. Die Workspace-Regeln aus `~/Projekte/AGENTS.md` und `~/Projekte/CLAUDE.md` gelten zusätzlich.

- `main` ist der gemeinsame Stand und die Quelle für GitHub Pages. Entwicklungsarbeit erfolgt in getrennten Worktrees unter `~/Projekte/_worktrees/<projekt>/` mit einem Branch je Auftrag.
- Claude nutzt `claude` und Branches unter `claude/`, Codex `codex` und Branches unter `codex/`, Neon `neon` und Branches unter `neon/`. Vor Beginn Status und Worktree-Liste prüfen. Zuständigkeit für überlappende Dateien vorher abstimmen.
- Beginne neue Aufträge auf dem aktuellen `origin/main`. Bestehende Änderungen anderer Worktrees bleiben erhalten. Übergaben nennen Branch, Commit, veränderte Dateien, Prüfungen und offene Punkte. Integration und Veröffentlichung erfolgen nach Auftrag über GitHub.
- Designentscheidungen anhand derselben `DESIGNREGELN.md` treffen. Falls mehrere Modelle von einer Änderung betroffen sind, die Regel gemeinsam abstimmen.

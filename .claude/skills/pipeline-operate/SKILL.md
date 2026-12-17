---
name: pipeline-operate
description: Fáze 6/6 AutoDev Pipeline (Provoz — runbook, rollback, shrnutí). Poslední fáze, navazuje na otevřenou Pull Request z fáze Nasazení. Vstup je slug nebo číslo issue.
---

# Pipeline — fáze Provoz

1. Najdi `pipeline/<slug>/`, ověř že existuje `05-deployment.md`.
2. **Řiď se přesně `docs/phases/06-operations.md`** — rollback plán, co sledovat, souhrn
   všech předpokladů/limitů ze všech předchozích fází.
3. Zapiš `pipeline/<slug>/06-operations.md`.
4. Nastav `STATUS.md` → `fáze: done`, `stav: done`.
5. Vyplň `templates/issue-comment-summary.md` skutečnými hodnotami a přidej ho jako
   komentář na GitHub issue (`gh issue comment <n> --body-file <soubor>`), pokud úkol
   vznikl z issue.

Tímto automatický běh pipeline končí. Merge PR a produkční nasazení provádí člověk.

---
name: pipeline-deploy
description: Fáze 5/6 AutoDev Pipeline (Nasazení). Navazuje na Testování s verdiktem PASS/PASS s výhradami. Vstup je slug nebo číslo issue, pro které existuje pipeline/<slug>/04-test-report.md.
---

# Pipeline — fáze Nasazení

1. Najdi `pipeline/<slug>/`, ověř že `04-test-report.md` existuje a jeho verdikt není
   FAIL, a že `STATUS.md` není `blocked`.
2. **Řiď se přesně `docs/phases/05-deployment.md`.**
3. Pushni větev `auto-dev/issue-<n>` a otevři Pull Request (`gh pr create`) do výchozí
   větve. Do popisu PR vlož shrnutí ze všech fází + odkazy na `pipeline/<slug>/*.md`.
4. Pokud repo má napojený preview/staging deploy na PR, to smí proběhnout automaticky.
   **Produkční nasazení / merge do hlavní větve nikdy neprováděj.**
5. Zapiš `pipeline/<slug>/05-deployment.md` včetně odkazu na PR a checklistu pro člověka.
6. `STATUS.md` → `fáze: operations`, `stav: running`. Skonči (toto není gate/blocked — je
   to očekávaný bod, kde automatická část předává člověku).

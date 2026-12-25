---
name: pipeline-test
description: Fáze 4/6 AutoDev Pipeline (AI Tester). Navazuje na dokončenou Implementaci. Vstup je slug nebo číslo issue, pro které existuje pipeline/<slug>/03-implementation.md.
---

# Pipeline — fáze Testování

1. Najdi `pipeline/<slug>/`, ověř `03-implementation.md` existuje a `STATUS.md` není
   `blocked`. Pracuj na větvi `auto-dev/issue-<n>` (případně `auto-dev/<slug>`).
2. **Řiď se přesně `docs/phases/04-testing.md`** — chovej se jako nezávislý tester, ne
   jako autor kódu. Spusť celou test suite (regrese), ne jen nové testy. Ověř acceptance
   kritéria z `01-plan.md` nezávisle.
3. Drobné nálezy oprav rovnou a commitni. Zásadní nálezy nech jako otevřené a směřuj na
   bránu.
4. Zapiš `pipeline/<slug>/04-test-report.md` včetně verdiktu (PASS / PASS s výhradami /
   FAIL).
5. Při FAIL: `STATUS.md` → `stav: blocked`, `fáze: testing`. **Needělej Pull Request.**
   Skonči.
6. Jinak (PASS nebo PASS s výhradami): `STATUS.md` → `fáze: deployment`, `stav: running`.
   Skonči.

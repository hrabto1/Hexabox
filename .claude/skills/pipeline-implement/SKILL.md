---
name: pipeline-implement
description: Fáze 3/6 AutoDev Pipeline (Implementace — kód, unit testy, code review). Navazuje na dokončenou fázi Architektura. Vstup je slug nebo číslo issue, pro které existuje pipeline/<slug>/02-architecture.md.
---

# Pipeline — fáze Implementace

1. Najdi `pipeline/<slug>/`, ověř `02-architecture.md` existuje a `STATUS.md` není
   `blocked`.
2. Vytvoř/přepni se na větev `auto-dev/issue-<n>` (nebo `auto-dev/<slug>`, pokud úkol
   nevznikl z issue). **Nikdy nepracuj přímo na `main`/`master`.**
3. **Řiď se přesně `docs/phases/03-implementation.md`** — implementuj, napiš a spusť unit
   testy, proveď vlastní code review (použij `/code-review`, pokud je v repu dostupný),
   opravy aplikuj rovnou.
4. Commitni změny na pracovní větev s výstižnou commit message.
5. Zapiš `pipeline/<slug>/03-implementation.md` v předepsaném formátu.
6. Při bráně (gate): `STATUS.md` → `stav: blocked`, `fáze: implementation`, popiš přesně
   proč a odkaz na rozpracovanou větev. Skonči.
7. Jinak: `STATUS.md` → `fáze: testing`, `stav: running`. Skonči.

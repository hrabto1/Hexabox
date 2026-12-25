---
name: pipeline-architect
description: Fáze 2/6 AutoDev Pipeline (AI Architekt — API, UI/UX, bezpečnost). Navazuje na dokončenou fázi Plánování. Vstup je slug nebo číslo issue, pro které už existuje pipeline/<slug>/01-plan.md.
---

# Pipeline — fáze Architektura

1. Najdi `pipeline/<slug>/` (slug odvoď z argumentu — číslo issue → `issue-<n>`, jinak
   použitý slug). Ověř, že existuje `01-plan.md` a že `STATUS.md` není `blocked`. Pokud
   `01-plan.md` chybí, nejdřív spusť logiku `/pipeline-plan` pro stejný vstup.
2. **Řiď se přesně `docs/phases/02-architecture.md`.** Vstupy: `00-request.md`,
   `01-plan.md`, aktuální stav repozitáře, jeho konvence **a skutečný způsob nasazení do
   produkce** (bod 0 v tom dokumentu — existující kód v repu nestačí, musí tam mít kde
   běžet). Smíš vyhledávat na internetu aktuální best practices, konkrétní knihovny i
   grafiku/ikony (UI/UX, bezpečnost) — cituj zdroj v poznámce výstupu.
3. Zapiš `pipeline/<slug>/02-architecture.md` v předepsaném formátu.
4. Při bráně (gate): `STATUS.md` → `stav: blocked`, `fáze: architecture`, popiš přesně
   co chybí, a skonči.
5. Jinak: `STATUS.md` → `fáze: implementation`, `stav: running`, skonči.

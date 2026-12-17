---
name: pipeline-plan
description: Fáze 1/6 AutoDev Pipeline (Plánování). Spusť samostatně, když chceš jen analýzu požadavku bez zbytku pipeline, nebo ji volá orchestrátor /pipeline-run. Vstup je číslo/URL GitHub issue, nebo volný text požadavku.
---

# Pipeline — fáze Plánování

1. **Zjisti slug a připrav zadání:**
   - Pokud je argument číslo nebo URL GitHub issue, spusť `gh issue view <n> --json title,body,comments,url,author`
     a vytvoř/aktualizuj `pipeline/issue-<n>/00-request.md` podle `templates/00-request.md`.
   - Jinak (volný text) zvol krátký kebab-case slug z prvních pár slov požadavku a vytvoř
     `pipeline/<slug>/00-request.md` s textem požadavku.
   - Pokud `pipeline/<slug>/STATUS.md` neexistuje, založ ho podle `templates/STATUS.md`
     (fáze=planning, stav=running).
2. **Otevři a řiď se přesně instrukcemi v `docs/phases/01-planning.md`** (relativně vůči
   kořeni repozitáře). Použij `00-request.md` jako vstup.
3. Zapiš výstup do `pipeline/<slug>/01-plan.md` v přesném formátu, který ten dokument
   předepisuje.
4. Pokud nastala brána (gate) popsaná v `01-planning.md`, nastav v `STATUS.md`
   `stav: blocked`, `fáze: planning`, vyplň sekci "Pokud blocked" a **skonči zde** — nevolej
   další fázi.
5. Jinak nastav `STATUS.md` `fáze: architecture`, `stav: running` a skonči (orchestrátor
   `/pipeline-run` případně naváže na `/pipeline-architect`; při samostatném spuštění tím
   fáze končí).

Nepiš žádný produkční kód v této fázi — to je mimo rozsah fáze 1.

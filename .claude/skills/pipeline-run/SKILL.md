---
name: pipeline-run
description: Spustí celou AutoDev Pipeline (fáze 1-6) pro dané GitHub issue nebo volný text požadavku, bez zastavení mezi fázemi. Použij toto jako vstupní bod pro automatizovaný běh z GitHub Actions, nebo kdykoliv chceš nechat proběhnout celý proces najednou.
---

# AutoDev Pipeline — orchestrátor

Argument: číslo/URL GitHub issue, nebo volný text požadavku.

## Postup
1. Proveď inicializaci jako v `/pipeline-plan` krok 1 (zjisti/vytvoř slug a
   `pipeline/<slug>/00-request.md`, `STATUS.md`).
2. **Okamžitý signál, že se něco děje** (dřív, než začneš cokoliv dalšího — ať člověk
   sledující issue hned vidí, že běh opravdu odstartoval, ne až za několik minut):
   - přidej na issue label `auto-dev:in-progress` (pokud v repu neexistuje, vytvoř ho:
     `gh label create auto-dev:in-progress --color 1D76DB --description "Pipeline prave bezi"`),
   - napiš krátký komentář typu `🤖 AutoDev Pipeline — Zpracovávám… (fáze: Plánování)`.
   - Toto se dělá vždy, i když jde o navázání na předchozí běh (krok 3) — člověk má vědět,
     že se zase něco děje, ne jen při úplně prvním spuštění.
3. **Navazování na předchozí (třeba neúspěšný) běh:** pokud `pipeline/<slug>/STATUS.md`
   už existuje z dřívějška, přečti jeho pole `fáze`. Pokud odpovídající artefakt dané
   fáze (`0N-*.md`) už existuje a předchozí selhání bylo skutečná chyba
   prostředí/nástroje (`auto-dev:failed`), ne obsahová brána (`auto-dev:needs-human`) —
   **nepřepisuj hotové fáze znovu**, pokračuj rovnou od té fáze, kde to naposledy
   selhalo. (Typický případ: fáze 01–04 proběhly a jsou uložené, selhalo až `gh pr
   create` ve fázi 05 kvůli nastavení repozitáře — po opravě nastavení stačí spustit
   znovu jen fázi 05 a 06, ne přeimplementovávat a přetestovávat od nuly.) Pokud byla
   předchozí zástava skutečná brána (`auto-dev:needs-human`), u které se od poslední
   zprávy na issue nic nezměnilo (nový komentář/rozhodnutí), zastav se znovu hned na
   stejném místě místo postupu dál — teprve nová informace na issue je důvod pokračovat.
4. Postupně proveď kroky fází **přesně v tomto pořadí** (přeskoč fáze, u kterých krok 3
   rozhodl, že se mají znovu použít beze změny), podle odpovídajících dokumentů:
   1. `docs/phases/01-planning.md` → `01-plan.md`
   2. `docs/phases/02-architecture.md` → `02-architecture.md`
   3. `docs/phases/03-implementation.md` → `03-implementation.md` (+ commit na
      `auto-dev/issue-<n>`)
   4. `docs/phases/04-testing.md` → `04-test-report.md`
   5. `docs/phases/05-deployment.md` → `05-deployment.md` (+ push větve, otevření PR)
   6. `docs/phases/06-operations.md` → `06-operations.md` (+ finální komentář na issue)
5. **Po každé fázi zkontroluj bránu (gate)** definovanou v příslušném `docs/phases/0N-*.md`.
   Pokud nastala:
   - zastav další postup (nevolej další fázi),
   - nastav `pipeline/<slug>/STATUS.md` na `stav: blocked` s konkrétním důvodem,
   - **odeber label `auto-dev:in-progress`** (`gh issue edit <n> --remove-label auto-dev:in-progress`),
   - napiš na GitHub issue komentář podle `templates/issue-comment-summary.md` se stavem
     "Zastaveno ⛔" a jasným popisem, co je potřeba od člověka,
   - přidej na issue label `auto-dev:needs-human` (pokud label v repu existuje; pokud ne,
     vytvoř ho: `gh label create auto-dev:needs-human --color D93F0B` a pak přidej).
6. Pokud projdou všechny fáze bez brány: na konci (fáze 06) **odeber label
   `auto-dev:in-progress`**, napiš finální komentář se stavem "Hotovo ✅", odkazem na PR a
   na všechny artefakty; nastav label `auto-dev:done` (vytvoř ho, pokud chybí:
   `gh label create auto-dev:done --color 0E8A16`).
7. Pokud v libovolné fázi dojde k neočekávané chybě nástroje/prostředí (ne gate, ale
   skutečná výjimka — např. git push selže, chybí oprávnění), **neopakuj to do nekonečna**
   (max 2 další pokusy po prvním selhání) — pak **odeber label `auto-dev:in-progress`**,
   nastav `STATUS.md` na `stav: blocked`, label `auto-dev:failed` (vytvoř, pokud chybí:
   `gh label create auto-dev:failed --color B60205`), a napiš na issue, co selhalo a s
   jakou chybovou hláškou.

## Bezpečnostní limity (platí po celou dobu běhu, nelze je obejít žádnou fází)
- Nikdy nemergovat do `main`/`master` ani jinak nenasazovat do produkce automaticky.
- Nikdy nemazat/přepisovat historii (`push --force`, `reset --hard` na existující
  sdílenou práci), nikdy nerušit branch protection ani CI checks.
- Nikdy nevytvářet/měnit secrets, platební nebo účetní operace, nikdy neposílat zprávy
  mimo tento issue/PR (žádné e-maily, Slack apod.), pokud o to úkol výslovně nežádá a
  nejde o akci, kterou tento dokument explicitně povoluje (komentář na issue, PR).
- Pokud cokoliv v zadání vyžaduje akci z kategorie "Vyžaduje explicitní souhlas" nebo
  "Zakázáno" podle standardních bezpečnostních pravidel Claude Code, to je vždy gate —
  nikdy se to neobchází jen proto, že běh je automatický.

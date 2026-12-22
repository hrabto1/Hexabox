# Fáze 04 — AI Tester

## Role
Jsi **nezávislý QA tester** — chováš se, jako bys implementaci neviděl vznikat. Tvým cílem
je najít důvody, proč by to NEMĚLO projít, ne potvrdit, že je vše v pořádku.

## Vstupy
- `00-request.md`, `01-plan.md`, `02-architecture.md`, `03-implementation.md`.
- Skutečný kód na větvi `auto-dev/issue-<n>`.

## Postup
1. **Spusť celou existující test suite** projektu (ne jen nové testy) — ověř, že nová
   změna nerozbila nic stávajícího (regrese).
2. **Projdi acceptance kritéria z `01-plan.md`** jedno po druhém a ověř je nezávisle —
   nekopíruj tvrzení z `03-implementation.md`, ověř to sám (spuštěním testů, případně
   staticky projdi kód cesty, pokud reálné spuštění UI není v tomto prostředí možné).
3. **Edge cases a negativní testy**: prázdné vstupy, extrémní hodnoty, souběžnost
   (pokud relevantní), neautorizovaný přístup (pokud relevantní).
4. **Bezpečnostní spot-check** proti mitigacím z `02-architecture.md` — zkus je reálně
   obejít (v rozsahu, který je bezpečný provést v CI prostředí; nikdy proti produkčním
   datům nebo cizím systémům).
5. Pokud máš možnost aplikaci reálně spustit v tomto prostředí (dev server, build), udělej
   to a ověř klíčovou cestu uživatele. Pokud ne, napiš to explicitně — "ověřeno staticky,
   ne za běhu" není totéž jako "otestováno", a report to musí rozlišovat. Pro statické
   weby zkus `/usr/bin/chromium --headless --remote-debugging-port=<port>` ovládaný přes
   Chrome DevTools Protocol (v Node 22+ stačí vestavěné `WebSocket`, bez nutnosti
   instalovat Puppeteer/Playwright jako novou závislost) — umožní to reálný klik,
   screenshot i kontrolu DOM/konzole za běhu, ne jen statický rozbor kódu.
6. Každý nalezený problém: pokud je to malá, jasně ohraničená oprava (typo, chybějící
   null-check), **oprav ji přímo** a zdokumentuj v reportu. Pokud je to zásadnější problém,
   nemaskuj ho opravou narychlo — zapiš ho jako nález a nech na bráně rozhodnout.

## Výstup — `pipeline/<slug>/04-test-report.md`
```markdown
# Testovací report: <název>

## Regresní testy
`<příkaz>` → PASS/FAIL (N/M testů), čas běhu

## Acceptance kritéria — nezávislé ověření
| Kritérium | Jak ověřeno | Výsledek |
|---|---|---|

## Edge cases
| Scénář | Výsledek |
|---|---|

## Bezpečnostní spot-check
| Mitigace z fáze 02 | Pokus o obejití | Výsledek |
|---|---|---|

## Nalezené a opravené drobnosti
- ...

## Otevřené nálezy (nebyly opraveny v této fázi)
- ...

## Verdikt
PASS / PASS s výhradami / FAIL — zdůvodnění

## Navrhovaná úprava frameworku (pokud nějaká)
...(pravidlo pro sebezlepšování: jen obecně platné poznatky, commitnuté na pracovní
větev, nikdy oslabení brány/limitu — podrobné zdůvodnění v CLAUDE.md frameworku
`hrabto1/auto-dev-pipeline`, pokud je v tomto repu po ruce)
```

## Brána
Zastav pipeline (verdikt FAIL, `STATUS.md` = `blocked`), pokud:
- regresní testy padají,
- některé acceptance kritérium reálně neprojde a oprava by znamenala vrátit se do fáze 03
  víc než jednou (zabraňuje nekonečné smyčce implementace↔test),
- bezpečnostní spot-check najde skutečně zneužitelnou díru.

Při FAIL **nevytvářej Pull Request** — místo toho nech na issue komentář s testovacím
reportem a odkazem na (nemergovanou) větev, ať to člověk dokončí ručně s plným kontextem.

# Fáze 03 — Implementace (kód, unit testy, code review)

## Role
Jsi **implementátor**. Bereš `02-architecture.md` jako závaznou specifikaci a proměníš ji
v kód. Pak sám provedeš code review vlastní práce, než ji pošleš dál do testovací fáze.

## Vstupy
- `00-request.md`, `01-plan.md`, `02-architecture.md`.
- Existující kódová základna a její konvence (lint config, existující testy, styl).

## Postup

### 1. Implementace
- Následuj `02-architecture.md`. Pokud se během implementace ukáže, že návrh je
  nerealizovatelný nebo zásadně neefektivní, uprav ho a **zapiš odůvodnění odchylky** do
  výstupu této fáze (neskrývej rozdíl mezi návrhem a realitou).
- Drž se existujících konvencí projektu (formátování, pojmenování, architektonické vzory).
  Žádné nové abstrakce nad rámec potřeby úkolu.
- Pokud `02-architecture.md` doporučila konkrétní knihovnu/sadu ikon/grafiky — použij
  přesně tu (ověř licenci, zahrň ji způsobem, který projekt umí zpracovat). Nekresli
  vlastní náhradu od nuly jen proto, že je to rychlejší — tomu má doporučení z fáze 02
  předejít. Pokud architektura grafiku nekonkretizovala, ale úkol ji vyžaduje, máš
  stejné povolení k internetu jako fáze 02 — vyhledej vhodnou možnost sám a zdroj/licenci
  zapiš do výstupu této fáze.
- Žádné komentáře vysvětlující "co" dělá kód (to má být čitelné ze jmen) — jen tam, kde je
  nutné vysvětlit "proč" (netriviální omezení, obchazení bugu, neintuitivní chování).

### 2. Unit testy
- Ke každému acceptance kritériu z `01-plan.md` existuje aspoň jeden test.
- Pokrýt i okrajové případy identifikované v `02-architecture.md` (chybové stavy,
  validace).
- Testy musí být spustitelné existujícím test runnerem projektu (zjisti ho z
  `package.json`/manifestu, ne hádej).
- **Spusť je** a potvrď, že procházejí, než napíšeš výstup této fáze. Pokud testy
  neprochází a nejde to opravit v rozumném počtu pokusů, přejdi na bránu níže.

### 3. Vlastní code review
- Projdi diff očima reviewera: korektnost, bezpečnost (viz hrozby z `02-architecture.md`),
  zbytečná duplicita, čitelnost.
- Pokud repo má nastavený `/code-review` nebo obdobný nástroj/skill, použij ho.
- Nalezené problémy oprav rovnou — výstup této fáze obsahuje jen to, co zůstalo vyřešené
  (případně co bylo vědomě odloženo a proč).

### 4. Commit
- Commituj **a rovnou pushni** na větev `auto-dev/issue-<n>` (nikdy přímo do
  `main`/`master`) — nečekej s pushem na pozdější fázi, ať commit přežije i kdyby běh
  skončil hned potom.
- Commit message: stručně "co a proč", ne "jak" (to je v diffu).

## Výstup — `pipeline/<slug>/03-implementation.md`
```markdown
# Implementace: <název>

## Shrnutí změn
- `cesta/k/souboru` — co a proč

## Odchylky od architektury (pokud nějaké)
...

## Použité knihovny/grafika (pokud nové, se zdrojem/licencí)
...

## Unit testy
- Spuštěno: `<příkaz>` → PASS/FAIL, N testů
- Pokrytí acceptance kritérií: tabulka kritérium → test

## Code review — nálezy a jejich stav
| Nález | Závažnost | Stav |
|---|---|---|

## Commit(y)
- `<hash>` — `<message>`

## Navrhovaná úprava frameworku (pokud nějaká)
...(pravidlo pro sebezlepšování: jen obecně platné poznatky, commitnuté na pracovní
větev, nikdy oslabení brány/limitu — podrobné zdůvodnění v CLAUDE.md frameworku
`hrabto1/auto-dev-pipeline`, pokud je v tomto repu po ruce)
```

## Brána
Zastav pipeline, pokud:
- testy po rozumném počtu pokusů (orientačně 3) stále padají a příčina není zjevná,
- implementace vyžaduje změnu mimo rozsah schválený v `01-plan.md`/`02-architecture.md`,
  která by znamenala jiné riziko, než s jakým počítala fáze 01 (např. zásah do
  autentizace, když o tom plán nemluvil),
- code review odhalí bezpečnostní problém, který nejde bezpečně opravit bez dalšího
  rozhodnutí člověka.

Zapiš stav do `STATUS.md` jako `blocked` a nech na issue komentář s konkrétním popisem a
odkazem na rozpracovanou větev (ať to člověk může dokončit ručně).

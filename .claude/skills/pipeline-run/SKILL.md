---
name: pipeline-run
description: Spustí celou AutoDev Pipeline (fáze 1-6) pro dané GitHub issue nebo volný text požadavku, bez zastavení mezi fázemi. Použij toto jako vstupní bod pro automatizovaný běh z GitHub Actions, nebo kdykoliv chceš nechat proběhnout celý proces najednou.
---

# AutoDev Pipeline — orchestrátor

Argument: číslo/URL GitHub issue, nebo volný text požadavku.

## Proč samostatná agent-instance na fázi
Každou fázi (01–06) provádí **čerstvý, izolovaný sub-agent** (nástroj Task), ne tento
orchestrátor sám pokračující ve svém vlastním kontextu. Sub-agent nezná nic o tom, jak
vznikly předchozí fáze — jediný "plán", který dostane, jsou existující artefakty
`pipeline/<slug>/*.md` a dokument `docs/phases/0N-*.md` popisující jeho roli. To dělá
některé role (např. "nezávislý tester" ve fázi 04) skutečně nezávislé, ne jen
předstírané v rámci jedné dlouhé konverzace, a brání kontextu jedné fáze "prosakovat" do
rozhodování další. Orchestrátor sám dělá jen to, co mezi fázemi musí zůstat jednotné a
na čem závisí možnost bezpečně navázat po pádu: git commit/push, kontrolu brány, úpravu
stavového komentáře a labelů.

## Postup
1. Proveď inicializaci jako v `/pipeline-plan` krok 1 (zjisti/vytvoř slug a
   `pipeline/<slug>/00-request.md`, `STATUS.md`). Pokud větev `auto-dev/issue-<n>`
   ještě neexistuje (lokálně ani na remote), vytvoř ji teď z aktuální výchozí větve a
   přepni se na ni — **nikdy nepracuj přímo na `main`/`master`**, a to i pro čistě
   textové fáze 01/02, které zatím žádný kód neobsahují.
2. **Živý stavový komentář** — jeden komentář na issue, který se po celou dobu běhu jen
   edituje (nikdy se nevytváří druhý), aby člověk sledující issue měl na jednom místě
   vždy aktuální přehled, co běží a v jakém je to stavu, místo aby musel scrollovat
   historii komentářů nebo čekat na konec:
   - **Nový běh** (`STATUS.md` pole `Status komentář` je "zatím žádný" nebo soubor
     neexistuje): vytvoř komentář podle `templates/status-comment.md` s fází 01 = 🔄 běží
     a zbytkem ⬜ čeká:
     `gh api repos/{owner}/{repo}/issues/<n>/comments -F body=@soubor.md --jq .id`
     (pozor: `-F`, ne `-f` — jen `-F`/`--field` umí hodnotu `@soubor` přečíst ze souboru,
     `-f` by poslalo doslovný řetězec "@soubor.md" jako tělo komentáře). Výsledné ID ulož
     do `STATUS.md` pole `Status komentář`.
   - **Navázání na předchozí běh** (pole už obsahuje ID): nevytvářej nový komentář, jen
     uprav ten existující tak, aby fáze, od které se pokračuje (viz krok 3), byla 🔄 běží:
     `gh api repos/{owner}/{repo}/issues/comments/<id> -X PATCH -F body=@soubor.md`
   - V obou případech přidej na issue label `auto-dev:in-progress` (pokud v repu
     neexistuje, vytvoř ho: `gh label create auto-dev:in-progress --color 1D76DB
     --description "Pipeline prave bezi"`).
   - Toto se dělá vždy, i při navázání na předchozí běh — člověk má vědět, že se zase
     něco děje, ne jen při úplně prvním spuštění.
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
4. Pro **každou fázi** od bodu, kde se pokračuje (krok 3), **v tomto pořadí** (přeskoč
   fáze, u kterých krok 3 rozhodl, že se mají znovu použít beze změny):
   1. `docs/phases/01-planning.md` → `01-plan.md`
   2. `docs/phases/02-architecture.md` → `02-architecture.md`
   3. `docs/phases/03-implementation.md` → `03-implementation.md` (+ samotný kód a testy)
   4. `docs/phases/04-testing.md` → `04-test-report.md`
   5. `docs/phases/05-deployment.md` → `05-deployment.md` (+ otevření PR — větev je už
      pushnutá průběžně, žádný speciální push navíc tu není potřeba)
   6. `docs/phases/06-operations.md` → `06-operations.md`

   **Nespouštěj fázi sám — deleguj ji na nového sub-agenta** (nástroj Task,
   `subagent_type` obecný/general-purpose; nevytvářej ani nepoužívej žádný vlastní
   soubor v `.claude/agents/` pro tohle — zdroj pravdy o roli zůstává jen
   `docs/phases/0N-*.md`, viz rationale výše). Pro fázi N:
   a. **Slož prompt pro sub-agenta**, který obsahuje:
      - instrukci přečíst si a do písmene se řídit `docs/phases/0N-*.md` (role, postup,
        přesný formát výstupu, brána),
      - seznam vstupních artefaktů, které má k dispozici (existující "plán" předaný
        předchozími fázemi) — cesty k `pipeline/<slug>/00-request.md` až
        `0(N-1)-*.md`, podle toho, co daná fáze podle svého dokumentu vyžaduje,
      - větev, na které se pracuje (`auto-dev/issue-<n>`, už vytvořená a přepnutá),
      - že má zapsat svůj výstup přesně do `pipeline/<slug>/0N-*.md` v předepsaném
        formátu a aktualizovat pole `fáze`/`stav` v `pipeline/<slug>/STATUS.md`,
      - že **git commit/push, úpravu stavového komentáře a GitHub labelů dělá až
        orchestrátor po jeho skončení** — sub-agent sám commitovat/pushovat nemá,
      - že pokud při práci skutečně narazí na obecně platnou (ne jen pro tento repo
        specifickou) mezeru/chybu ve **svém vlastním** `docs/phases/0N-*.md`, smí ho
        rovnou opravit — commitne se spolu se zbytkem fáze v bodě d níže, nikdy přímo
        do `main`/`master`, a nikdy tím nezměkčí/neodstraní bránu ani bezpečnostní
        limit (pravidla jsou kompletní už tady; podrobné zdůvodnění navíc v CLAUDE.md
        frameworku `hrabto1/auto-dev-pipeline`, sekce "Sebezlepšování fází", pokud je
        v tomto repu po ruce — v jiných instalacích nemusí existovat),
      - stručné shrnutí, co má sub-agent orchestrátorovi na konci vrátit (zapsal
        výstup?, nastala brána — ano/ne, jaká?, upravoval svůj `docs/phases/0N-*.md`?).
   b. Spusť sub-agenta a počkej na jeho dokončení.
   c. **Nedůvěřuj jen slovnímu shrnutí sub-agenta** — po jeho skončení si sám přečti
      `pipeline/<slug>/STATUS.md` (a případně `0N-*.md`), abys zjistil skutečný stav
      (stejná zásada jako jinde v této pipeline: ověřuj skutečný obsah, ne jen že něco
      proběhlo bez chyby).
   d. **Hned teď, ne až na konci všech fází:** commitni nový/upravený artefakt (+
      `STATUS.md`, + u fáze 03 i kód a testy) na `auto-dev/issue-<n>` a **rovnou ho i
      pushni** (`git push` / nastavení upstreamu při prvním pushi větve) — nečekej s
      pushem na fázi 05. Důvod beze změny oproti dřívějšku: pracovní adresář zmizí,
      jakmile běh skončí jakkoliv, a "navazování na předchozí běh" z kroku 3 pak nemá z
      čeho navázat.
   e. Uprav stavový komentář z kroku 2: tuto fázi na ✅ hotovo, další na 🔄 běží (pokud
      nějaká následuje), s jednou větou do "Právě se zpracovává".
   f. Pokud krok 4c zjistil bránu, postupuj podle kroku 5 a **nespouštěj sub-agenta pro
      další fázi**. Jinak pokračuj sub-agentem pro další fázi v pořadí.
5. **Když krok 4c zjistí bránu** definovanou v příslušném `docs/phases/0N-*.md`:
   - zastav další postup (nevolej další fázi),
   - nastav `pipeline/<slug>/STATUS.md` na `stav: blocked` s konkrétním důvodem,
   - **odeber label `auto-dev:in-progress`** (`gh issue edit <n> --remove-label auto-dev:in-progress`),
   - **uprav (needituj nový!) stavový komentář** z kroku 2: aktuální fázi na
     ⛔ zastaveno, doplň "Co pipeline potřebuje od člověka" jasným popisem,
   - přidej na issue label `auto-dev:needs-human` (pokud label v repu existuje; pokud ne,
     vytvoř ho: `gh label create auto-dev:needs-human --color D93F0B` a pak přidej).
6. Pokud projdou všechny fáze bez brány: na konci (fáze 06) **odeber label
   `auto-dev:in-progress`**, **nahraď obsah stejného stavového komentáře** (stejné ID,
   jen `-X PATCH -F body=@soubor.md`) plnou šablonou `templates/issue-comment-summary.md`
   se stavem "Hotovo ✅", odkazem na PR a na všechny artefakty (tím se živý stavový
   komentář stane finální zprávou — žádný nový komentář se nevytváří); nastav label
   `auto-dev:done` (vytvoř ho, pokud chybí: `gh label create auto-dev:done --color
   0E8A16`). **Nakonec issue zavři** (`gh issue close <n>`) — vývoj je u konce (čeká se
   už jen na recenzi/merge PR člověkem), takže issue nemá zůstat viset jako otevřené.
   Pokud se po zavření objeví na issue nový komentář od člověka (např. žádost o úpravu
   po review PR), to už mimo scope automatického běhu — issue zůstává zavřené, dokud ho
   člověk sám znovu neotevře.
7. Pokud v libovolné fázi dojde k neočekávané chybě nástroje/prostředí (ne gate, ale
   skutečná výjimka — např. git push selže, chybí oprávnění, nebo sub-agent z kroku 4
   spadne/selže bez použitelného výstupu), **neopakuj to do nekonečna** (max 2 další
   pokusy po prvním selhání, ať jde o nové spuštění stejného sub-agenta nebo o opravu
   prostředí a pokračování) — pak **odeber label `auto-dev:in-progress`**,
   nastav `STATUS.md` na `stav: blocked`, label `auto-dev:failed` (vytvoř, pokud chybí:
   `gh label create auto-dev:failed --color B60205`), a **uprav stavový komentář**:
   aktuální fázi na ❌ chyba, s chybovou hláškou a číslem pokusu.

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

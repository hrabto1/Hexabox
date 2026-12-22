# Provoz: nová položka menu "Hexabox" (rychlý vstup do existující hry)

## Rollback
Projekt je čistě statický web (HTML/CSS/JS bez build kroku, bez serveru, bez feature
flagů) — jediný dostupný rollback mechanismus je **revert commitů na `main` po mergi PR
#4**, nic jiného (žádný redeploy artefaktu, žádný flag k vypnutí, žádná staging verze k
přepnutí zpět).

- **Produktové změny** (to, co je skutečně vidět na stránce) jsou ve dvou commitech na
  `auto-dev/issue-3`, které upravují `index.html`/`app.js`/`package.json`:
  - `d82f022` — `Add "Hexabox" quick-play menu button (closes #3)` — samotné tlačítko,
    CSS, handler na `startEndlessRun`, nový `tools/test-quickplay-menu.js` + `npm test`.
  - `1cb2429` — `Sync AutoDev Pipeline: issue-3 phase 04 testing done (PASS)` — mimo
    report obsahuje i opravu pre-existující chyby `<meta charset="utf-8">` v
    `index.html` (viz `04-test-report.md`).
  - Ostatní commity na větvi (`834c5c7`, `2a015c0`, `e70a9f2`, `b67d0e8`, `fe7eff4`) jsou
    pipeline artefakty (`pipeline/issue-3/*.md`, `STATUS.md`) bez dopadu na běžící
    aplikaci.
- **Postup rollbacku po mergi, pokud se ukáže problém:**
  1. Pokud problém způsobuje jen nové tlačítko "Hexabox" (ne `meta charset` opravu),
     stačí `git revert d82f022` na `main` — vrátí `index.html`/`app.js`/`package.json`/
     testovací soubor do stavu před touto položkou menu. `meta charset` oprava z
     `1cb2429` zůstane zachována (je to nezávislá, samostatně žádoucí oprava).
  2. Pokud je problém způsobený přímo `meta charset` opravou (nepravděpodobné, ale pro
     úplnost — např. kdyby nějaký downstream nástroj spoléhal na byte-přesný offset
     souboru), revertovat zvlášť `git revert 1cb2429` (revertuje i text testovacího
     reportu v `pipeline/`, což nevadí).
  3. Pokud je potřeba vrátit úplně vše související s issue #3, revertovat oba commity
     v opačném pořadí, než byly aplikovány (nejdřív `1cb2429`, pak `d82f022`), a otevřít
     nový PR s revertem — ne force-push, ne přepis historie `main`.
- Protože jde o statický web bez vlastního deploy workflow (`.github/workflows/`
  obsahuje jen `auto-dev-pipeline.yml`, viz `05-deployment.md`), "redeploy předchozí
  verze" = commit revertu na `main` se sám stane novým obsahem na jakémkoli statickém
  hostingu napojeném na `main` (např. GitHub Pages, pokud bude zapnuto) — není potřeba
  žádný ruční redeploy krok navíc.

## Co sledovat
Projekt **nemá žádný monitoring/observabilitu** — žádné error-tracking (Sentry apod.),
žádné logy ze serveru (žádný server není), žádné metriky/analytics. Toto je **known
gap**, ne přehlédnutí, které by šlo vyřešit vymyšlenou infrastrukturou zde:

- **Reálně dostupné signály:**
  - **GitHub Issues** na `hrabto1/Hexabox` — jediný kanál, kterým se uživatelské
    hlášení o nefunkčním tlačítku/layoutu/diakritice dostane zpět k týmu.
  - **Ruční kontrola po nasazení** — po zapnutí/aktualizaci nasazení (GitHub Pages nebo
    jiný statický hosting, viz `05-deployment.md`) otevřít živou URL a provést rychlou
    manuální zkoušku: otevřít hlavní menu, zkontrolovat, že je vidět tlačítko "Hexabox"
    mezi "Endless mód" a "Nastavení", kliknout na něj a ověřit, že se spustí hratelná
    úroveň (bez chybové obrazovky), a zkontrolovat diakritiku (žádné mojibake typu
    "KampaÅˆ").
  - **Checklist před mergem** v `05-deployment.md` (ruční test v desktop prohlížeči,
    v Capacitor appce, na úzké šířce ≤480px, diakritika, regrese ostatních tlačítek) —
    použitelný i opakovaně po jakémkoli budoucím nasazení, ne jen jednorázově teď.
- **Co konkrétně by naznačovalo problém:** nové GitHub issue zmiňující tlačítko
  "Hexabox"/menu, které se nespustí nebo spustí nesprávnou obrazovku; hlášení o
  rozbité diakritice; hlášení o layoutu přetékajícím na mobilu.
- **Doporučení pro člověka (mimo rozsah této fáze, nezřizováno zde):** pokud se GitHub
  Pages skutečně zapne (viz `05-deployment.md`), zvážit alespoň základní client-side
  error logging (např. `window.onerror` zapisující do `localStorage` pro ruční export)
  nebo jednoduchý privacy-friendly analytics — ale to je nová infrastruktura, kterou tato
  fáze nezavádí, jen pojmenovává jako mezeru.

## Známé limity a předpoklady (souhrn ze všech fází)
- **Nedohledaný referenční repozitář `radon-web`** (fáze 01, `01-plan.md`) — zadání
  issue #3 odkazovalo na repozitář `radon-web` jako inspiraci; nebyl dohledán pod účtem
  autora issue (`hrabto1`) ani jako jednoznačně odpovídající veřejný repozitář jinde.
  Pipeline pokračovala bez něj a bere ho jako nedostupnou inspiraci — pokud `radon-web`
  v budoucnu najde/zpřístupní člověk, stojí za to znovu posoudit, zda tahle
  implementace (prosté znovupoužití `startEndlessRun`) odpovídá tomu, co měl autor
  issue skutečně na mysli.
- **Žádný JS test runner předtím v projektu neexistoval** (fáze 03, `03-implementation.md`)
  — `package.json` neměl `test` skript ani Jest/Vitest/Mocha. Tahle implementace zavedla
  lehký, bezzávislostní `tools/test-quickplay-menu.js` (regex nad `index.html`/`app.js`,
  bez nové dependency) a `npm test` skript. Je to první test v repozitáři — pokrývá jen
  strukturu/zapojení nového tlačítka, ne obecný test framework pro zbytek hry.
- **Rovnocennost web vs. nativní Capacitor WebView ověřena jen nepřímo** (fáze 04,
  `04-test-report.md`) — skutečný Android/iOS/Capacitor WebView nebyl v CI prostředí k
  dispozici (žádný emulátor). Ekvivalence byla odvozena staticky (sdílené
  `index.html`/`app.js` soubory, žádná platformní větev v kódu, `tools/sync-web.js`
  kopíruje stejné soubory do `www/`), ne změřena přímým souběžným testem v obou
  prostředích. Deployment checklist (`05-deployment.md`) proto žádá ruční ověření v
  Capacitor appce jako otevřenou položku pro člověka před/po mergi.
- **Preview/staging deployment neexistuje** (fáze 05, `05-deployment.md`) — žádný
  `vercel.json`/`netlify.toml`/`eas.json`/`firebase.json`, žádný deploy workflow v
  `.github/workflows/` (jen `auto-dev-pipeline.yml`, který orchestruje samotnou AI
  pipeline, ne nasazení produktu). GitHub Pages byl jen **doporučen**, ne zřízen — finální
  rozhodnutí a zapnutí je na člověku (`hrabto1`).
- **Žádný monitoring/observabilita** (tato fáze, viz sekce výše) — žádné logy, metriky
  ani error tracking; jediný zpětnovazební kanál je GitHub Issues + ruční kontrola.
- **`README.md` nebyl aktualizován** (fáze 03, `03-implementation.md`) — README aktuálně
  vůbec nepopisuje jednotlivá tlačítka hlavního menu, takže implementace záměrně
  nepřidala jednu nekonzistentní větu jen o novém tlačítku; založení celé sekce o
  ovládání menu bylo vyhodnoceno jako mimo rozsah tohoto úkolu.
- **Volitelné kosmetické vylepšení neimplementováno** (fáze 02, `02-architecture.md`) —
  odlišení HUD titulku pro vstup přes tlačítko "Hexabox" od klasického vstupu "Endless
  mód" bylo označeno jako nice-to-have a záměrně nezavedeno, aby se nemusel přidávat
  nový stavový flag jen kvůli kosmetice.

## Navrhované úpravy frameworku (souhrn ze všech fází, pokud nějaké)
- **Fáze 04 (`docs/phases/04-testing.md`)** — jediná fáze, která framework skutečně
  upravila. Commit `1cb2429` doplnil do bodu 5 postupu poznámku, že v tomto typu CI
  prostředí je k dispozici systémový headless Chromium (`/usr/bin/chromium --headless
  --remote-debugging-port=<port>`), ovladatelný přes Chrome DevTools Protocol pomocí
  vestavěného `WebSocket` v Node 22+, bez nutnosti instalovat Puppeteer/Playwright jako
  novou závislost. Umožňuje to reálné "za běhu" ověření (klik, screenshot, kontrola
  DOM/konzole) statických webů v CI, ne jen statický rozbor kódu — obecně platný
  poznatek pro budoucí běhy fáze 04, ne oslabení brány/limitu.
- **Fáze 01, 02, 03, 05** — žádná úprava frameworku. Všechny čtyři reporty výslovně
  uvádějí, že odpovídající `docs/phases/0N-*.md` dal dostatečně konkrétní postup i pro
  tento úkol a nebyla nalezena obecně platná mezera (viz "Navrhovaná úprava frameworku"
  sekce v `01-plan.md`, `02-architecture.md`, `03-implementation.md`, `05-deployment.md`).
- **Fáze 06 (tento dokument)** — žádná úprava `docs/phases/06-operations.md` nebyla
  potřeba; postup v dokumentu byl dostatečně konkrétní i pro projekt bez
  monitoringu/observability (bod 2 postupu explicitně počítá s tím, že se má napsat
  known gap, ne vymýšlet infrastrukturu).

## Odkazy
- PR: https://github.com/hrabto1/Hexabox/pull/4
- Artefakty: `pipeline/issue-3/`

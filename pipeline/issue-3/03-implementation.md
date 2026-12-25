# Implementace: nová položka menu "Hexabox" (rychlý vstup do existující hry)

## Shrnutí změn
- `index.html` — mezi `btnMenuEndless` a `btnMenuSettings` přidáno nové tlačítko
  `id="btnMenuQuickPlay"` (`class="btn menu-btn menu-btn--feature"`), s textem
  "Hexabox" a zmenšenou kopií existujícího inline `.brand-hex` SVG (`currentColor`
  místo pevné barvy). Pod skupinou tlačítek přidán vždy viditelný popisek
  `<p id="menuQuickPlayHint">` ("Rychlá hra přímo ve webu – bez výběru úrovně."),
  napojený přes `aria-describedby`. Přidány CSS třídy `.menu-btn--feature`
  (`color`/`border-color: var(--accent2)`), `.brand-hex--sm` a
  `.menu-quickplay-hint`.
- `app.js` — přidán jediný řádek
  `document.getElementById("btnMenuQuickPlay").addEventListener("click", startEndlessRun);`
  vedle existujícího listeneru pro `btnMenuEndless` — stejná funkce, žádná nová
  herní logika.
- `tools/test-quickplay-menu.js` (nový soubor) — lehký, bezzávislostní Node
  regresní test (viz sekce Unit testy níže).
- `package.json` — přidán `"test": "node tools/test-quickplay-menu.js"` skript,
  aby šel test spustit standardním `npm test` bez zavádění nové závislosti.
- `README.md` — beze změny; README aktuálně vůbec nepopisuje jednotlivá
  tlačítka hlavního menu, takže přidání jedné věty o novém tlačítku by bylo
  nekonzistentní s existujícím obsahem (lepší by bylo celou sekci o ovládání
  menu nejdřív založit, což je mimo rozsah tohoto úkolu dle `01-plan.md`).

## Odchylky od architektury (pokud nějaké)
- **Barva vnitřního "výřezu" ikony:** `02-architecture.md` navrhoval
  `fill="var(--desk)"` pro vnitřní polygon SVG ikony. Při implementaci jsem
  zjistil, že nové tlačítko sedí na pozadí `var(--surface2)` (`.btn` má
  `background:var(--surface2)`), zatímco `--desk` (`#060910`) odpovídá pozadí
  `#stage`/topbaru, kde sedí originální `.brand-hex` (tam `fill="#0B1018"` ≈
  `var(--bg)`, ne `--desk`). Použití `--desk` by na tlačítku vytvořilo viditelně
  tmavší "díru" uprostřed ikony, která by neladila s pozadím tlačítka. Opraveno
  na `fill="var(--surface2)"`, aby vnitřní výřez skutečně splynul s pozadím
  tlačítka, na kterém ikona leží (stejný princip jako u originálu — výřez má
  barvu plochy, na které ikona sedí, jen jiná hodnota, protože jiná plocha).
  Žádný jiný dopad (barva/kontrast textu `var(--accent2)` beze změny oproti
  návrhu).
- Jinak implementace odpovídá `02-architecture.md` 1:1 (pořadí tlačítka, text,
  `aria-describedby`, handler na `startEndlessRun`, žádný nový `localStorage`
  klíč, žádná nová závislost).

## Použité knihovny/grafika (pokud nové, se zdrojem/licencí)
Žádné nové — znovupoužita existující inline `.brand-hex` SVG značka z
`index.html` (viz odchylka výše pro jedinou upravenou hodnotu), přesně jak
doporučila `02-architecture.md`.

## Unit testy
Projekt (`package.json`) nemá žádný nastavený JS test runner (žádný `test`
skript před touto změnou, žádný Jest/Vitest/Mocha v dependencies) — je to
čistě statický web bez build kroku, stejně jako zdokumentovala fáze 03 v
`pipeline/issue-1/03-implementation.md`. Narozdíl od issue-1 ale tento úkol
zavádí spustitelný JS kód (byť triviální wiring), takže zavedení celého
test frameworku (Jest apod.) jen kvůli jednomu tlačítku by bylo neúměrné
scope úkolu (`01-plan.md` odhad S/M, "žádné nové závislosti"). Místo toho jsem
napsal `tools/test-quickplay-menu.js` — prostý Node skript bez jakékoli nové
závislosti (jen vestavěné `fs`/`path`, stejný styl jako existující
`tools/sync-web.js`), který načte `index.html`/`app.js` jako text a regexy
ověří strukturu/zapojení nového tlačítka. Zapojen jako `npm test`.

- Spuštěno: `npm test` → **PASS**, 12/12 kontrol
- Pokrytí acceptance kritérií (`01-plan.md`):

| Acceptance kritérium | Test(y) | Výsledek |
|---|---|---|
| Nová položka/kategorie v menu, odlišená od stávajících čtyř | "menu has a new #btnMenuQuickPlay button labelled Hexabox", "new button is visually distinguished (menu-btn--feature class)" | PASS |
| Klik spustí hratelnou hru Hexabox (stejná logika jako Kampaň/Endless) | "click handler calls the existing startEndlessRun...", "no new game-start function was introduced for quick play" | PASS (automatizovaně ověřeno zapojení; samotná hratelnost `startEndlessRun→goToEndlessLevel→startGameWithDef` je dlouhodobě ověřená existující cesta stávajícího tlačítka Endless mód, touto změnou nezměněná) |
| Funguje stejně na webu i v Capacitor wrapperu | "new button/handler has no Capacitor- or native-only guard" | PASS — ruční kontrola: `tools/sync-web.js` kopíruje stejné `index.html`/`app.js` do `www/` beze zvláštního zpracování, žádná platformní větev se nepřidala |
| Žádná regrese stávajících tlačítek menu | "existing #btnMenuCampaign -> showCampaignSelect wiring is unchanged", "existing #btnMenuEndless -> startEndlessRun wiring is unchanged", "existing #btnMenuSettings and #btnMenuQuit handlers are still present" | PASS |
| Vizuální soulad, žádné rozbití layoutu na ≤480px | "new button reuses the existing .btn/.menu-btn classes...", "stylesheet defines the new .menu-btn--feature / .brand-hex--sm / .menu-quickplay-hint rules" | PASS (automatizovaně ověřena správná třída/dědičnost layoutu) + ruční kontrola diffu: nové tlačítko je dalším prvkem ve stávajícím `display:flex;flex-direction:column` kontejneru `.menu-buttons`, nemění žádnou rozměrovou vlastnost `#stage`/`.menu-btn`, takže se na mobilní šířce chová jako ostatní položky (žádný headless prohlížeč/screenshot nebyl k dispozici bez zavedení nové závislosti, ruční vizuální kontrola proto proběhla čtením CSS/DOM struktury, ne renderem) |

## Code review — nálezy a jejich stav
Spuštěn `/code-review` (nízký effort) nad diffem — bez nálezů od nástroje.
Vlastní manuální review navíc odhalil jeden kosmetický nesoulad (barva
vnitřního výřezu SVG ikony neladila s pozadím tlačítka) — viz "Odchylky od
architektury" výše — opraveno rovnou před commitem.

| Nález | Závažnost | Stav |
|---|---|---|
| Vnitřní polygon nové SVG ikony měl `fill="var(--desk)"` dle návrhu, ale tlačítko má jiné pozadí (`var(--surface2)`) než plocha, pro kterou `--desk` odpovídá originálu v topbaru → viditelný barevný nesoulad výřezu ikony | nízká (kosmetická) | opraveno (`fill="var(--surface2)"`) |

## Commit(y)
- `d82f022` — `Add "Hexabox" quick-play menu button (closes #3)`

## Navrhovaná úprava frameworku (pokud nějaká)
Žádná obecně platná mezera nenalezena — `docs/phases/03-implementation.md`
poskytl dostatečně konkrétní postup i pro rozhodnutí "test runner vs. ruční
ověření" (bod 2 postupu implicitně počítá s tím, že test runner může chybět,
protože žádá "zjisti ho z `package.json`/manifestu, ne hádej" — to umožnilo
správně rozpoznat chybějící runner a zvolit přiměřenou alternativu bez
potřeby úpravy dokumentu).

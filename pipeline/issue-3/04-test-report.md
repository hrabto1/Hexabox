# Testovací report: nová položka menu "Hexabox" (rychlý vstup do existující hry)

## Regresní testy
`npm test` (`node tools/test-quickplay-menu.js`, jediný test v projektu — před touto
implementací žádný neexistoval) → **PASS (12/12 kontrol)**, běh < 1 s. Spuštěno dvakrát
(před a po drobné opravě v `index.html`, viz níže) se stejným výsledkem.

## Acceptance kritéria — nezávislé ověření
Ověřeno nezávisle čtením skutečného `index.html`/`app.js` a diffu proti `e70a9f2`
(stav před implementací), ne kopírováním tvrzení z `03-implementation.md`. Kde bylo
možné, ověřeno i **za běhu** ve skutečném headless Chromiu (přes CDP) — rozlišeno níže.

| Kritérium | Jak ověřeno | Výsledek |
|---|---|---|
| Nová položka/kategorie v menu, jasně odlišená od stávajících čtyř | **Staticky**: `grep`/čtení `index.html` — `#btnMenuQuickPlay`, text "Hexabox", třída `.menu-btn--feature` (`color`/`border-color: var(--accent2)`), mezi `btnMenuEndless` a `btnMenuSettings`. **Za běhu**: screenshot z headless Chromia (390×844) potvrzuje viditelné, odlišené tlačítko s ikonou mezi "Endless mód" a "Nastavení". | PASS |
| Klik spustí hratelnou hru Hexabox (stejná logika jako Kampaň/Endless) | **Staticky**: `git diff e70a9f2 HEAD -- app.js` ukazuje přesně 1 přidaný řádek (`addEventListener("click", startEndlessRun)`); `startEndlessRun`, `goToEndlessLevel`, `onWin` jsou byte-for-byte beze změny. **Za běhu** (CDP): navigace na stránku, `document.getElementById('btnMenuQuickPlay').click()` → menu zmizelo, `#view-game` se zobrazilo, `loadingModal` se zavřel, HUD ukázal "Endless #1 — Posun" a reálně vykreslenou hexagonální desku s diamantem (screenshot). Žádná chybová obrazovka, žádný nefunkční odkaz. | PASS |
| Funguje stejně na webu (`index.html` přes statický server/přímo v prohlížeči) jako v Capacitor appce | **Staticky**: žádný výskyt `Capacitor`/native-only guardu v okolí nového tlačítka/handleru (ověřeno regexem i ručně); `tools/sync-web.js` kopíruje stejné soubory do `www/`. **Za běhu**: `python3 -m http.server` + skutečný headless Chromium request na `http://127.0.0.1:8924/index.html` — stránka se načte a klik na tlačítko funguje identicky jako výše. Capacitor/nativní WebView samotný nebyl v tomto prostředí k dispozici (žádný Android/iOS emulátor v CI) — ekvivalence s nativním chováním je tedy odvozená (sdílené soubory, žádná platformní větev), ne přímo změřená v obou prostředích. | PASS (s touto jednou nezaškrtnutelnou mezerou v prostředí) |
| Stávající položky menu (Kampaň, Endless mód, Nastavení, Konec hry) fungují beze změny | **Staticky**: diff ukazuje nulové změny v `showCampaignSelect`, `startEndlessRun` (mimo nový listener), handleru `btnMenuSettings`/`btnMenuQuit`; `npm test` to i automatizovaně hlídá. **Za běhu**: nebylo nutné znovu ověřovat během — statický diff je zde silnější důkaz (0 byte změn) než jakýkoli klik-test. | PASS |
| Vizuální styl konzistentní, nerozbíjí layout na ≤480px | **Staticky**: nové tlačítko dědí `.btn`/`.menu-btn` ve stejném `display:flex;flex-direction:column` kontejneru `.menu-buttons`, žádná změna `#stage{max-width:480px}`. Kontrast `--accent2` (`#B47CFF`) na `--surface2` (`#1C2740`) přepočítán nezávisle podle WCAG 2.1 relativní luminance vzorce → **5,14 : 1** (nezávisle potvrzuje tvrzení `02-architecture.md` ≈5,15:1), splňuje práh 4,5:1. **Za běhu**: screenshot z headless Chromia při šířce 390px potvrzuje — žádné přetečení, tlačítko i popisek pod skupinou se vejdou, žádný vizuální lom layoutu. | PASS |

## Edge cases
| Scénář | Výsledek |
|---|---|
| Rychlé opakované kliknutí na nové tlačítko (3× synchronně, bez prodlevy) | **Ověřeno za běhu** (CDP): `btn.click(); btn.click(); btn.click();` bez čekání → žádná JS výjimka (jen nesouvisející 404 na `favicon.ico`), výsledný stav je stabilní (`#view-game` viditelné, `winModal` skutečně skrytý — ne omylem "vyhráno", `loadingModal` zavřený). Důvod: `loadingModal` (`.modal{position:absolute;inset:0;z-index:5}`) se nastaví viditelný synchronně na začátku `goToEndlessLevel`, ještě před jakýmkoliv generováním, takže překryje tlačítko dřív, než JS zpracuje další klikací událost. Toto chování je sdílené se stávajícím tlačítkem "Endless mód" (stejný handler) — nejde o nový race zavedený touto změnou. |
| `localStorage` nedostupný/plný (private browsing, kvóta) | **Staticky ověřeno**: `loadProgress`/`saveProgress`/`loadSettings`/`saveSettings` (app.js ř. 68–80) obalují `localStorage.getItem/setItem` do `try/catch`, chyby tiše ignorují (`/* ignore */`) — toto je nezměněný, sdílený kód; nová položka menu žádnou novou `localStorage` cestu nepřidává, takže dědí stejnou odolnost. |
| Žádná `isEndless=false` větev zavedená novým tlačítkem (klíčová obava z `02-architecture.md`, sekce "Datová integrita") | **Staticky ověřeno**: prohledáno `app.js` — `startEndlessRun`, `goToEndlessLevel`, `onWin` jsou identické s verzí před touto implementací (potvrzeno `git diff e70a9f2 HEAD -- app.js`, jediná změna je nový `addEventListener` řádek). Žádná nová volání `startGameWithDef(..., false)` ani nový zápis do `progress[...]` mimo existující Endless větev. |

## Bezpečnostní spot-check
| Mitigace z fáze 02 | Pokus o obejití | Výsledek |
|---|---|---|
| XSS přes nově vložený statický text v menu | Prohledán diff — text tlačítka/popisku jsou napevno zapsané řetězce v `index.html`, žádné nové `innerHTML`/`insertAdjacentHTML` sestavované z proměnného vstupu. Není zde žádný sink, kam by šlo cokoliv injektovat (žádný nový vstup od uživatele). | Mitigace drží — neprolomeno |
| Poškození `localStorage` progress dat kvůli `isEndless` větvi | Ověřeno výše (edge cases) — handler volá nezměněnou `startEndlessRun()`. Zkoušeno i za běhu kliknout a zkontrolovat, že se nevytváří žádný nový klíč v `progress` objektu nad rámec existujícího Endless bookkeepingu (`endlessBest`). | Mitigace drží — neprolomeno |
| DoS/vyčerpání klienta opakovaným generováním puzzlu | Trojnásobný rychlý klik (viz edge cases) nezpůsobil nekontrolované hromadění generování ani pád — `generateEndlessLevel` strop 5 pokusů + fallback beze změny, nová položka nepřidává další generační cestu. | Mitigace drží — neprolomeno |
| Nová závislost (ikonová knihovna) jako dodavatelské riziko | `git diff e70a9f2 HEAD -- package.json` ukazuje jen přidání `"test"` scriptu, žádnou novou `dependency`/`devDependency`; žádný `package-lock.json` diff. | Mitigace drží — neprolomeno |
| Clickjacking / UI redress nad novým tlačítkem | Potvrzeno — tlačítko nespouští žádnou platební/citlivou akci, stejné (ne)riziko jako zbytek menu; nezjištěn žádný nový útočný povrch. | N/A, beze změny |

## Nalezené a opravené drobnosti
- **Chybějící `<meta charset="utf-8">`** v `index.html` (soubor začínal rovnou `<title>...`,
  bez `<!DOCTYPE html>`/`<head>`/meta charset). Objeveno při ověřování AC3 "funguje stejně
  na webu" — screenshot ze skutečného headless Chromia podávaného přes
  `python3 -m http.server` (bez `charset` v HTTP `Content-Type` hlavičce) ukázal
  mojibake na veškerém českém textu s diakritikou ("KampaÅˆ" místo "Kampaň", "NastavenÃ­"
  místo "Nastavení", včetně nového popisku "Rychlá hra přímo ve webu..."). Šlo o
  pre-existující mezeru (postihuje celou stránku, ne jen nové tlačítko), ale přímo
  relevantní k právě testovanému acceptance kritériu (statický web/server bez
  Capacitor obalu). Jde o malou, jasně ohraničenou, nízkorizikovou opravu (jediný nový
  řádek, žádná změna chování jinde) → **opraveno přímo**: přidán
  `<meta charset="utf-8">` jako úplně první řádek souboru (uvnitř limitu 1024 bajtů,
  kde ho prohlížeče hledají). Opravu jsem ověřil novým screenshotem téhož headless
  Chromia — diakritika se nyní zobrazuje správně na celé stránce (Kampaň, Endless mód,
  Nastavení i nový popisek). `npm test` po opravě stále 12/12 PASS.

## Otevřené nálezy (nebyly opraveny v této fázi)
- Žádné. Vlastní bezpečnostní/datová/regresní kontrola ani edge-case testy neodhalily
  zneužitelnou díru ani regresi, kterou by bylo potřeba eskalovat na bránu.
- Jediné omezení prostředí (ne nález/bug): skutečný Capacitor/nativní Android/iOS
  WebView nebyl v tomto CI prostředí k dispozici, takže rovnocennost web vs. nativní
  chování je ověřena nepřímo (sdílené soubory, žádná platformní větev v kódu), ne
  přímým srovnávacím under-test-během obou prostředí zároveň.

## Verdikt
**PASS** — regresní test suite prochází (12/12), všech 5 acceptance kritérií nezávisle
ověřeno (včetně skutečného běhu v headless Chromiu přes CDP: klik na nové tlačítko
reálně spouští hratelnou Endless úroveň s vykreslenou hexagonální deskou), edge cases
(rychlé opakované kliknutí, nedostupný `localStorage`, `isEndless` větev) prošly bez
problému a bezpečnostní spot-check nenašel zneužitelnou díru ani jednu z pěti
mitigací z `02-architecture.md`. Jediná nalezená vada (chybějící `meta charset`) byla
malá, jasně ohraničená a byla opravena přímo v rámci této fáze a znovu ověřena
screenshotem + testem. Žádný důvod blokovat postup do nasazení.

## Navrhovaná úprava frameworku (pokud nějaká)
`docs/phases/04-testing.md` v bodu 5 doporučuje "spusť aplikaci reálně, pokud to
prostředí dovolí", ale nezmiňuje, že v tomto typu CI prostředí je k dispozici
systémový headless Chromium (`/usr/bin/chromium`) ovladatelný přímo přes
Chrome DevTools Protocol (vestavěné WebSocket API v Node 22+, bez nutnosti instalovat
Puppeteer/Playwright jako novou závislost) — to umožňuje skutečné "za běhu" ověření
(klik, screenshot, kontrola DOM stavu), ne jen statickou analýzu, aniž by se porušilo
pravidlo "žádné nové závislosti". Obecně platné poznatek pro budoucí běhy fáze 04:
doplněna poznámka do `docs/phases/04-testing.md` (viz commit) — jde o obecně platný
postup, ne oslabení brány/limitu.

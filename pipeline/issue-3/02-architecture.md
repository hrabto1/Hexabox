# Architektura: nová položka menu "Hexabox" (rychlý vstup do existující hry)

## 0. Realizovatelnost vůči produkčnímu nasazení
- `.github/workflows/` obsahuje jen `auto-dev-pipeline.yml` (orchestrace samotné
  AutoDev pipeline přes `claude-code-action`) — žádný vlastní deploy/build workflow pro
  web ani pro nativní appky. Nasazení webu tedy neběží přes CI pipeline v tomto repu,
  ale podle `README.md` jde o **čistě statický web** (HTML/CSS/JS bez build kroku),
  který se dá spustit otevřením `index.html` nebo přes libovolný statický HTTP server
  (`npx serve .`) — typicky hostovaný na statickém hostingu/CDN (GitHub Pages apod., bez
  vlastního server procesu).
- `NATIVE_APP_README.md` potvrzuje druhou distribuční cestu: stejný `index.html`/`app.js`
  zabalený přes Capacitor do nativních Android/iOS projektů (`android/`, `ios/`),
  `npm run cap:sync` jen kopíruje web soubory do `www/` — žádný server-side runtime ani
  tady.
- **Závěr:** produkce = statický web + Capacitor wrapper nad stejnými statickými
  soubory. Žádná část tohoto návrhu nesmí předpokládat server (API endpoint, session na
  serveru, build-time SSR apod.) — a nepředpokládá: jde čistě o přidání jednoho tlačítka
  do existujícího `index.html`/`app.js`, které spustí kód běžící výhradně v prohlížeči
  (stejně jako celá zbylá hra). **Žádná brána zde nenastává.**

## API / datový návrh
N/A — úkol nemá API dopad. Žádný nový endpoint, žádná nová persistovaná data (viz níže
"Datová integrita" — nová položka vědomě **nepřidává** nový klíč do `localStorage`
progressu, jen znovupoužívá existující Endless bookkeeping).

## UI/UX návrh

### Obrazovky/komponenty
Nová položka v `#view-menu` → `.menu-buttons`, mezi `btnMenuEndless` a
`btnMenuSettings` (tedy přímo vedle "Kampaň" i "Endless mód", jak žádá `01-plan.md`):

```html
<button class="btn menu-btn menu-btn--feature" id="btnMenuQuickPlay"
        aria-describedby="menuQuickPlayHint">
  <svg class="brand-hex brand-hex--sm" viewBox="0 0 24 24" aria-hidden="true">
    <polygon points="12,1 21,6.5 21,17.5 12,23 3,17.5 3,6.5" fill="currentColor"></polygon>
    <polygon points="12,5.5 17,8.5 17,14.5 12,17.5 7,14.5 7,8.5" fill="var(--desk)"></polygon>
  </svg>
  Hexabox
</button>
```

- Pořadí tlačítek po změně: Kampaň → Endless mód → **Hexabox (nové)** → Nastavení →
  Konec hry.
- Pod skupinou tlačítek (stejná pozice/role jako stávající `#menuEndlessBest`) přidat
  stručný popisek vysvětlující, co tlačítko dělá jinak než "Kampaň"/"Endless mód":
  ```html
  <p class="menu-quickplay-hint" id="menuQuickPlayHint">
    Rychlá hra přímo ve webu – bez výběru úrovně.
  </p>
  ```
  Vždy viditelný (na rozdíl od `#menuEndlessBest`, který je podmíněný existencí
  uloženého rekordu) — tlačítko je nové a bez tohoto vysvětlení by nebylo jasné, čím se
  liší od "Endless mód".

**Funkční zapojení (klíčové architektonické rozhodnutí):**
Tlačítko se naváže **přesně na stejný handler** jako "Endless mód":
```js
document.getElementById("btnMenuQuickPlay").addEventListener("click", startEndlessRun);
```
Žádná nová herní logika, žádná nová větev stavu. Důvod je zároveň bezpečnostní/datová
poznámka, viz sekce "Datová integrita" níže — nejde o lenost, ale o vědomé vyhnutí se
konkrétní chybě, kterou by jinak implementace pravděpodobně udělala.

### Stavy (loading/empty/error/success)
Protože handler je identický se stávajícím Endless vstupem, **všechny stavy už existují
a nemění se**:
- **Loading:** stávající `loadingModal` (zobrazí se při generování puzzlu v
  `goToEndlessLevel`) — beze změny.
- **Error:** stávající `window.alert("Nepodařilo se vygenerovat další úroveň. Zkus to
  znovu.")` + návrat do menu (`showMenu()`) — beze změny.
- **Empty:** nerelevantní (žádný seznam/kolekce, rovnou se spouští hra).
- **Success:** stávající herní plocha (`#view-game`) + `winModal` po výhře, včetně
  HUD titulku `"Endless #" + endlessIndex + " — " + def.title` — beze změny. (Volitelné
  kosmetické vylepšení — odlišit HUD titulek pro vstup přes "Hexabox" tlačítko od
  klasického Endless vstupu — je nice-to-have, ne požadavek; nezavádět kvůli tomu nový
  stavový flag, viz datová integrita níže.)

### Doporučené knihovny/grafika (se zdrojem/licencí)
Projekt **už má vlastní vizuální jazyk pro ikony** — žádnou externí ikonovou
knihovnu/font nepoužívá. V `index.html` existuje ručně vytvořená inline SVG hex-značka
(`.brand-hex`, dvě vnořené polygony, viz topbar `.brand`) a jinak se pro drobné ikony v
UI používají prosté unicode glyfy (`←`, `↶`, `⟳`, `★`, `✦`) v `.icon-btn`. Žádné emoji
sety, žádné webfonty s ikonami (Font Awesome, Material Icons apod.).

**Rozhodnutí: znovupoužít existující `.brand-hex` SVG** (jen zmenšenou verzi,
`currentColor` místo pevné `#3FE1C3`, aby zdědila barvu tlačítka) místo zavádění nové
externí knihovny. Toto přesně odpovídá duchu pravidla "neudělej to ručně od nuly, pokud
existuje vhodná sada" — tady je "vhodná sada" doslova už hotový asset v tomtéž
repozitáři, který sémanticky přesně sedí (je to značka Hexaboxu), takže je lepší volba
než cokoliv externího (nulová nová závislost, nulové nové licenční otázky).

Pro úplnost (kdyby budoucí iterace chtěla jinou/svébytnou ikonu a ne přeznačkovaný
brand mark): **Lucide Icons** (https://lucide.dev, ISC licence, fork Feather Icons) je
konkrétní, licenčně bezproblémová (permisivní, bez attribution requirementu) sada
jednoduchých outline SVG ikon, stylově blízká současnému minimalistickému
dark-UI jazyku projektu — pokud by se do budoucna hodila ikona typu "play"/"globe" (web),
`lucide-play` nebo `lucide-globe` by byly přímočará volba. Pro tento konkrétní úkol se
ale nedoporučuje přidávat novou závislost, když existující asset řeší totéž beze změny
vizuálního jazyka.

### Accessibility poznámky
- **Accessible name:** viditelný text "Hexabox" je accessible name tlačítka; dekorativní
  SVG ikona zůstává `aria-hidden="true"` (stejná konvence jako stávající `.brand-hex` v
  topbaru) — podle WAI-ARIA Authoring Practices se u kombinace ikona+text nemá dávat
  `aria-label` přepisující viditelný text, ledaže by text sám nestačil; zde stačí.
- **Doplňkový popis pro čtečky i vizuálně:** `aria-describedby="menuQuickPlayHint"` na
  tlačítku odkazuje na `<p id="menuQuickPlayHint">`, takže čtečka obrazovky přečte i
  vysvětlující větu ("Rychlá hra přímo ve webu – bez výběru úrovně."), ne jen holý název
  — uživatel se zrakovým postižením tak má stejnou informaci jako vidící uživatel z
  popisku pod tlačítky.
- **Kontrast:** navrhovaná barva pro odlišení tlačítka je `var(--accent2)` (`#B47CFF`,
  již existující token v `:root`, používaný např. pro `rarity-animated` skiny) jako
  barva textu/ikony/okraje na stávajícím pozadí tlačítka `var(--surface2)` (`#1C2740`).
  Spočtený kontrastní poměr dle vzorce relativní luminance z WCAG 2.1 (SC 1.4.3 Contrast
  Minimum) je ≈ **5,15 : 1** — splňuje požadovaných 4,5 : 1 pro běžný text (tlačítko má
  `font-size:1rem`, tedy není "large text" s nižším prahem 3:1, takže se počítá
  přísnějším prahem a i tak projde). Nezavádí se žádná nová barva — jde o opětovné
  použití existujícího designového tokenu.
- **Velikost dotykové plochy:** nové tlačítko dědí `.menu-btn{padding:16px 14px;
  font-size:1rem}` beze změny, což už dnes dává efektivní výšku tlačítka citelně nad 44
  CSS px (WCAG 2.5.5 Target Size, resp. běžně citovaná 44×44pt/48dp konvence
  Apple HIG / Material Design) — žádná úprava rozměrů není potřeba, jen se nová položka
  zařadí do stejné `.menu-buttons` flex kolony, takže na `#stage{max-width:480px}`
  (mobilní šířka) se chová stejně jako ostatní položky menu.
- **Focus stav:** dědí stávající `.btn:focus-visible{outline:2px solid var(--accent);
  outline-offset:2px;}` beze změny — klávesnicová navigace funguje automaticky.

### Zdroje (pokud byl použit web research)
- WAI-ARIA Authoring Practices Guide — Button Pattern (ikona + text, `aria-hidden` na
  dekorativní SVG): https://www.w3.org/WAI/ARIA/apg/patterns/button/
- WCAG 2.1, Success Criterion 1.4.3 Contrast (Minimum): https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html
- WCAG 2.1, Success Criterion 2.5.5 Target Size: https://www.w3.org/WAI/WCAG21/Understanding/target-size.html
- Lucide Icons (licence, zdroj pro případnou budoucí samostatnou ikonu):
  https://lucide.dev — ISC License.

## Datová integrita (důležitá implementační poznámka, mimo formální OWASP kategorie)
Analýza `app.js` (`startGameWithDef`, `onWin`) ukázala konkrétní past, které se musí
implementace (fáze 03) vyhnout: `onWin()` větví odměny a ukládání čistě podle
`game.isEndless`. Pro `isEndless === false` se zapisuje
`progress[game.def.id] = { stars, bestMoves }` a počítají se "first clear" bonusy a
nově odemčené kampaňové levely (`isUnlockedAt` nad polem `LEVELS`). Kdyby nová položka
menu spouštěla generovaný puzzl (`generateEndlessLevel`, `id = "endless-" + n`) s
`isEndless = false` (např. kvůli snaze "odlišit" zážitek od Endless módu), zapsalo by se
do `progress["endless-1"]` cizí/nesmyslné progress záznamy, které v `LEVELS` neexistují
— znečištění lokálního úložiště postupu a potenciálně špatně spočtené odměny. **Proto
návrh explicitně vyžaduje volání nezměněné `startEndlessRun()` (tedy `isEndless = true`
po celou dobu), ne vlastní novou větev.** Žádný nový localStorage klíč se nepřidává.

## Bezpečnostní analýza
| Hrozba | Mitigace |
|---|---|
| XSS přes nově vložený text/markup v menu | Nový popisek a text tlačítka jsou statické, napevno zapsané řetězce v `index.html`, ne sestavované z uživatelského vstupu přes `innerHTML` — stejná konvence jako zbytek statického menu. |
| Poškození dat o postupu hráče (lokální `localStorage`) kvůli nesprávné `isEndless` větvi | Viz sekce "Datová integrita" výše — tlačítko volá nezměněnou `startEndlessRun()`, nezavádí se nová ukládací větev. |
| DoS/vyčerpání klienta opakovaným generováním puzzlu | Beze změny oproti současnému stavu — `generateEndlessLevel` už má strop 5 pokusů + fallback na jednodušší tier; nová položka nepřidává další cestu ke generování, jen druhý vstupní bod do stejné funkce. |
| Zavedení nové závislosti (ikonová knihovna) jako dodavatelského rizika | Nezavádí se — návrh záměrně znovupoužívá existující inline SVG asset místo externí knihovny (viz "Doporučené knihovny" výše). |
| Clickjacking / UI redress nad novým tlačítkem | Nerelevantní — tlačítko nespouští žádnou citlivou/platební akci (ani starý "Endless mód" ji nemá), stejné riziko jako u všech ostatních tlačítek menu. |

## Požadavky na člověka (pokud nějaké)
Žádné — úkol nevyžaduje nový přístup, secret, API klíč ani jinou lidskou akci.

## Navrhovaná úprava frameworku (pokud nějaká)
Žádná — `docs/phases/02-architecture.md` dával dostatečně konkrétní postup (bod 0 na
realizovatelnost, požadavek na konkrétní knihovnu/zdroj u grafiky, OWASP tabulka) i pro
takto malý čistě klientský UI úkol. Nenalezena obecně platná mezera.

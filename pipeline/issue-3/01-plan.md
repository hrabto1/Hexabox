# Plán: alternativa pro web — nová kategorie "Hexabox" na hlavním menu

## Shrnutí
Issue #3 je formulováno nejasně a místy si vnitřně odporuje. Rozpadá se na tři
věty, které je potřeba interpretovat zvlášť:

1. **"Udělej alternativu co bude fungovat i na webu."** — Hexabox už dnes
   funguje jako statická webová appka (viz `README.md`: "Hraje se jako
   statická webová appka") a zároveň je zabalená jako nativní Android/iOS
   appka (`NATIVE_APP_README.md`, Capacitor). Tahle věta tedy neodpovídá
   doslovně zadanému novému požadavku na funkčnost, kterou by repozitář ještě
   neměl — spíš je to kontext/domněnka autora (možná neví, že web verze už
   existuje), případně jen uvozující věta k bodu 3.
2. **"Podívej se do dalšího řepa o radon-web."** — odkazovaný repozitář
   `radon-web` se nepodařilo dohledat (viz Rizika níže) — bere se jako
   nedostupná inspirace, ne jako závislost.
3. **"Udělej na indexu další kategorii hexabox kde pusť tuto hru."** — toto je
   jediná věta, která popisuje konkrétní, v tomto repozitáři proveditelnou
   akci: na hlavním menu (`index.html`, aktuálně "Kampaň" / "Endless mód" /
   "Nastavení" / "Konec hry") přidat další položku/kategorii, po jejímž
   spuštění se hraje **tahle hra** (Hexabox) — ne nová/jiná hra.

Výsledná interpretace plánu: přidat na hlavní menu novou, viditelně odlišenou
položku/kategorii (vedle "Kampaň" a "Endless mód"), která spouští existující
hru Hexabox (znovupoužije stávající herní engine/logiku), bez vytváření nové
herní mechaniky, nových levelů nebo nového enginu — protože referenční zdroj
inspirace (`radon-web`) není dostupný k prostudování a existující webová
funkčnost hry už požadavek z bodu 1 fakticky splňuje.

## Rozsah
### Zahrnuto
- Nová položka/kategorie v hlavním menu (`index.html`, sekce `#view-menu`,
  vedle `btnMenuCampaign` a `btnMenuEndless`), vizuálně v souladu se
  stávajícím stylem tlačítek menu.
- Propojení nové položky na spuštění existující hry Hexabox (znovupoužití
  stávající herní logiky v `app.js` — např. stejný vstupní bod jako Kampaň,
  nebo jiné rozumné znovupoužití existujícího kódu; přesný mechanismus a text
  tlačítka navrhne fáze 02 Architektura).
- Ověření/zdokumentování, že hra funguje jako web i po změně (regresní
  kontrola existující webové funkčnosti, ne nová implementace webové
  platformy — ta už existuje).

### Nezahrnuto
- Žádná nová herní mechanika, nový herní mód s odlišnými pravidly, nové
  levely ani změny v `levels.js` / `levelgen.js` / `logic.js` — "tuto hru" ze
  zadání čteme doslovně jako stávající hru Hexabox, ne jako novou hru
  inspirovanou neznámým obsahem repozitáře `radon-web`.
- Žádné kopírování/replikace kódu, designu nebo obsahu z repozitáře
  `radon-web` — nebyl dohledán (viz Rizika), takže z něj nelze nic převzít.
- Žádné změny nativního Android/iOS buildu (`android/`, `ios/`,
  `capacitor.config.json`, `ads.js`) — požadavek se týká webové/menu stránky
  hry, ne distribuce do obchodů.
- Žádné vytváření multi-hra "portálu"/"hubu" s více nezávislými hrami nebo
  kategoriemi her — v repozitáři existuje jen jedna hra (Hexabox), nevymýšlet
  další kategorie her nad rámec zadání.
- Žádný zásah do jiného (nedohledaného) repozitáře — pipeline pracuje pouze v
  `hrabto1/Hexabox`.

## Acceptance kritéria
- [ ] Given hlavní menu hry (`#view-menu`), When ho uživatel otevře, Then
      vidí novou položku/kategorii navíc oproti současným čtyřem tlačítkům
      ("Kampaň", "Endless mód", "Nastavení", "Konec hry"), jasně odlišenou
      (název/ikona) od existujících položek.
- [ ] Given novou položku v menu, When na ni uživatel klikne, Then se spustí
      hratelná hra Hexabox (stejná herní logika jako v Kampani/Endless módu —
      žádná chybová obrazovka, žádný nefunkční odkaz).
- [ ] Given novou položku v menu, When se podívám na webovou verzi
      (`index.html` otevřené přímo v prohlížeči / přes statický server), Then
      funguje stejně jako v nativní (Capacitor) appce — žádná funkčnost není
      vázaná jen na nativní prostředí.
- [ ] Given stávající položky menu (Kampaň, Endless mód, Nastavení, Konec
      hry), When je po změně otestuji, Then fungují beze změny chování
      (žádná regrese).
- [ ] Given celý web build, When projde vizuální/manuální kontrolou, Then
      nová položka respektuje existující vizuální styl (`.menu-btn` apod.) a
      nerozbíjí layout na mobilní šířce (viz `#stage{max-width:480px}`).

## Dotčené části systému
- `index.html` — přidání nového tlačítka/položky do `#view-menu` (sekce
  `.menu-buttons`), případně drobné CSS doplnění v rámci existujících tříd
  (`.menu-btn` apod.).
- `app.js` — přidání event listeneru pro novou položku menu a propojení na
  existující spouštěcí funkce hry (analogicky k `btnMenuCampaign` /
  `btnMenuEndless`, funkce jako `showCampaignSelect`, `startGameWithDef`,
  `startEndlessRun` kolem řádků 292–410 a 1191–1208).
- `README.md` — případná jedna věta navíc, pokud nová položka v menu změní
  popis ovládání hry (jen pokud to dá smysl, ne povinné rozšiřování).
- **Beze změny** (čteno jen pro kontext): `levels.js`, `levelgen.js`,
  `logic.js`, `NATIVE_APP_README.md`, `android/`, `ios/`, `ads.js`,
  `capacitor.config.json`.

## Rizika a předpoklady
| Riziko/otázka | Zvolený předpoklad | Proč |
|---|---|---|
| Repozitář `radon-web` zmíněný v zadání nebyl dohledán pod účtem autora issue (`hrabto1`) ani jako jiný jednoznačně odpovídající veřejný repozitář (`gh repo list hrabto1 --limit 50` vrátí jen Hexabox/Ends-Light/DnD/Notes; `gh search repos radon-web` a `gh search repos radon` vrátí desítky nesouvisejících repozitářů cizích autorů, žádný zjevně patřící autorovi issue) | Brát `radon-web` jako nedostupnou/nepoužitelnou inspiraci — pokračovat bez ní, ne čekat na upřesnění ani hádat její obsah | Pipeline běží automaticky bez možnosti doptat se; vymýšlení obsahu neexistujícího/nedohledaného repozitáře by bylo riskantnější než jasně zdokumentovaná absence závislosti. Pokračování nevyžaduje přístup/secrety, které pipeline nemá — jen ignoruje nedostupný zdroj inspirace, což není blokující gate dle `01-planning.md` |
| Zadání tvrdí "udělej alternativu co bude fungovat i na webu", ale projekt už web verzi má (`README.md`) | Brát větu jako kontext/domněnku autora, ne jako příkaz stavět webovou platformu od nuly; soustředit se na doslovně proveditelnou část zadání (nová kategorie v menu) a jen ověřit, že web funkčnost zůstává zachována | Stavění duplicitní/paralelní webové verze by bylo plýtvání a riziko rozbití fungující věci; žádný jiný signál v issue nenaznačuje, že stávající web je nefunkční nebo nedostatečný |
| "Další kategorie hexabox" — přesný význam (nová položka v menu vs. nový herní mód vs. nová skupina levelů) | Nová položka/tlačítko v hlavním menu vedle Kampaň/Endless, která spouští existující hru Hexabox (žádný nový herní obsah) | Nejbližší doslovné čtení věty "na indexu další kategorie ... kde pusť **tuto hru**" — "tuto hru" ukazuje na existující Hexabox, ne na novou hru odvozenou z nedostupného `radon-web` |
| Přesný text/název nové položky menu a vizuální odlišení od "Kampaň" | Necháno na fázi 02 (Architektura) — plán jen stanovuje, že položka musí existovat a být odlišitelná | Detailní UI/UX návrh je mimo rozsah fáze Plánování dle `docs/phases/01-planning.md` ("nenavrhuješ UI do detailu — to je práce fáze 02") |

## Velikost
S/M — jde o přidání jedné položky do existujícího menu a její propojení na
již existující herní logiku (žádný nový herní obsah, žádné nové závislosti,
žádný zásah do nativního buildu). Menší než typická "nová funkce", protože
se neimplementuje nic, co by v repozitáři ještě neexistovalo jako stavební
blok — jen nová cesta k existujícímu kódu. Mírně nad "S" kvůli nejasnosti
zadání, kterou bylo nutné nejdřív rozplést a zdokumentovat.

## Navrhovaná úprava frameworku (pokud nějaká)
Žádná — `docs/phases/01-planning.md` dával dostatečný postup i pro takto
nejednoznačné/rozporuplné zadání (jasné rozlišení gate-kritérií od
"rozumný předpoklad + zdokumentování"). Nenalezena obecně platná mezera.

# Plán: Doplnit sekci Přispívání do README

## Shrnutí
Repozitář Hexabox (hexagonální puzzle hra, statická webová appka + Capacitor
obaly pro Android/iOS) aktuálně **nemá žádný `README.md`** v kořeni (existuje
jen `NATIVE_APP_README.md`, který popisuje specificky nativní build/store
proces). Uživatel chce do `README.md` krátkou sekci "Přispívání"/"Contributing"
vysvětlující (a) jak spustit projekt lokálně a (b) kam hlásit bugy — obecným,
standardním způsobem, bez vymýšlení nových procesů. Protože `README.md` zatím
neexistuje, je nutné ho nejprve založit s minimálním základem (název, krátký
popis) a do něj sekci Přispívání vložit — samotné založení souboru je nutný
prostředek k cíli, ne rozšíření rozsahu.

Druhá věta zadání ("Testovací issue ověřující opravu AutoDev Pipeline...")
je kontext/metainformace o účelu issue, ne další funkční požadavek — bere se
na vědomí, nepřidává se do rozsahu práce.

## Rozsah
### Zahrnuto
- Vytvoření `README.md` v kořeni repozitáře (zatím neexistuje) s minimální
  základní strukturou (název projektu, jedna/dvě věty popisu — odvozeno z
  `package.json` description "Hexabox - hexagonalni puzzle hra").
- Sekce "Přispívání" / "Contributing" obsahující:
  - jak spustit projekt lokálně (statický web — otevřít `index.html` v
    prohlížeči, resp. spustit přes lokální HTTP server),
  - kam hlásit bugy (GitHub Issues tohoto repozitáře).
- Čeština jako jazyk sekce (celý repo, issue i commit historie jsou v češtině).

### Nezahrnuto
- Žádné změny herní logiky, buildu, CI/CD, Capacitor konfigurace.
- Žádné rozšiřování `NATIVE_APP_README.md` ani duplikace jeho obsahu.
- Žádný CONTRIBUTING.md jako samostatný soubor (zadání výslovně chce sekci v
  README, ne nový soubor) — nevymýšlet nad rámec zadání.
- Žádné CI badge, licence, changelog ani jiné obvyklé README sekce, které
  uživatel nežádal — přidá se jen to, co bylo požadováno plus minimální
  nezbytný kontext (název/popis), aby sekce nebyla osamocená v prázdném
  souboru.

## Acceptance kritéria
- [ ] Given repozitář bez `README.md`, When proběhne implementace, Then
      existuje `README.md` v kořeni repozitáře.
- [ ] Given `README.md`, When ho otevřu, Then obsahuje sekci nadepsanou
      "Přispívání" (nebo "Contributing").
- [ ] Given sekci Přispívání, When ji čtu, Then obsahuje konkrétní kroky, jak
      spustit projekt lokálně (odpovídající skutečné povaze projektu — statický
      web, žádný build krok je nutný pro pouhé spuštění).
- [ ] Given sekci Přispívání, When ji čtu, Then obsahuje informaci, kam hlásit
      bugy (odkaz/instrukce na GitHub Issues tohoto repozitáře).
- [ ] Given hotový `README.md`, When ho porovnám s `NATIVE_APP_README.md`,
      Then neobsahuje rozporuplné nebo duplicitní instrukce (odkazuje na něj,
      pokud je to relevantní pro nativní build, místo kopírování).
- [ ] Markdown je syntakticky validní a konzistentní se zbytkem repozitáře
      (nadpisy, jazyk).

## Dotčené části systému
- `README.md` — nový soubor (kořen repozitáře).
- `package.json` — pouze čtení (zdroj názvu/popisu projektu), beze změny.
- `NATIVE_APP_README.md` — pouze čtení/reference, beze změny.
- `index.html`, `app.js` — pouze čtení, abych ověřil, že projekt je skutečně
  čistě statický web (žádný build krok), beze změny.

## Rizika a předpoklady
| Riziko/otázka | Zvolený předpoklad | Proč |
|---|---|---|
| README.md neexistuje — má vzniknout minimální, nebo plnohodnotný? | Vytvořit jen minimální README (název, popis, sekce Přispívání) — nerozšiřovat nad rámec zadání | Uživatel výslovně žádal jen sekci Přispívání a "nic nového nevymýšlet" |
| Jak přesně spustit projekt lokálně? | Statický web bez build kroku — stačí otevřít `index.html` v prohlížeči nebo spustit libovolný statický HTTP server (např. `npx serve .`) v kořeni | Projekt neobsahuje build skript pro web (jen `sync-web`/`cap:sync` pro nativní obaly), `index.html` načítá `app.js` atd. přímo |
| Kam hlásit bugy? | GitHub Issues tohoto repozitáře (stejný mechanismus, jaký používá i toto testovací issue) | Standardní obecný postup, žádný jiný bug tracker v repu nenalezen |
| Jazyk README | Čeština | Celý repozitář (commit messages, pipeline dokumenty, issue) je v češtině |

## Velikost
S — jde o doplnění jedné sekce (plus založení chybějícího README) do
dokumentace, bez dopadu na kód nebo testovanou funkcionalitu hry.

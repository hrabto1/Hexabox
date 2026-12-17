# Architektura: Doplnit sekci Přispívání do README

## API / datový návrh
N/A — úkol nemá API ani datový dopad. Jde o čistě statický Markdown dokument
(`README.md`), žádný kód, endpoint ani datový model se nemění.

## UI/UX návrh
### Obrazovky/komponenty
Žádné obrazovky aplikace nejsou dotčeny — jde o textový dokument v repozitáři,
ne o součást běžící hry. "Komponentou" je zde struktura samotného `README.md`:

1. **Nadpis a krátký popis projektu** (`# Hexabox` + 1–2 věty, odvozeno z
   `package.json.description`: "Hexabox - hexagonální puzzle hra") — nutný
   minimální kontext, protože soubor zatím neexistuje.
2. **Sekce `## Přispívání`** obsahující:
   - **Jak spustit projekt lokálně** — podsekce/odstavec s konkrétním
     krokem: naklonovat repo a otevřít `index.html` v prohlížeči, nebo
     spustit libovolný statický HTTP server v kořeni (např. `npx serve .`)
     a otevřít zobrazenou adresu. Bez instalace závislostí (`npm install`
     není pro pouhé spuštění webové verze potřeba — `package.json`
     obsahuje jen Capacitor nástroje pro nativní build, ne web build).
   - **Kam hlásit bugy** — odkaz/instrukce: GitHub Issues tohoto
     repozitáře (standardní, žádný externí tracker v repu nenalezen).
3. Volitelná jednořádková zmínka/odkaz na `NATIVE_APP_README.md` pro toho,
   kdo chce buildit nativní Android/iOS appku — aby se instrukce
   neduplikovaly a nerozcházely.

### Stavy (loading/empty/error/success)
N/A — statický text, žádné interaktivní stavy. Jediný "error stav", na který
má smysl myslet, je nekonzistence mezi `README.md` a `NATIVE_APP_README.md`
(duplicitní/rozporné instrukce) — řeší se bodem 3 výše (odkaz místo kopie).

### Accessibility poznámky
- Markdown nadpisy používat hierarchicky (`#`, `##`) tak, aby čtečky
  obrazovky a GitHub's TOC generátor správně vytvořily strukturu.
- Odkazy (např. na Issues) psát jako popisný text, ne holé URL (standardní
  doporučení pro čitelnost a screen readery).
- Žádné obrázky/ikony v této sekci nejsou potřeba, takže není nutné řešit
  alt texty.

### Zdroje (pokud byl použit web research)
Nebyl proveden web research — jde o standardní, obecně známý formát README
sekce "Contributing" (GitHub doporučuje mít takovou sekci, viz běžná
konvence open-source repozitářů), zadání výslovně žádalo "nic nového
nevymýšlet", tedy se drží nejobvyklejšího formátu bez další rešerše.

## Bezpečnostní analýza
| Hrozba | Mitigace |
|---|---|
| Žádný vstup od uživatele, žádná autentizace/autorizace dotčena | Statický dokumentační soubor, bez spustitelného kódu — mimo rozsah OWASP Top 10 |
| Instrukce "jak spustit lokálně" by mohly nechtěně doporučit nebezpečný příkaz (např. spuštění se zvýšenými právy, stažení a spuštění neověřeného skriptu) | Doporučit jen standardní, neinvazivní kroky (otevřít `index.html` / spustit běžný statický server), bez `sudo`, bez stahování externích skriptů |
| Odkaz na GitHub Issues by mohl místo toho nechtěně odkázat na externí/nedůvěryhodnou URL | Odkazovat pouze na Issues tohoto repozitáře (relativní odkaz, žádná externí doména) |

## Požadavky na člověka (pokud nějaké)
Žádné — úkol nevyžaduje nový přístup, secret ani rozhodnutí mimo rozsah
automatického běhu.

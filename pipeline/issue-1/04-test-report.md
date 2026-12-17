# Testovací report: Doplnit sekci Přispívání do README

## Regresní testy
Projekt nemá žádný test runner ani test suite (`package.json` neobsahuje
`test` skript, v repozitáři není nalezen žádný test framework). N/A — není co
spustit jako regresi. Místo toho byla ověřena funkční integrita instrukcí v
README (viz "Edge cases" níže) spuštěním reálného lokálního serveru.

## Acceptance kritéria — nezávislé ověření
| Kritérium | Jak ověřeno | Výsledek |
|---|---|---|
| `README.md` existuje v kořeni repozitáře | `ls README.md` na větvi `auto-dev/issue-1` | ✅ PASS |
| Obsahuje sekci "Přispívání"/"Contributing" | Přečten obsah souboru, nadpis `## Přispívání` | ✅ PASS |
| Obsahuje konkrétní kroky pro lokální spuštění | Přečteny kroky, navíc reálně ověřeny (viz níže) | ✅ PASS |
| Obsahuje informaci, kam hlásit bugy | Přečten odstavec, odkaz vede na `https://github.com/hrabto1/Hexabox/issues` (reálná URL repozitáře, ověřena přes `gh issue view`) | ✅ PASS |
| Bez rozporu s `NATIVE_APP_README.md` | Porovnán obsah obou souborů — README odkazuje na nativní soubor, neopakuje jeho obsah | ✅ PASS |
| Markdown validní a konzistentní (čeština) | Ruční kontrola struktury nadpisů a jazyka | ✅ PASS |

## Edge cases
| Scénář | Výsledek |
|---|---|
| Skutečně otevřít `index.html` bez build kroku | `grep` ověřil, že žádný skript nepoužívá `fetch`/`import`/`type="module"` → funguje i přes `file://`, ne jen přes server |
| Spustit doporučený příkaz `npx serve .` / ekvivalentní statický server | Spuštěn `python3 -m http.server`, `curl` na `index.html`, `app.js`, `logic.js` → všechny `200 OK` |
| Odkaz na Issues vede na správný, existující repozitář | URL `https://github.com/hrabto1/Hexabox/issues` odpovídá URL vrácené nástrojem `gh issue view 1` (ne odhadnutá) |

## Bezpečnostní spot-check
| Mitigace z fáze 02 | Pokus o obejití | Výsledek |
|---|---|---|
| Jen standardní, neinvazivní příkazy (bez `sudo`, bez stahování neověřených skriptů) | Přečten finální text README | ✅ žádný nebezpečný příkaz přítomen |
| Odkaz na Issues jen v rámci tohoto repozitáře, žádná externí doména | Zkontrolována finální URL | ✅ vede na `github.com/hrabto1/Hexabox`, žádná třetí strana |

## Nalezené a opravené drobnosti
- Původní relativní odkaz `[GitHub Issues tohoto repozitáře](../../issues)`
  (idiom pro root-level README, kdy `../../` z blob cesty `blob/<branch>/README.md`
  vede zpět na kořen repa) nahrazen absolutní URL
  `https://github.com/hrabto1/Hexabox/issues` — funkčně rovnocenné, ale
  jednoznačné a bez závislosti na tom, odkud přesně GitHub soubor zobrazuje
  (např. při zobrazení přes `raw.githubusercontent.com` nebo fork). Oprava
  provedena přímo, commit následuje.

## Otevřené nálezy (nebyly opraveny v této fázi)
Žádné.

## Verdikt
**PASS** — všechna acceptance kritéria z `01-plan.md` nezávisle ověřena a
splněna, lokální spuštění reálně vyzkoušeno (ne jen staticky), bezpečnostní
spot-check bez nálezu. Drobná úprava odkazu provedena a zdokumentována výše.

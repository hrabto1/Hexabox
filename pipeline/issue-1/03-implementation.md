# Implementace: Doplnit sekci Přispívání do README

## Shrnutí změn
- `README.md` — nový soubor (v repozitáři dosud neexistoval). Obsahuje krátký
  název/popis projektu (odvozeno z `package.json`) a sekci `## Přispívání` s
  instrukcemi, jak spustit projekt lokálně (statický web, bez build kroku) a
  kam hlásit bugy (GitHub Issues tohoto repozitáře). Odkazuje na
  `NATIVE_APP_README.md` pro nativní Android/iOS build, místo duplikace jeho
  obsahu.

## Odchylky od architektury (pokud nějaké)
Žádné — implementace odpovídá `02-architecture.md` 1:1.

## Unit testy
Úkol je čistě dokumentační (Markdown soubor, žádný spustitelný kód) — projekt
nemá nastavený test runner pro web ani pro dokumentaci (`package.json`
obsahuje jen Capacitor sync skripty, žádný `test` skript). Automatizovaný unit
test proto není relevantní; ověření proběhlo ručním porovnáním výsledného
`README.md` s acceptance kritérii z `01-plan.md`:

| Acceptance kritérium | Ověření |
|---|---|
| `README.md` existuje v kořeni repozitáře | ✅ soubor vytvořen |
| Obsahuje sekci "Přispívání"/"Contributing" | ✅ `## Přispívání` |
| Obsahuje konkrétní kroky pro lokální spuštění | ✅ otevřít `index.html` / `npx serve .` |
| Obsahuje informaci, kam hlásit bugy | ✅ odkaz na GitHub Issues (`../../issues`) |
| Bez rozporu s `NATIVE_APP_README.md` | ✅ odkazuje na něj místo kopírování |
| Markdown validní a konzistentní (čeština) | ✅ ruční kontrola struktury nadpisů |

## Code review — nálezy a jejich stav
Spuštěn `/code-review` (nízký effort) nad diffem — bez nálezů.

| Nález | Závažnost | Stav |
|---|---|---|
| — | — | žádné nálezy |

## Commit(y)
- `bb84cc6` — `Add README with Přispívání section (closes #1)`

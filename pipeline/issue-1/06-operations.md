# Provoz: Doplnit sekci Přispívání do README

## Rollback
Pokud se po mergi ukáže, že text README je nevyhovující: `git revert` merge
commitu (nebo přímá úprava `README.md` v novém PR) — jde o jediný
dokumentační soubor bez runtime dopadu, žádný redeploy ani feature flag není
potřeba.

## Co sledovat
Projekt nemá (a pro statický web/dokumentaci ani nepotřebuje) monitoring či
observabilitu. Jediný relevantní signál je lidský: zda noví přispěvatelé
reálně dokážou podle README spustit projekt a najít, kam hlásit bugy — to se
projeví přirozeně (nebo ne) v budoucích issues/PR, ne přes metriky. Known gap:
žádný automatizovaný link-checker ani markdown-lint v CI, který by hlídal, že
odkaz na GitHub Issues zůstane platný (např. při přejmenování repozitáře).

## Známé limity a předpoklady (souhrn ze všech fází)
- **Fáze 01:** README bylo záměrně drženo minimální (jen název/popis +
  sekce Přispívání) — žádné CI badge, licence, changelog apod., protože to
  zadání nežádalo.
- **Fáze 01/02:** Jazyk README je čeština, podle konvence zbytku
  repozitáře — pokud by měl projekt cílit i na mezinárodní přispěvatele,
  bude v budoucnu potřeba anglická verze (nebylo požadováno, neřešeno).
- **Fáze 02:** Odkaz na `NATIVE_APP_README.md` byl zvolen místo duplikace
  jeho obsahu — pokud se `NATIVE_APP_README.md` v budoucnu přejmenuje nebo
  zruší, je potřeba ručně aktualizovat i odkaz v `README.md`.
- **Fáze 04:** Projekt nemá žádný automatizovaný test runner/CI test suite
  pro web ani pro dokumentaci — ověření bylo provedeno ručně a jedním
  reálným spuštěním lokálního HTTP serveru, ne opakovatelným automatizovaným
  testem. Pokud se v budoucnu přidá test/lint infrastruktura, stálo by za
  zvážení doplnit jednoduchý link-check pro README.
- **Fáze 05:** Repozitář nemá preview/staging deployment napojený na PR —
  kontrola proběhla jen ručním/testovacím ověřením v této pipeline, ne
  automatickým nasazením.

## Odkazy
- PR: https://github.com/hrabto1/Hexabox/pull/2
- Artefakty: `pipeline/issue-1/`

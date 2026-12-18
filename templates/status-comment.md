<!-- Živý stavový komentář na issue — jeden a ten samý komentář (ID uložené v
     STATUS.md poli "Status komentář") se po celou dobu běhu jen přepisuje (edituje),
     nikdy se nevytváří druhý. {{...}} nahraď skutečnými hodnotami. -->

## 🤖 AutoDev Pipeline — stav běhu

| Fáze | Stav |
|---|---|
| 01 Plánování | {{⬜ čeká / 🔄 běží / ✅ hotovo / ⛔ zastaveno / ❌ chyba}} |
| 02 Architektura | {{⬜ čeká / 🔄 běží / ✅ hotovo / ⛔ zastaveno / ❌ chyba}} |
| 03 Implementace | {{⬜ čeká / 🔄 běží / ✅ hotovo / ⛔ zastaveno / ❌ chyba}} |
| 04 Testování | {{⬜ čeká / 🔄 běží / ✅ hotovo / ⛔ zastaveno / ❌ chyba}} |
| 05 Nasazení | {{⬜ čeká / 🔄 běží / ✅ hotovo / ⛔ zastaveno / ❌ chyba}} |
| 06 Provoz | {{⬜ čeká / 🔄 běží / ✅ hotovo / ⛔ zastaveno / ❌ chyba}} |

{{pokud je právě nějaká fáze 🔄: "_Právě se zpracovává: {{jedna věta, co se teď dělá}}_"}}
{{pokud je nějaká fáze ⛔: "**Co pipeline potřebuje od člověka:** {{konkrétní popis}}"}}
{{pokud je nějaká fáze ❌: "**Chyba:** {{chybová hláška}} (pokus {{n}}/3)"}}

_Poslední update: {{ISO timestamp}}_

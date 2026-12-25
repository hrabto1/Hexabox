# Hexabox

Hexabox je hexagonální puzzle hra. Hraje se jako statická webová appka a je
zabalená i jako nativní Android/iOS aplikace (viz
[`NATIVE_APP_README.md`](NATIVE_APP_README.md)).

## Přispívání

### Jak spustit projekt lokálně

Webová verze je čistý statický web (HTML/CSS/JS), takže pro samotné spuštění
není potřeba žádný build krok ani instalace závislostí:

1. Naklonuj si repozitář.
2. Otevři `index.html` přímo v prohlížeči, nebo si v kořeni repozitáře spusť
   libovolný statický HTTP server, např.:
   ```
   npx serve .
   ```
   a otevři adresu, kterou server vypíše.

Instalace `npm install` je potřeba jen pokud chceš pracovat na nativním
Android/iOS buildu (Capacitor) — viz
[`NATIVE_APP_README.md`](NATIVE_APP_README.md).

### Kam hlásit bugy

Bugy a návrhy na vylepšení hlas prosím přes
[GitHub Issues tohoto repozitáře](https://github.com/hrabto1/Hexabox/issues).

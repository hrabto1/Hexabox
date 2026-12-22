# Nasazení: nová položka menu "Hexabox" (rychlý vstup do existující hry)

## Jak se projekt nasazuje
Hexabox je **čistě statický web** (HTML/CSS/JS, bez build kroku) — viz `README.md`
("Webová verze je čistý statický web… pro samotné spuštění stačí otevřít `index.html`
nebo libovolný statický HTTP server"). Žádný vlastní deploy/CI workflow pro web ani
appku v `.github/workflows/` neexistuje — jediný soubor tam (`auto-dev-pipeline.yml`)
orchestruje samotnou AutoDev pipeline (`claude-code-action`), ne nasazení produktu.
Totéž potvrdila fáze 02 (`02-architecture.md`, bod 0 "Realizovatelnost vůči produkčnímu
nasazení").

Druhá distribuční cesta je nativní Android/iOS appka přes Capacitor
(`NATIVE_APP_README.md`): stejné statické soubory se `npm run cap:sync`
nakopírují do `www/` a zabalí do `android/`/`ios/` nativních projektů — žádný
server-side runtime ani tady.

`docs/COST_REPORT.md` v repozitáři neexistuje, takže žádné doporučení odtud není
k dispozici. Ověřeno v repu:
- `ls -la` v kořeni repa — žádný `vercel.json`, `netlify.toml`, `eas.json`, `now.json`
  ani `firebase.json`.
- `.github/workflows/` obsahuje pouze `auto-dev-pipeline.yml` (orchestrace pipeline,
  ne deploy).
- Žádný PR preview/staging bot (Vercel/Netlify/Expo) není v repu nakonfigurovaný.

**Minimální rozumná cesta nasazení (doporučení, finální volba na člověku):**
- **Web:** GitHub Pages zdarma — v repu "Settings → Pages" nastavit zdroj na větev
  `main` (kořenovou složku, protože `index.html` je přímo v kořeni repa, bez build
  kroku). Žádná nová infrastruktura se nezřizuje automaticky touto fází; toto je jen
  doporučení k ručnímu zapnutí člověkem, pokud ještě není zapnuté.
- **Nativní appky:** beze změny oproti současnému stavu — `NATIVE_APP_README.md` už
  popisuje `npm run cap:sync` + build přes Android Studio / Xcode; tato změna (jedno
  tlačítko v menu) nativní build proces nijak needituje.

## Pull Request
- URL: https://github.com/hrabto1/Hexabox/pull/4
- Assignee: `hrabto1` (autor issue #3) — nastaveno rovnou přes
  `gh pr create --assignee hrabto1`, aby se PR objevil v jeho výchozích pohledech
  (PR vytvořený přes `gh pr create` má jako autora `github-actions[bot]`, bez
  assignee/reviewera by se nemusel zobrazit např. v mobilní appce GitHub).
- Preview/staging odkaz: **N/A — žádný preview deployment není v repu nakonfigurován**
  (ověřeno: žádný `vercel.json`/`netlify.toml`/`eas.json`, žádný deploy workflow v
  `.github/workflows/`, žádný napojený PR-bot komentář).

## Checklist před mergem (pro člověka)
- [ ] Ručně vyzkoušet nové tlačítko "Hexabox" v menu v desktopovém prohlížeči
      (otevřít `index.html` přímo nebo přes `npx serve .` / `python3 -m http.server`)
      — klik spustí hratelnou úroveň, žádná chybová obrazovka.
- [ ] Ručně vyzkoušet totéž na mobilním zařízení/emulátoru v Capacitor appce
      (`npm run cap:sync` → build přes Android Studio/Xcode) — ověřit, že chování
      je shodné s webovou verzí (toto nebylo možné ověřit automatizovaně v CI, viz
      `04-test-report.md`, otevřené omezení prostředí).
- [ ] Vizuální kontrola na úzké šířce (≤480px, odpovídá `#stage{max-width:480px}`) —
      nové tlačítko a popisek pod ním se vejdou bez přetečení/zalomení layoutu.
- [ ] Zkontrolovat diakritiku na celé stránce (ověřit opravu `<meta charset="utf-8">`)
      — zejména při servírování přes jednoduchý statický HTTP server bez explicitní
      `Content-Type: charset=utf-8` hlavičky.
- [ ] Ověřit, že stávající položky menu (Kampaň, Endless mód, Nastavení, Konec hry)
      fungují beze změny (rychlá manuální regrese navíc k `npm test`).
- [ ] Prohlédnout diff (5 souborů: `index.html`, `app.js`, `package.json`,
      nový `tools/test-quickplay-menu.js`) — potvrdit, že nejsou zahrnuty žádné
      nesouvisející změny.

## Co sledovat po mergi
- [ ] Pokud je/bude zapnutý GitHub Pages (nebo jiný statický hosting) nad `main`,
      zkontrolovat, že se po mergi nasadila aktuální verze a nové tlačítko je na
      živé URL viditelné a funkční.
- [ ] Sledovat, zda nepřibudou GitHub issues/reporty o rozbité diakritice nebo
      layoutu na mobilních zařízeních (regrese mimo to, co bylo možné ověřit v CI).
- [ ] Při dalším publikování nativní appky (Android/iOS store release) ověřit, že
      build zahrnuje `npm run cap:sync` s touto změnou, ne starší `www/` snapshot.
- [ ] Issue #3 by se mělo automaticky zavřít mergem (`Closes #3` v PR popisu) —
      zkontrolovat, že se tak skutečně stalo.

## Navrhovaná úprava frameworku (pokud nějaká)
Žádná — `docs/phases/05-deployment.md` poskytl dostatečně konkrétní postup i pro
situaci bez `docs/COST_REPORT.md` a bez jakékoliv existující deploy konfigurace
(bod 1 postupu počítá s tím, že repo žádnou mít nemusí, a žádá jen popsat minimální
rozumnou cestu, ne ji zřizovat). Nenalezena obecně platná mezera.

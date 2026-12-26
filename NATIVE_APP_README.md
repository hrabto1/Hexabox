# Hexabox jako Android/iOS appka

## Co už je hotové
- `android/` a `ios/` — kompletní nativní projekty (Capacitor), appka se jmenuje
  "Hexabox", ikona a splash screen jsou hotové.
- `dist/Hexabox-release.aab` a `dist/Hexabox-release.apk` — podepsaná ostrá
  verze; `.aab` je přesně ten formát, který vyžaduje Google Play.
  `dist/Hexabox-debug.apk` je testovací build, který jde rovnou nainstalovat
  do telefonu (stačí povolit instalaci z neznámých zdrojů).
- `keystore/hexabox-release.keystore` — podpisový klíč pro Android (viz
  `keystore/DULEZITE-PRECTI.txt` — je to nenahraditelné, zálohuj si ho).
  Heslo je v `android/keystore.properties`, který je v `.gitignore`, takže
  se nikdy nedostane do gitu.
- `store-assets/` — ikona 512×512, feature grafika 1024×500 a čtyři
  screenshoty 1080×1920 pro Play Console. Generují se skripty
  `tools/make-store-graphics.js` a `tools/capture-screenshots.js`.

## Reklamy: verze 1.0 je bez nich

Appka se vydává **bez reklam**. Nejde jen o vypnutý přepínač — plugin
`@capacitor-community/admob` je z projektu odinstalovaný úplně, protože už
jeho pouhá přítomnost přidávala do buildu oprávnění
`com.google.android.gms.permission.AD_ID` a tři `ACCESS_ADSERVICES_*`.
Kvůli nim by se v Play Console muselo ve formuláři "Bezpečnost dat"
odpovědět, že appka sbírá reklamní ID — což by u hry, která neposílá nikam
vůbec nic, byla nepravda. Výsledný `.aab` je díky tomu i o ~4 MB menší.

JS kód v `ads.js` zůstal celý na místě, jen je nečinný (`ADS_ENABLED = false`
a plugin stejně není nainstalovaný, takže všechny funkce jsou no-op).

Kdybys reklamy chtěl v budoucí verzi zapnout:
1. Založit si účet na https://admob.google.com (zdarma).
2. Vytvořit appku a reklamní jednotky (banner + interstitial) pro Android a iOS.
3. `npm install @capacitor-community/admob`
4. V `ads.js` nahradit `TEST_IDS` svými ID a přepnout `ADS_ENABLED = true`.
5. Vrátit zpět `com.google.android.gms.ads.APPLICATION_ID` do
   `android/app/src/main/AndroidManifest.xml` a `GADApplicationIdentifier`
   do `ios/App/App/Info.plist` — **se svým vlastním AdMob ID**, ne s tím
   testovacím (testovací ID se ostrým uživatelům posílat nesmí).
6. `npm run cap:sync` a znovu sestavit.
7. V Play Console pak přepsat formulář "Bezpečnost dat" (reklamní ID se
   nově sbírá) a v nastavení appky zaškrtnout, že obsahuje reklamy.

## Co musíš udělat ty sám (nejde to udělat za tebe)

### Android → Google Play
1. Založit účet Google Play Console (jednorázově 25 $): https://play.google.com/console
2. V Play Console vytvořit novou appku, vyplnit popis, screenshoty, zásady
   ochrany soukromí (povinné), věkové hodnocení a formulář Bezpečnost dat.
3. Nahrát `dist/Hexabox-release.aab`.
4. Odeslat ke schválení (Google appku zkontroluje, trvá to řádově hodiny
   až pár dní).

Detailní krok-za-krokem checklist i s hotovými texty popisu (store listing,
content rating, data safety) je v Launch Kit Artifactu:
https://claude.ai/artifact/FGa9xpyqXXB2iTLj4nES7Q

Zásady ochrany soukromí jsou veřejně na
https://hrabto1.github.io/Hexabox/privacy.html (zdroj: `docs/privacy.html`,
servírované přes GitHub Pages) — tuhle URL vlož do Play Console.

### iOS → App Store
Tohle bohužel nejde udělat na Windows — Apple vyžaduje Mac s Xcode.
1. Potřebuješ Mac (vlastní, půjčený, nebo cloudová služba jako MacStadium).
2. Založit Apple Developer účet (99 $/rok): https://developer.apple.com
3. Na Macu otevřít `ios/App/App.xcodeproj` (nebo `.xcworkspace`), nastavit
   svůj Team/Signing v Xcode, přes Product → Archive appku sestavit a
   podepsat, nahrát do App Store Connect.
4. V App Store Connect vyplnit popis, screenshoty, zásady ochrany soukromí,
   odeslat ke schválení (Apple review trvá typicky 1–3 dny).

### Proč to nejde "rovnou"
Nahrání appky do obchodu vyžaduje tvůj vlastní vývojářský účet, platbu a
odsouhlasení podmínek Googlu/Applu tvým jménem — to je něco, co nemůže udělat
nikdo jiný než ty. Všechno ostatní (appka, ikony, podpis, build, grafika,
screenshoty, texty) je hotové a čeká v `dist/` a `store-assets/`.

## Jak appku dál upravovat
1. Uprav `index.html` / `app.js` / `logic.js` / `levels.js` v kořeni projektu
   (je to stejný kód jako webová verze).
2. `npm run cap:sync` — zkopíruje web soubory do `www/` a prosynchronizuje
   Android/iOS projekty. **Tenhle krok nesmíš vynechat**: samotný
   `npm run sync-web` aktualizuje jen `www/`, do nativního projektu se změny
   dostanou až přes `cap sync`, jinak gradle postaví starou verzi a bude
   tvrdit, že je všechno `UP-TO-DATE`.
3. Zvýšit `versionCode` (a obvykle i `versionName`) v
   `android/app/build.gradle` — Play odmítne nahrát dvakrát stejný
   `versionCode`.
4. Android build (z PowerShellu):
   ```
   $env:JAVA_HOME = "C:\Development\Projekty\Hexabox\build-tools\jdk-21.0.13+9"
   $env:Path = "$env:JAVA_HOME\bin;" + $env:Path
   cd android
   .\gradlew.bat bundleRelease assembleRelease
   ```
   Výstup: `android/app/build/outputs/bundle/release/app-release.aab`
   (zkopíruj do `dist/Hexabox-release.aab`).
5. iOS build: pouze na Macu v Xcode (viz výše).

## Jak znovu vygenerovat materiály pro obchod
```
node tools/make-store-graphics.js     # ikona 512x512 + feature grafika 1024x500
npx http-server -p 8924 -s .          # v jiném okně: musí běžet web verze
node tools/capture-screenshots.js     # 4 screenshoty 1080x1920 z reálné hry
```
`store-assets/` je v `.gitignore` — jsou to nahrávací podklady, ne zdrojáky.

# Napojení na Google Play — nastavení (jednorázově)

Tohle je jediná část, kterou musí udělat člověk s přístupem k Google Cloud a Play
Console — nedá se to zautomatizovat, protože vyžaduje tvůj Google účet a souhlas
s podmínkami tvým jménem. Jakmile projdeš těchto pět kroků, workflow
`.github/workflows/release-play-internal.yml` už nahrává nové buildy do interního
testovacího tracku sám po každém mergi do `main`.

Produkční track (ostrá verze pro veřejnost) zůstává napořád ruční krok v Play Console
— žádný workflow v tomhle repu ho nikdy nespustí ani nemá k němu oprávnění (viz krok 4).

## 1. Založ appku v Play Console (pokud ještě není)

Play vyžaduje, aby appka v Console existovala ještě před prvním automatickým uploadem
— API neumí založit úplně nový záznam appky, jen nahrávat do existujícího.

1. [play.google.com/console](https://play.google.com/console) → **Vytvořit appku**.
2. Název: *Hexabox*, výchozí jazyk čeština, typ *Aplikace*, zdarma.
3. Package name při prvním uploadu **musí** sedět s `com.hexabox.app`
   (viz `android/app/build.gradle`) — jinak založ appku a hned potom nahraj
   `dist/Hexabox-release.aab` ručně přes **Testování → Interní testování → Vytvořit
   nový release**, aby se package name zaregistroval.
4. Vyplň aspoň to, co Play vyžaduje k uložení draftu (viz samostatný návod
   k vydání appky) — plné dokončení formulářů může počkat, ale záznam appky
   a první upload musí existovat, než poběží CI.

## 2. Google Cloud: zapni Play Developer API

1. [console.cloud.google.com](https://console.cloud.google.com) → vytvoř nový projekt
   (např. `hexabox-release`) nebo použij existující.
2. V tom projektu: **APIs & Services → Library** → najdi *Google Play Android
   Developer API* → **Enable**.

## 3. Google Cloud: vytvoř servisní účet a stáhni JSON klíč

1. **IAM & Admin → Service Accounts → Create Service Account.**
   Jméno např. `hexabox-ci`. Roli na úrovni Google Cloud **nepřiřazuj** — oprávnění
   k appce se nastavuje až v kroku 4, uvnitř Play Console, ne tady.
2. Otevři nově vytvořený servisní účet → záložka **Keys → Add key → Create new
   key → JSON**. Stáhne se soubor jako `hexabox-release-*.json`.
3. **Tenhle soubor nikam needituj** a nikdy ho necommituj — v kroku 5 jde celý jako
   jeden GitHub secret.

## 4. Play Console: pozvi servisní účet s omezenými právy

Tohle je nejdůležitější krok pro bezpečnost celého zapojení.

1. V Play Console: **Uživatelé a oprávnění → Pozvat nové uživatele.**
2. E-mail: adresa servisního účtu z kroku 3, tvaru
   `hexabox-ci@<projekt>.iam.gserviceaccount.com` (najdeš ji i v JSON klíči pod
   `client_email`).
3. **Přístup k appce:** vyber jen *Hexabox* — ne "přístup ke všem appkám účtu".
4. **Oprávnění:** zaškrtni přesně tato dvě, nic víc:
   - **Zobrazit informace o appce** (read-only)
   - **Vydávat appky do testovacích tracků**
5. **NEZAŠKRTÁVEJ** *"Vydávat appky do produkce, vylučovat zařízení a používat Play
   App Signing"*. Servisní účet tak **fyzicky nemá** oprávnění nahrát cokoliv do
   produkce, i kdyby workflow nebo uniklý secret někdo zneužil — není to jen otázka
   toho, že `release-play-internal.yml` o produkční track nežádá, Play Console mu to
   na úrovni API odmítne bez ohledu na to, co by workflow poslal.

## 5. GitHub: přidej čtyři secrets

V repu **Settings → Secrets and variables → Actions → New repository secret**:

| Secret | Hodnota | Kde ji vzít |
|---|---|---|
| `ANDROID_KEYSTORE_BASE64` | base64 celého `.keystore` souboru | `base64 -w0 keystore/hexabox-release.keystore` (Git Bash) |
| `ANDROID_KEYSTORE_PASSWORD` | store password | `keystore/DULEZITE-PRECTI.txt` |
| `ANDROID_KEY_PASSWORD` | key password | `keystore/DULEZITE-PRECTI.txt` |
| `PLAY_SERVICE_ACCOUNT_JSON` | **celý obsah** staženého JSON souboru z kroku 3 | vlož přesně to, co je v souboru, včetně složených závorek |

> **Dřív, než vyplníš `ANDROID_KEYSTORE_PASSWORD` a `ANDROID_KEY_PASSWORD`:** podle
> `keystore/DULEZITE-PRECTI.txt` bylo tohle heslo kdysi natvrdo v `build.gradle`, který
> je v historii veřejného repa. Doporučuju si heslo nejdřív změnit
> (`keytool -storepasswd` a `-keypasswd` na `keystore/hexabox-release.keystore`,
> nejdřív zálohovat soubor) a do GitHub secrets i do vlastního heslového správce
> (Bitwarden) uložit až to nové. Appku to bezprostředně neohrožuje — `.keystore`
> soubor sám v gitu nikdy nebyl — ale po tomhle zapojení už heslo bude žít i jako
> GitHub secret, takže je to přirozená příležitost ho provětrat.

## Jak to pak funguje

- Každý merge do `main`, který se dotkne `android/`, webových zdrojů nebo
  `package.json`, spustí `release-play-internal.yml`: sestaví `.aab`,
  `versionCode` nastaví na `1000 + číslo běhu workflow` (vždycky roste, nikdy se
  nepřekryje s ručním lokálním buildem) a nahraje ho do **interního** testovacího
  tracku jako **draft** — build se objeví v Play Console, ale testerům se
  nerozjede, dokud ho tam ručně nepotvrdíš tlačítkem "Review release". Je to
  bezpečný výchozí první krok (viz `auto-dev-pipeline` framework,
  `templates/google-play-publish.md`); jakmile pár buildů projde v pohodě, dá se
  `status: draft` v workflow souboru přepnout na `completed` pro okamžité
  nasazení testerům bez dalšího klikání.
- Dá se spustit i ručně (**Actions → Nahrát na Google Play → Run workflow**) s volbou
  tracku `internal` / `alpha` / `beta`.
- Z interního tracku appku do produkce povyšuješ **ručně** v Play Console — to je
  záměrně mimo dosah automatizace, stejně jako u každého jiného repa v tomhle účtu
  (viz `auto-dev-pipeline` framework, fáze 05: nasazení ano, produkce vždy člověk).
- Dokud účet neprojde Google požadovaným **uzavřeným testem (12 testerů, 14 dní
  nepřetržitě)**, produkční track zůstává v Play Console zamčený bez ohledu na CI —
  to je omezení na straně Google, ne něco, co tenhle workflow řeší.

# Nasazení: Doplnit sekci Přispívání do README

## Jak se projekt nasazuje
Hexabox je statická webová appka (`index.html` + JS soubory v kořeni) bez
vlastního build kroku pro web a bez napojeného hostingu/CI pro preview
nasazení (žádný Vercel/Netlify/GitHub Pages config v repu). Nativní
Android/iOS build (Capacitor) je samostatný proces popsaný v
`NATIVE_APP_README.md` a není touto změnou dotčen. Tato konkrétní změna je
čistě dokumentační (`README.md`) — nemá žádný "deployment" v klasickém
smyslu, jen merge do `main`.

## Pull Request
- URL: https://github.com/hrabto1/Hexabox/pull/2
- Preview/staging odkaz: žádný (repo nemá napojený preview deployment)

## Checklist před mergem (pro člověka)
- [ ] Zkontrolovat finální text `README.md` (zejména sekci Přispívání) —
      souhlasí tón a obsah s tím, co jsi chtěl.
- [ ] Ověřit, že odkaz na GitHub Issues v README ukazuje na správný
      repozitář (po případném přejmenování/přesunu repa aktualizovat).
- [ ] Zkontrolovat, že `README.md` nekoliduje s žádným plánovaným vlastním
      README (pokud jsi na něčem paralelně pracoval mimo tuto pipeline).

## Co sledovat po mergi
- [ ] Žádné sledování za běhu není potřeba — jde o statický dokumentační
      soubor bez runtime dopadu.
- [ ] Pokud se v budoucnu přidá web build/test pipeline, zvážit doplnění
      `test`/`lint` skriptu do `package.json`, aby fáze 04 dalších běhů
      pipeline mohla spustit reálnou regresní sadu (aktuálně žádná
      neexistuje).

// Regrese pro "Oprava: hromadění souběžných render loopů při přechodu mezi
// levely" (commit 8befdfb) - bez automatického testu by se tahle oprava dala
// příště tiše rozbít (např. refaktorem startGameWithDef), aniž by to cokoliv
// chytlo, protože projev je jen "appka postupně zpomaluje po více levelech",
// ne pád. Spusť: npm install jsdom --no-save && node tools/test-render-loop-guard.js
//
// jsdom nemá vlastní canvas 2D implementaci (potřebovala by nativní balíček
// `canvas`), takže CanvasRenderingContext2D je nahrazený obecným Proxy, co
// bezpečně no-opuje libovolnou metodu/vlastnost - stačí to, protože tenhle
// test nikdy nenechá doběhnout skutečný naplánovaný requestAnimationFrame
// callback (draw() by s falešným kontextem beztak nic smysluplného nenakreslil),
// jen počítá, kolikrát se renderLoop sám naplánuje.

const fs = require("fs");
const path = require("path");
const assert = require("node:assert/strict");
const { JSDOM } = require("jsdom");

const failures = [];
let passCount = 0;

function check(label, condition) {
  if (condition) {
    passCount += 1;
  } else {
    failures.push(label);
  }
}

function createMockContext() {
  const store = {};
  return new Proxy(store, {
    get(target, prop) {
      if (prop in target) return target[prop];
      if (prop === "createLinearGradient") return () => ({ addColorStop: () => {} });
      if (prop === "measureText") return () => ({ width: 10 });
      return () => {};
    },
    set(target, prop, value) {
      target[prop] = value;
      return true;
    }
  });
}

function loadApp() {
  const indexHtml = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const dom = new JSDOM(indexHtml, {
    url: "https://hexabox.test/",
    runScripts: "dangerously",
    pretendToBeVisual: true
  });
  const { window } = dom;

  window.HTMLCanvasElement.prototype.getContext = function () {
    return createMockContext();
  };

  // Jen volání renderLoop se počítají a nikdy se nezpětně nezavolají - to
  // simuluje "smyčka je pořád aktivní/čeká na další frame", přesně stav, kdy
  // uživatel klikne "Next" dřív, než stará smyčka sama doběhne. Jakékoliv JINÉ
  // použití requestAnimationFrame v appce (např. dvojitý RAF u loading overlaye
  // v goToEndlessLevel, co musí doběhnout, aby se vůbec vygeneroval level a
  // zavolal startGameWithDef) se dál skutečně provede přes setTimeout, jinak by
  // appka nikdy neprošla přes "načítání".
  let renderLoopScheduleCount = 0;
  window.requestAnimationFrame = function (callback) {
    if (callback && callback.name === "renderLoop") {
      renderLoopScheduleCount += 1;
      return 0;
    }
    setTimeout(() => callback(Date.now()), 0);
    return 0;
  };

  const errors = [];
  window.onerror = (msg) => errors.push(msg);

  for (const file of ["logic.js", "levelgen.js", "levels.js", "ads.js", "audio.js", "haptics.js", "app.js"]) {
    const scriptEl = window.document.createElement("script");
    scriptEl.textContent = fs.readFileSync(path.join(__dirname, "..", file), "utf8");
    window.document.body.appendChild(scriptEl);
  }

  return {
    dom,
    window,
    errors,
    getRenderLoopScheduleCount: () => renderLoopScheduleCount
  };
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const { window, errors, getRenderLoopScheduleCount } = loadApp();
  const doc = window.document;

  check("appka se načte bez JS chyby (s mockovaným canvas kontextem)", errors.length === 0);

  // startEndlessRun() -> goToEndlessLevel(1) plánuje přes dvojitý RAF
  // (loading overlay), teprve pak generuje level a volá startGameWithDef().
  // Počkáme na oba kroky než zkontrolujeme, že renderLoop naskočil přesně
  // jednou pro první spuštěný level.
  doc.getElementById("btnMenuEndless").dispatchEvent(new window.Event("click", { bubbles: true }));
  await wait(50);

  check("první spuštění levelu naplánuje přesně jeden renderLoop", getRenderLoopScheduleCount() === 1);
  check("appka po prvním levelu nehlásí JS chybu", errors.length === 0);

  // "Next" přímo z běžící hry (game pořád není null - renderLoop callback
  // nikdy sám neproběhl, protože RAF je zmockovaný a nic nevolá zpátky) -
  // tohle přesně je scénář z bug reportu. Bez opravy by startGameWithDef()
  // naplánoval DALŠÍ renderLoop navrch, aniž by ten první kdy skončil.
  doc.getElementById("btnNext").dispatchEvent(new window.Event("click", { bubbles: true }));
  await wait(50);

  check(
    `"Next" na běžící hru NEnaplánuje druhý souběžný renderLoop (počet zůstává 1, ne roste) - naměřeno ${getRenderLoopScheduleCount()}`,
    getRenderLoopScheduleCount() === 1
  );

  // Další "Next" o kolo později - musí to platit opakovaně, ne jen jednou.
  doc.getElementById("btnNext").dispatchEvent(new window.Event("click", { bubbles: true }));
  await wait(50);

  check(
    `třetí "Next" po sobě pořád drží jen 1 aktivní renderLoop (naměřeno ${getRenderLoopScheduleCount()})`,
    getRenderLoopScheduleCount() === 1
  );

  console.log(`PASS: ${passCount}, FAIL: ${failures.length}`);
  if (failures.length > 0) {
    failures.forEach((label) => console.error(`  ✗ ${label}`));
    process.exitCode = 1;
  } else {
    console.log("Všechny testy prošly.");
  }

  assert.strictEqual(failures.length, 0, `${failures.length} test(ů) selhalo`);
}

main().catch((err) => {
  console.error("FATAL:", err);
  process.exitCode = 1;
});

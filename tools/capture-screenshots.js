// One-off helper: drives a headless Chrome instance over the raw DevTools
// Protocol (no puppeteer dependency) to capture real, authentic in-game
// screenshots for the Play Store listing. Not part of the normal build —
// run manually with `node tools/capture-screenshots.js <url> <outDir>`.
"use strict";
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9333;
const URL = process.argv[2] || "http://localhost:8924/index.html";
const OUT = process.argv[3] || path.join(__dirname, "..", "store-assets", "screenshots");
// Play's phone-screenshot spec: 9:16, min 1080px on the short side. 432x768
// CSS px at a 2.5x scale is exactly 1080x1920, and 432 stays under #stage's
// 480px max-width so the game still renders edge-to-edge instead of sitting
// in letterbox gutters.
const VIEWPORT = { width: 432, height: 768, scale: 2.5 };
// Which campaign level to use for the gameplay shot — late enough to show a
// board with real structure, inside the range the seeded profile unlocks.
const GAMEPLAY_LEVEL = 26;
fs.mkdirSync(OUT, { recursive: true });

function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function openTab(url) {
  const res = await fetch("http://localhost:" + PORT + "/json/new?" + encodeURIComponent(url), { method: "PUT" });
  return res.json();
}

function connect(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    ws.addEventListener("open", () => resolve(ws));
    ws.addEventListener("error", reject);
  });
}

function send(ws, method, params) {
  return new Promise((resolve, reject) => {
    const id = Math.floor(Math.random() * 1e9);
    function onMsg(ev) {
      const msg = JSON.parse(ev.data);
      if (msg.id === id) {
        ws.removeEventListener("message", onMsg);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    }
    ws.addEventListener("message", onMsg);
    ws.send(JSON.stringify({ id: id, method: method, params: params || {} }));
  });
}

async function rectOf(ws, selector) {
  const res = await send(ws, "Runtime.evaluate", {
    expression: "(function(){var e=document.querySelector(" + JSON.stringify(selector) + ");if(!e)return null;var r=e.getBoundingClientRect();return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2});})()",
    returnByValue: true
  });
  if (!res.result.value) return null;
  return JSON.parse(res.result.value);
}

// The level grid renders one .level-card per level in order, so the card for
// level N is simply index N-1. The grid is an internal scroll container, so
// anything past the first few rows has to be scrolled into view before its
// rect means anything to Input.dispatchMouseEvent (which takes viewport, not
// document, coordinates — an unscrolled card reports a y below the fold and
// the synthesised click silently lands on nothing).
async function rectOfLevel(ws, id) {
  const res = await send(ws, "Runtime.evaluate", {
    expression: "(function(){var e=document.querySelectorAll('.level-card')[" + (id - 1) + "];" +
      "if(!e||e.disabled)return null;e.scrollIntoView({block:'center'});" +
      "var r=e.getBoundingClientRect();return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2});})()",
    returnByValue: true
  });
  if (!res.result.value) return null;
  await wait(400);
  return JSON.parse(res.result.value);
}

async function click(ws, x, y) {
  await send(ws, "Input.dispatchMouseEvent", { type: "mousePressed", x: x, y: y, button: "left", clickCount: 1 });
  await send(ws, "Input.dispatchMouseEvent", { type: "mouseReleased", x: x, y: y, button: "left", clickCount: 1 });
}

async function shot(ws, name) {
  const res = await send(ws, "Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(path.join(OUT, name), Buffer.from(res.data, "base64"));
  console.log("saved " + name);
}

// A brand-new profile shows an empty level grid and level 1 — a two-hex
// tutorial board — which undersells the game on a store listing. Seeding a
// realistically played-in profile first means every shot is still the real
// UI with real data, just not a first-launch one. Mirrors the schema in
// app.js: progress[id] = {stars, bestMoves} plus a _meta block.
function seedScript() {
  const progress = { _meta: { coins: 230, ownedSkins: ["default", "ruby", "sapphire", "emerald"], activeSkin: "default" } };
  for (let id = 1; id <= 27; id++) {
    progress[id] = { stars: id % 7 === 0 ? 2 : 3, bestMoves: 4 + (id % 9) };
  }
  return "localStorage.setItem('hexabox_progress_v2'," + JSON.stringify(JSON.stringify(progress)) + ")";
}

(async () => {
  // Play requires phone screenshots at a 9:16 (or 16:9) ratio and rejects
  // anything past 2:1, so the output has to be an exact 1080x1920 —
  // VIEWPORT CSS px at a 2x device scale factor. --window-size alone can't
  // guarantee that (headless Chrome quietly trims a few DIP off the window
  // for its own frame at some sizes), so the window is only a starting hint
  // and Emulation.setDeviceMetricsOverride below pins the real numbers.
  const chrome = spawn(CHROME, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars",
    "--remote-debugging-port=" + PORT,
    "--window-size=" + VIEWPORT.width + "," + VIEWPORT.height, "about:blank"
  ], { stdio: "ignore" });
  await wait(1200);

  try {
    const tab = await openTab(URL);
    const ws = await connect(tab.webSocketDebuggerUrl);
    await send(ws, "Page.enable");
    // mobile:false matters — index.html is a bare fragment with no <meta
    // name="viewport"> (it's shaped for the Artifact wrapper, which supplies
    // one), and in mobile mode Chrome falls back to a 980px layout viewport
    // scaled down to fit. That tripped the >=700px media query and rendered
    // the desktop "phone on a desk" mockup, shrunk, instead of the app.
    await send(ws, "Emulation.setDeviceMetricsOverride", {
      width: VIEWPORT.width, height: VIEWPORT.height,
      deviceScaleFactor: VIEWPORT.scale, mobile: false
    });
    await send(ws, "Runtime.evaluate", { expression: seedScript() });
    await send(ws, "Page.reload", { ignoreCache: false });
    await wait(1800);

    await shot(ws, "01-menu.png");

    var r = await rectOf(ws, "#btnMenuCampaign");
    await click(ws, r.x, r.y);
    await wait(500);
    await shot(ws, "02-campaign-select.png");

    r = (await rectOfLevel(ws, GAMEPLAY_LEVEL)) || (await rectOf(ws, ".level-card:not(.locked)"));
    if (r) { await click(ws, r.x, r.y); await wait(900); await shot(ws, "03-gameplay.png"); }

    r = await rectOf(ws, "#btnShop");
    if (r) {
      await send(ws, "Input.dispatchMouseEvent", { type: "mousePressed", x: r.x, y: r.y, button: "left", clickCount: 1 });
      await send(ws, "Input.dispatchMouseEvent", { type: "mouseReleased", x: r.x, y: r.y, button: "left", clickCount: 1 });
      await wait(500);
      await shot(ws, "04-shop.png");
    }

    ws.close();
  } finally {
    chrome.kill();
  }
})().catch((e) => { console.error(e); process.exit(1); });

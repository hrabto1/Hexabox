// Guards the "Hexabox" quick-play menu button (issue #3) against regressions:
// no JS framework/build step exists in this project (see package.json), so
// this is a plain Node script run via `npm test` instead of a test runner —
// see pipeline/issue-3/03-implementation.md for why.
"use strict";
var fs = require("fs");
var path = require("path");
var root = path.join(__dirname, "..");
var html = fs.readFileSync(path.join(root, "index.html"), "utf8");
var appJs = fs.readFileSync(path.join(root, "app.js"), "utf8");

var failures = [];

function check(name, condition) {
  if (condition) {
    console.log("PASS - " + name);
  } else {
    console.log("FAIL - " + name);
    failures.push(name);
  }
}

// AC1: a new menu item exists, distinguishable from the existing four.
var quickPlayButtonMatch = html.match(/<button[^>]*id="btnMenuQuickPlay"[\s\S]*?<\/button>/);
check(
  "menu has a new #btnMenuQuickPlay button labelled \"Hexabox\"",
  !!quickPlayButtonMatch && /Hexabox/.test(quickPlayButtonMatch[0])
);
check(
  "new button is visually distinguished (menu-btn--feature class)",
  !!quickPlayButtonMatch && /class="[^"]*\bmenu-btn--feature\b[^"]*"/.test(quickPlayButtonMatch[0])
);
check(
  "new button sits between Endless mód and Nastavení in menu order",
  /id="btnMenuEndless"[\s\S]*?id="btnMenuQuickPlay"[\s\S]*?id="btnMenuSettings"/.test(html)
);
check(
  "a visible hint paragraph explains the new button and is wired via aria-describedby",
  /aria-describedby="menuQuickPlayHint"/.test(html) &&
    /<p class="menu-quickplay-hint" id="menuQuickPlayHint">[^<]+<\/p>/.test(html)
);

// AC2: clicking it plays a real game — exactly the existing Endless entry
// point, never a new isEndless branch (see "Datová integrita" in
// 02-architecture.md: a new branch would corrupt localStorage progress).
check(
  "click handler calls the existing startEndlessRun (same as Endless mód), not a new branch",
  /document\.getElementById\("btnMenuQuickPlay"\)\.addEventListener\("click",\s*startEndlessRun\)/.test(appJs)
);
check(
  "no new game-start function was introduced for quick play",
  !/function\s+startQuickPlay|function\s+startHexaboxQuickPlay/.test(appJs)
);

// AC3: nothing here is gated behind a native-only / Capacitor-only check —
// the project is a static web app wrapped by Capacitor, not the other way
// round, so the new entry point must work identically in a plain browser.
check(
  "new button/handler has no Capacitor- or native-only guard",
  !/btnMenuQuickPlay[\s\S]{0,200}Capacitor/.test(html) && !/btnMenuQuickPlay[\s\S]{0,200}Capacitor/.test(appJs)
);

// AC4: no regression on the pre-existing menu buttons/handlers.
check(
  "existing #btnMenuCampaign -> showCampaignSelect wiring is unchanged",
  /document\.getElementById\("btnMenuCampaign"\)\.addEventListener\("click",\s*showCampaignSelect\)/.test(appJs)
);
check(
  "existing #btnMenuEndless -> startEndlessRun wiring is unchanged",
  /document\.getElementById\("btnMenuEndless"\)\.addEventListener\("click",\s*startEndlessRun\)/.test(appJs)
);
check(
  "existing #btnMenuSettings and #btnMenuQuit handlers are still present",
  /document\.getElementById\("btnMenuSettings"\)\.addEventListener\("click",/.test(appJs) &&
    /document\.getElementById\("btnMenuQuit"\)\.addEventListener\("click",/.test(appJs)
);

// AC5: visual integration — reuses existing menu/button classes (so it
// inherits the same mobile-width (#stage{max-width:480px}) flex layout as
// the other menu buttons) instead of introducing bespoke layout rules.
check(
  "new button reuses the existing .btn/.menu-btn classes (inherits menu layout/width rules)",
  !!quickPlayButtonMatch &&
    /class="[^"]*\bbtn\b[^"]*"/.test(quickPlayButtonMatch[0]) &&
    /class="[^"]*\bmenu-btn\b[^"]*"/.test(quickPlayButtonMatch[0])
);
check(
  "stylesheet defines the new .menu-btn--feature / .brand-hex--sm / .menu-quickplay-hint rules",
  /\.menu-btn--feature\{/.test(html) && /\.brand-hex--sm\{/.test(html) && /\.menu-quickplay-hint\{/.test(html)
);

if (failures.length) {
  console.log("\n" + failures.length + " check(s) failed.");
  process.exit(1);
}
console.log("\nAll checks passed.");

// HD marketing shots of the REAL Arrows build -> mothershipgames/assets/
import { createRequire } from "node:module";
const require = createRequire("F:/AI-MACHINE/projects/pluginforge-working/package.json");
const { chromium } = require("playwright");

const OUT = "F:/AI-MACHINE/projects/mothershipgames/assets";
const VW = 390, VH = 844;
const MATCH = 0.18;
const s = Math.pow(VW / 1080, 1 - MATCH) * Math.pow(VH / 1920, MATCH);
const cw = 1080 * s, ch = 1920 * s;
const at = (cx, cy) => ({ x: (VW - cw) / 2 + (cx + 540) * s, y: (VH - ch) / 2 + (960 - cy) * s });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: 3 });
await page.goto("http://127.0.0.1:8123/?unlock=60&seed=7", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForSelector("canvas", { timeout: 30000 });
await page.waitForTimeout(15000);

const click = async (cx, cy, wait = 1100) => { const p = at(cx, cy); await page.mouse.click(p.x, p.y); await page.waitForTimeout(wait); };
const shot = async (name) => {
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/${name}` });
  console.log("shot " + name);
};

// 1) LEVEL gameplay: PLAY -> LEVEL -> level 1
await click(0, 153);
await click(0, -195);
await click(-336, 360, 2600);
await shot("arrows-level.png");

// 2) tap a few arrows so the board shows mid-action, then shoot again
const world = (wx, wy) => {
  const aspect = VW / VH, ortho = Math.max(9.52, 4.4 / Math.max(0.3, aspect));
  return { x: VW / 2 + (wx / (ortho * aspect)) * (VW / 2), y: VH / 2 - (wy / ortho) * (VH / 2) };
};
for (const [wx, wy] of [[-2.4, -1.48], [-1.44, -0.52], [0, 0.44]]) {
  const p = world(wx, wy);
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(750);
}
await shot("arrows-action.png");

// 3) CLASSIC board: back -> PLAY -> CLASSIC
for (const [x, y] of [[32, 37], [46, 81], [37, 75]]) { await page.mouse.click(x, y); await page.waitForTimeout(700); }
await click(0, 153);
await click(0, 40, 2200);
await shot("arrows-classic.png");

await browser.close();
console.log("done");

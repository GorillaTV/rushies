import { chromium } from "playwright-core";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const URL = "http://localhost:5180/";

const errors = [];

const browser = await chromium.launch({ executablePath: EDGE, headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });

page.on("console", (m) => {
  if (m.type() === "error") errors.push("console.error: " + m.text());
});
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
page.on("response", (r) => {
  if (r.status() >= 400) errors.push(`HTTP ${r.status()}: ${r.url()}`);
});

await page.goto(URL, { waitUntil: "networkidle" });

// Wait for the Phaser game and the Menu scene to come up.
await page.waitForFunction(() => {
  const g = window.game;
  return g && g.scene && g.scene.isActive && g.scene.isActive("Menu");
}, { timeout: 15000 });

// Drive a full playthrough by starting scenes directly.
const steps = [
  ["Intro", () => { window.game.scene.getScene("Menu"); }],
];

async function startScene(key, data) {
  await page.evaluate(({ key, data }) => {
    const g = window.game;
    // Start a fresh game state path for deterministic testing.
    g.scene.start(key, data);
  }, { key, data });
  await page.waitForTimeout(800);
  const active = await page.evaluate((key) => window.game.scene.isActive(key), key);
  if (!active) errors.push(`scene ${key} did not become active`);
}

// New game flow: Menu -> Intro
await page.evaluate(() => {
  // Seed a new game so origin etc. exist.
  const g = window.game;
  g.scene.start("Intro");
});
await page.waitForTimeout(600);

await startScene("Map");
await startScene("Pan", { spotId: "misty-falls" });

// Simulate swirling in the pan to exercise erase + reveal + collect.
for (let i = 0; i < 30; i++) {
  const a = (i / 30) * Math.PI * 4;
  const x = 640 + Math.cos(a) * (40 + i * 4);
  const y = 380 + Math.sin(a) * (40 + i * 3);
  await page.mouse.move(640, 380);
  await page.mouse.down();
  await page.mouse.move(x, y, { steps: 3 });
  await page.mouse.up();
}
await page.waitForTimeout(500);

await startScene("Camp");
await startScene("Interstitial", { fact: { title: "Test", text: "Test fact." }, next: "Map" });
await startScene("ChapterEnd");

// Chapter 2: boot the mine, dismiss the opening modal, and dig a few times.
await startScene("Chapter2");
// Dismiss the "To work" modal button (centre, cy+140).
await page.mouse.click(640, 500);
await page.waitForTimeout(400);
for (let i = 0; i < 6; i++) {
  await page.mouse.click(200, 670); // Dig button
  await page.waitForTimeout(250);
}
// Exercise Pay Licence and End Day buttons.
await page.mouse.click(470, 670);
await page.waitForTimeout(300);

// Chapter 3: rally, build, oath, hold — just verify it boots and the intro modal works.
await startScene("Chapter3");
await page.mouse.click(640, 505); // dismiss intro modal ("Join the meeting")
await page.waitForTimeout(400);
// Tap the scattered diggers to rally them.
for (const p of [[150,470],[320,520],[470,560],[820,560],[980,510],[1140,470],[240,620],[1050,630]]) {
  await page.mouse.click(p[0], p[1]);
  await page.waitForTimeout(120);
}
await page.waitForTimeout(500);

// Ending cutscene boots.
await startScene("Ending");
await page.waitForTimeout(800);

await browser.close();

if (errors.length) {
  console.log("SMOKE TEST FAILED:\n" + errors.join("\n"));
  process.exit(1);
} else {
  console.log("SMOKE TEST PASSED: all scenes booted with no console/page errors.");
}

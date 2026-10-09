import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
mkdirSync(".tmp-preview", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
for (const [name, width, height] of [
  ["desktop", 1440, 1000],
  ["mobile", 390, 844],
]) {
  await page.setViewportSize({ width, height });
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `.tmp-preview/${name}-viewport.png` });
  for (const section of await page.locator("section").all()) {
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(120);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.screenshot({ path: `.tmp-preview/${name}.png`, fullPage: true });
  console.log(
    name,
    await page.evaluate(() => ({
      width: innerWidth,
      scroll: document.documentElement.scrollWidth,
      images: [...document.images]
        .filter((i) => i.getBoundingClientRect().top < innerHeight)
        .map((i) => ({
          src: i.getAttribute("alt"),
          loaded: i.complete && i.naturalWidth > 0,
        })),
    })),
  );
}
console.log("Browser errors:", errors);
await browser.close();

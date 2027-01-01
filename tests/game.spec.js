import { test, expect } from "@playwright/test";
import { getLessons } from "../src/curriculum.js";
import { defaultData } from "../src/storage.js";

const firstText = getLessons("tr-q", "tr")[0].text;
const readSave = (page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("keyword:v1")));

async function typeText(page, text) {
  for (const key of text) {
    if (key.charCodeAt(0) < 128) await page.keyboard.type(key);
    else await page.locator(".typing-input").dispatchEvent("keydown", { key });
  }
}

async function startFirst(page) {
  await page
    .getByRole("button", { name: "Maceraya başla", exact: true })
    .click();
  await expect(page.locator(".typing-input")).toBeFocused();
}

test("lesson completion unlocks the next chapter and survives reload", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.locator(".world-card").first().click();
  await expect(page.locator(".lesson-item").nth(1)).toBeDisabled();
  await page.locator(".lesson-item").first().click();
  await typeText(page, firstText);
  await expect(
    page.getByRole("heading", { name: "Harika bir adım daha!" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Sonraki bölüm" }),
  ).toBeVisible();
  let saved = await readSave(page);
  expect(saved.results["tr-q:tr:1"]).toMatchObject({ stars: 3, accuracy: 100 });
  expect(saved.history).toHaveLength(1);
  await page.getByRole("button", { name: "Sonraki bölüm" }).click();
  await expect(
    page.getByRole("heading", { name: "Yapraklara uzan" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Maceraya devam et" }),
  ).toBeVisible();
  await page.locator(".world-card").first().click();
  await expect(page.locator(".lesson-item").nth(1)).toBeEnabled();
  saved = await readSave(page);
  expect(saved.history).toHaveLength(1);
  expect(errors).toEqual([]);
});

test("wrong keys reduce accuracy without moving the cursor", async ({
  page,
}) => {
  await page.goto("/");
  await startFirst(page);
  await page.keyboard.type("z");
  await expect(page.locator(".type-text .typed")).toHaveCount(0);
  await expect(
    page.locator(".game-metrics > div").nth(1).locator("strong"),
  ).toHaveText("0%");
  await page.keyboard.type("zzzzzzzzz");
  await typeText(page, firstText);
  await expect(
    page.getByRole("heading", { name: "Bir kez daha deneyelim." }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Sonraki bölüm" })).toHaveCount(
    0,
  );
  const saved = await readSave(page);
  expect(saved.history[0].accuracy).toBe(
    Math.round((firstText.length / (firstText.length + 10)) * 100),
  );
  expect(saved.results["tr-q:tr:1"].stars).toBe(0);
  await page.reload();
  await page.locator(".world-card").first().click();
  await expect(page.locator(".lesson-item").nth(1)).toBeDisabled();
});

test("interface language, practice language, and keyboard layout are independent", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Ayarlar", exact: true }).click();
  let settings = page.getByRole("dialog");
  await settings.getByLabel("Arayüz dili").selectOption("en");
  await expect(
    settings.getByRole("heading", { name: "Make it your own." }),
  ).toBeVisible();
  await expect(settings.getByLabel("Practice language")).toHaveValue("tr");
  await expect(settings.getByLabel("Keyboard layout")).toHaveValue("tr-q");
  await settings.getByLabel("Practice language").selectOption("en");
  await settings.getByLabel("Keyboard layout").selectOption("tr-f");
  await settings.getByRole("button", { name: "Close", exact: true }).click();
  await page.reload();
  expect((await readSave(page)).settings).toMatchObject({
    uiLang: "en",
    textLang: "en",
    layout: "tr-f",
  });
  await page.getByRole("button", { name: "Start your adventure" }).click();
  await expect(page.getByRole("heading", { name: "Take root" })).toBeVisible();
  await expect(page.locator(".keyboard-caption")).toContainText("Türkçe F");
  const expected = getLessons("tr-f", "en")[0].text;
  const actual = await page.locator(".type-text span").allTextContents();
  expect(actual.join("").replaceAll("␣", " ")).toBe(expected);
  await page.reload();
  await page
    .getByRole("button", { name: "Free practice", exact: true })
    .click();
  await expect(page.locator(".sample-text")).toHaveText(
    getLessons("tr-f", "en")[10].text,
  );
  await page.getByRole("button", { name: "TR", exact: true }).click();
  await expect(page.locator(".sample-text")).toHaveText(
    getLessons("tr-f", "en")[10].text,
  );
  expect((await readSave(page)).settings).toMatchObject({
    uiLang: "tr",
    textLang: "en",
    layout: "tr-f",
  });
});

test("music preference and volume persist, and toggle controls playback", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const NativeAudio = window.Audio;
    window.__testAudio = [];
    window.Audio = class extends NativeAudio {
      constructor(...args) {
        super(...args);
        window.__testAudio.push(this);
      }
    };
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Müzik açık", exact: true }).click();
  expect((await readSave(page)).settings.music).toBe(false);
  expect(await page.evaluate(() => window.__testAudio[0].paused)).toBe(true);
  await page.getByRole("button", { name: "Müzik kapalı", exact: true }).click();
  await expect
    .poll(() => page.evaluate(() => window.__testAudio[0].paused))
    .toBe(false);
  await page.getByRole("button", { name: "Ayarlar", exact: true }).click();
  const settings = page.getByRole("dialog");
  await settings.getByLabel("Müzik seviyesi").fill("0.5");
  await expect
    .poll(() => page.evaluate(() => window.__testAudio[0].volume))
    .toBe(0.5);
  await settings.getByRole("switch", { name: "Müzik", exact: true }).click();
  await page.reload();
  expect((await readSave(page)).settings).toMatchObject({
    music: false,
    volume: 0.5,
  });
  expect(await page.evaluate(() => window.__testAudio[0].paused)).toBe(true);
});

test("pause excludes paused time from the saved result", async ({ page }) => {
  const clockTime = new Date("2030-01-01T12:00:00Z");
  await page.clock.install({ time: clockTime });
  await page.clock.pauseAt(new Date(clockTime.getTime() + 1000));
  await page.goto("/");
  await startFirst(page);
  await page.keyboard.type(firstText[0]);
  await page.clock.runFor(1500);
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("heading", { name: "Bir nefes molası." }),
  ).toBeVisible();
  await page.clock.fastForward(60000);
  await page.getByRole("button", { name: "Devam et", exact: true }).click();
  await page.clock.runFor(500);
  await typeText(page, firstText.slice(1));
  const saved = await readSave(page);
  expect(saved.history[0].duration).toBeGreaterThanOrEqual(2000);
  expect(saved.history[0].duration).toBeLessThan(2100);
});

test("backup exports progress and restores settings and unlocked chapters", async ({
  page,
}) => {
  await page.goto("/");
  await startFirst(page);
  await typeText(page, firstText);
  await expect(
    page.getByRole("heading", { name: "Harika bir adım daha!" }),
  ).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Ayarlar", exact: true }).click();
  const settings = page.getByRole("dialog");
  const downloadPromise = page.waitForEvent("download");
  await settings.getByRole("button", { name: "İlerlemeyi yedekle" }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  const backup = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  expect(backup.results["tr-q:tr:1"].stars).toBe(3);
  await page.evaluate(
    (data) => localStorage.setItem("keyword:v1", JSON.stringify(data)),
    defaultData(),
  );
  await page.reload();
  expect((await readSave(page)).history).toHaveLength(0);
  await page.getByRole("button", { name: "Ayarlar", exact: true }).click();
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "keyword-backup.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(backup)),
    });
  await expect(page.getByRole("status")).toContainText(
    "Yedeğin geri yüklendi.",
  );
  expect((await readSave(page)).results["tr-q:tr:1"].stars).toBe(3);
  expect((await readSave(page)).history).toHaveLength(1);
  await page.reload();
  expect((await readSave(page)).history).toHaveLength(1);
});

test("desktop and mobile layouts fit their viewport", async ({ page }) => {
  await page.goto("/");
  await page.screenshot({ path: "artifacts/desktop-home.png", fullPage: true });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await startFirst(page);
  await page.screenshot({
    path: "artifacts/desktop-lesson.png",
    fullPage: true,
  });
  await typeText(page, firstText.slice(0, 24));
  await expect(page.locator(".type-text .typed")).toHaveCount(24);
  await page.screenshot({
    path: "artifacts/desktop-lesson-progress.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.screenshot({ path: "artifacts/mobile-home.png", fullPage: true });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await startFirst(page);
  await page.screenshot({
    path: "artifacts/mobile-lesson.png",
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test.describe("mobile typing", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("touch keyboard completes a lesson and saves progress", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Maceraya başla", exact: true }).tap();
    const keyboard = page.locator(".touch-keyboard");
    await expect(keyboard).toBeVisible();
    for (const char of firstText) {
      await keyboard.getByRole("button", { name: char === " " ? "Boşluk" : char, exact: true }).tap();
    }
    await expect(page.getByRole("heading", { name: "Harika bir adım daha!" })).toBeVisible();
    expect((await readSave(page)).results["tr-q:tr:1"].accuracy).toBe(100);
  });
  test("native input advances exactly once and wrong input is counted", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Maceraya başla", exact: true }).tap();
    await page.locator(".typing-input").tap();
    await page.keyboard.insertText(firstText[0]);
    await expect(page.locator(".type-text .typed")).toHaveCount(1);
    await page.keyboard.insertText("z");
    await expect(page.locator(".type-text .typed")).toHaveCount(1);
    await expect(page.locator(".game-metrics > div").nth(1).locator("strong")).toHaveText("50%");
  });
});

import { test, expect } from "@playwright/test";
import { getLessons } from "../src/curriculum.js";
import { defaultData } from "../src/storage.js";
import { FREE_PLAY_WORLDS } from "../src/freePlay.js";

const levels = getLessons("tr-q", "tr");

async function play(page, id = 1) {
  const data = defaultData();
  data.settings.music = false;
  for (let i = 1; i < id; i++)
    data.results[`tr-q:tr:${i}`] = { accuracy: 100, wpm: 25, stars: 3 };
  await page.addInitScript(
    (value) => localStorage.setItem("keyword:v1", JSON.stringify(value)),
    data,
  );
  await page.goto("/");
  await page.locator(".hero-card .primary").click();
  const scene = page.locator(".race-canvas");
  await expect(scene).toHaveAttribute("data-world", levels[id - 1].worldId);
  await expect
    .poll(() =>
      scene.evaluate((c) => {
        const ctx = c.getContext("2d");
        const sample = ctx.getImageData(c.width >> 1, c.height >> 1, 1, 1).data;
        return sample[0] + sample[1] + sample[2] > 0;
      }),
    )
    .toBe(true);
  return scene;
}

async function fits(page) {
  const controls = page.locator(
    ".race-tools button, .race-canvas, .type-text, .touch-row, .keyboard",
  );
  await expect
    .poll(() =>
      controls.evaluateAll((elements) =>
        elements.every((el) => {
          const rect = el.getBoundingClientRect();
          return (
            rect.height > 0 &&
            rect.left >= -0.5 &&
            rect.top >= -0.5 &&
            rect.right <= innerWidth + 0.5 &&
            rect.bottom <= innerHeight + 0.5
          );
        }),
      ),
    )
    .toBe(true);
}

test("a mistake breaks a combo but keeps gems, best combo and progress", async ({
  page,
}) => {
  await play(page);
  const input = page.locator(".typing-input");
  await input.focus();
  await page.keyboard.insertText(levels[0].text.slice(0, 10));
  await expect(page.locator(".race-score .boost b")).toHaveText("10");
  await page.keyboard.type("z");
  await expect(page.locator(".race-score span:last-child b")).toHaveText("0");
  await expect(page.locator(".gem-count b")).toHaveText("2");
  await expect(page.locator(".typed")).toHaveCount(10);
  await page.keyboard.insertText(levels[0].text.slice(10));
  await expect(page.locator(".result-rewards")).toContainText("9 Kristal");
  const result = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("keyword:v1")).history.at(-1),
  );
  expect(result).toMatchObject({
    bestCombo: levels[0].text.length - 10,
    gems: 9,
  });
});

test("native fullscreen preserves input and exits on return to map", async ({
  page,
}) => {
  await play(page);
  await page.keyboard.type("a");
  await page.getByRole("button", { name: "Tam ekran", exact: true }).click();
  await expect(page.locator(".playing")).toHaveAttribute(
    "data-screen",
    "native",
  );
  await expect(page.locator(".typing-input")).toBeFocused();
  await page.keyboard.type(" s");
  await expect(page.locator(".typed")).toHaveCount(3);
  await page.evaluate(() => document.exitFullscreen());
  await expect(page.locator(".playing")).not.toHaveClass(/expanded/);
  await page.getByRole("button", { name: "Tam ekran", exact: true }).click();
  await expect(page.locator(".playing")).toHaveClass(/expanded/);
  await page.getByRole("button", { name: "Haritaya dön", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Haritaya dön" })
    .click();
  await expect(page.locator(".hero-card")).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => !!document.fullscreenElement))
    .toBe(false);
});

test("reduced motion draws a static course for each step and stops when paused", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    window.paintCount = 0;
    CanvasRenderingContext2D.prototype.drawImage = function (...args) {
      if (this.canvas.classList.contains("race-canvas")) window.paintCount++;
      return draw.apply(this, args);
    };
  });
  const scene = await play(page, 9);
  const pixels = () =>
    scene.evaluate((c) =>
      c
        .getContext("2d")
        .getImageData(0, 0, c.width, c.height)
        .data.filter((_, i) => i % 8192 === 0)
        .join(),
    );
  const start = await pixels();
  await page.keyboard.type("1");
  await expect.poll(pixels).not.toBe(start);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeVisible();
  const frames = await page.evaluate(() => window.paintCount);
  await page.waitForTimeout(180);
  expect(await page.evaluate(() => window.paintCount)).toBe(frames);
  expect(frames).toBeLessThan(6);
});

test.describe("touch and rotation", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 3,
  });
  test("denied fullscreen still offers a reversible focus mode, with live rotation and native keys", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Element.prototype.requestFullscreen = () =>
        Promise.reject(new Error("denied"));
    });
    await play(page, 5);
    await page.getByRole("button", { name: "Tam ekran", exact: true }).tap();
    await expect(page.locator(".playing")).toHaveAttribute(
      "data-screen",
      "viewport",
    );
    await page.locator(".touch-keyboard .expected").tap();
    await expect(page.locator(".typed")).toHaveCount(1);
    await fits(page);
    await page.setViewportSize({ width: 844, height: 390 });
    await fits(page);
    await page.getByRole("button", { name: "Cihaz klavyesi" }).tap();
    await expect(page.locator(".typing-input")).toBeFocused();
    await page.keyboard.insertText("ş");
    await expect(page.locator(".typed")).toHaveCount(2);
    await page.getByRole("button", { name: "Oyun klavyesi" }).tap();
    await expect(page.locator(".touch-keyboard")).toBeVisible();
    await page.getByRole("button", { name: "Tam ekrandan çık" }).tap();
    await expect(page.locator(".playing")).not.toHaveClass(/expanded/);
  });
  test("compact phones can type digits and switch back to letters", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await play(page, 9);
    const touch = page.locator(".touch-keyboard");
    await touch.getByText("123", { exact: true }).tap();
    await fits(page);
    await touch.getByText("1", { exact: true }).tap();
    await expect(page.locator(".typed")).toHaveCount(1);
    await touch.getByText("ABC", { exact: true }).tap();
    await page.setViewportSize({ width: 568, height: 320 });
    await fits(page);
  });
});

test("long Turkish text keeps the active key in view across chunks and resize", async ({
  page,
}) => {
  await play(page, 12);
  const text = levels[11].text;
  const input = page.locator(".typing-input");
  await page.setViewportSize({ width: 390, height: 680 });
  await page.keyboard.insertText(text.slice(0, 144));
  await expect(page.locator(".type-text .typed")).toHaveCount(144);
  const currentVisible = () =>
    page.locator(".type-text .current").evaluate((el) => {
      const box = el.parentElement.getBoundingClientRect(),
        key = el.getBoundingClientRect();
      return key.top >= box.top - 1 && key.bottom <= box.bottom + 1;
    });
  await expect.poll(currentVisible).toBe(true);
  await page.setViewportSize({ width: 1366, height: 768 });
  await expect.poll(currentVisible).toBe(true);
  await input.focus();
  await page.keyboard.insertText(text.slice(144));
  await expect(page.locator(".result-rewards")).toContainText(
    String(text.length),
  );
});

test("all free-play worlds are playable, unlocked, and preserve saved progress", async ({
  page,
}) => {
  const initial = defaultData();
  initial.settings.music = false;
  initial.settings.textLang = "en";
  initial.settings.layout = "en-q";
  initial.results["tr-q:tr:1"] = { stars: 3, wpm: 31, accuracy: 100 };
  initial.history.push({
    date: "2026-03-04",
    wpm: 31,
    accuracy: 100,
    lessonId: 1,
    stars: 3,
    duration: 45000,
    layout: "tr-q",
    textLang: "tr",
    worldId: "forest",
  });
  await page.addInitScript(
    (data) => localStorage.setItem("keyword:v1", JSON.stringify(data)),
    initial,
  );
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.getByRole("button", { name: "Serbest Oyun", exact: true }).click();
  await expect(page.locator(".free-game-card")).toHaveCount(6);

  for (const game of FREE_PLAY_WORLDS) {
    const card = page.getByRole("button", { name: new RegExp(game.title.tr) });
    await expect(card).toBeEnabled();
    await card.click();
    const scene = page.locator(".race-canvas");
    await expect(scene).toHaveAttribute("data-world", game.id);
    await expect
      .poll(() =>
        scene.evaluate((canvas) => {
          const pixel = canvas
            .getContext("2d")
            .getImageData(canvas.width >> 1, canvas.height >> 1, 1, 1).data;
          return pixel[0] + pixel[1] + pixel[2];
        }),
      )
      .toBeGreaterThan(0);
    await expect(page.locator(".race-title h1")).toHaveText(game.title.tr);
    await page.locator(".typing-input").focus();
    await page.keyboard.type(game.text.en, { delay: 10 });
    await expect(
      page.getByRole("heading", { name: "Harika bir adım daha!" }),
    ).toBeVisible();
    await expect(page.locator(".result-art canvas")).toHaveAttribute(
      "data-world",
      game.id,
    );
    await expect
      .poll(() =>
        page.evaluate(() => JSON.parse(localStorage.getItem("keyword:v1"))),
      )
      .toMatchObject({
        results: { "tr-q:tr:1": { stars: 3, wpm: 31, accuracy: 100 } },
      });
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            JSON.parse(localStorage.getItem("keyword:v1")).history.at(-1)
              ?.worldId,
        ),
      )
      .toBe(game.id);
    const saved = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("keyword:v1")),
    );
    expect(saved.history.at(-1)).toMatchObject({
      worldId: game.id,
      mode: "free-play",
      title: game.title.tr,
      accuracy: 100,
      bestCombo: game.text.en.length,
    });
    await page.locator(".result-actions .primary").click();
    await expect(page.locator(".free-game-card")).toHaveCount(6);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("keyword:v1")),
  );
  expect(saved.history).toHaveLength(7);
  expect(saved.results["tr-q:tr:1"]).toMatchObject({
    stars: 3,
    wpm: 31,
    accuracy: 100,
  });
  expect(errors).toEqual([]);
});

test("free play follows the selected English interface and practice language", async ({
  page,
}) => {
  const initial = defaultData();
  initial.settings.uiLang = "en";
  initial.settings.textLang = "en";
  initial.settings.layout = "en-q";
  initial.settings.music = false;
  await page.addInitScript(
    (data) => localStorage.setItem("keyword:v1", JSON.stringify(data)),
    initial,
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Free Play", exact: true }).click();
  await expect(page.locator(".free-game-card")).toHaveCount(6);
  await page.getByRole("button", { name: /Snow Adventure/ }).click();
  await expect(page.locator(".race-title h1")).toHaveText("Snow Adventure");
  await expect(page.locator(".race-canvas")).toHaveAttribute(
    "data-world",
    "snow",
  );
  await page.locator(".typing-input").focus();
  await page.keyboard.type("I glide");
  await expect(page.locator(".typed")).toHaveCount(7);
});

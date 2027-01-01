import test from "node:test";
import assert from "node:assert/strict";
import {
  KEYBOARDS,
  getLessons,
  fingerFor,
  keyHint,
  scoreResult,
} from "./curriculum.js";
import {
  STORAGE_KEY,
  defaultData,
  loadData,
  saveData,
  sanitizeData,
} from "./storage.js";
import { FREE_PLAY_WORLDS, getFreePlayGame } from "./freePlay.js";

test("accuracy thresholds use unrounded accuracy and WPM uses five characters", () => {
  assert.deepEqual(
    scoreResult({ correct: 250, attempts: 250, elapsedMs: 60_000 }),
    { wpm: 50, accuracy: 100, stars: 3 },
  );
  assert.equal(
    scoreResult({ correct: 85, attempts: 100, elapsedMs: 60_000 }).stars,
    1,
  );
  assert.equal(
    scoreResult({ correct: 92, attempts: 100, elapsedMs: 60_000 }).stars,
    2,
  );
  assert.equal(
    scoreResult({ correct: 98, attempts: 100, elapsedMs: 60_000 }).stars,
    3,
  );
  assert.equal(
    scoreResult({ correct: 979, attempts: 1000, elapsedMs: 60_000 }).stars,
    2,
  );
  assert.deepEqual(
    scoreResult({ correct: Infinity, attempts: NaN, elapsedMs: 0 }),
    { wpm: 0, accuracy: 0, stars: 0 },
  );
});

test("curriculum has a complete progression and independent text language", () => {
  for (const layout of Object.keys(KEYBOARDS)) {
    for (const language of ["tr", "en"]) {
      const lessons = getLessons(layout, language);
      assert.equal(lessons.length, 12);
      assert.equal(new Set(lessons.map((lesson) => lesson.id)).size, 12);
      assert.equal(
        lessons.filter((lesson) => lesson.worldId === "forest").length,
        4,
      );
      assert.equal(
        lessons.filter((lesson) => lesson.worldId === "ocean").length,
        4,
      );
      assert.equal(
        lessons.filter((lesson) => lesson.worldId === "space").length,
        4,
      );
      for (const lesson of lessons) {
        assert.ok(lesson.text.length >= 30);
        assert.ok(
          lesson.title.tr &&
            lesson.title.en &&
            lesson.focus.tr &&
            lesson.focus.en,
        );
      }
    }
  }
  assert.match(getLessons("tr-f", "en")[0].text, /^u i e a/);
  assert.match(getLessons("en-q", "tr")[4].text, /ışık/);
  assert.match(getLessons("tr-q", "en")[4].text, /ocean/);
});

test("six free-play worlds are unlocked games with complete bilingual typing runs", () => {
  assert.deepEqual(
    FREE_PLAY_WORLDS.map((world) => world.id),
    ["neon", "dinosaur", "pirate", "candy", "magic", "snow"],
  );
  for (const world of FREE_PLAY_WORLDS) {
    for (const language of ["tr", "en"]) {
      const game = getFreePlayGame(world.id, language);
      assert.equal(game.id, 0);
      assert.equal(game.mode, "free-play");
      assert.equal(game.worldId, world.id);
      assert.ok(game.title.tr && game.title.en);
      assert.ok(game.description.tr && game.description.en);
      assert.ok(game.focus.tr && game.focus.en);
      assert.ok(game.text.length > 150);
    }
  }
  assert.equal(getFreePlayGame("missing", "tr"), null);
});

test("physical finger guidance handles Turkish I, F layout, space and shifted symbols", () => {
  assert.equal(fingerFor("F", "tr-q"), 3);
  assert.equal(fingerFor("I", "tr-q"), 7);
  assert.equal(fingerFor("İ", "tr-q"), 9);
  assert.equal(fingerFor("f", "tr-f"), 0);
  assert.equal(fingerFor("t", "tr-f"), 6);
  assert.equal(fingerFor(" ", "en-q"), 5);
  assert.equal(fingerFor("!", "en-q"), 0);
  assert.equal(fingerFor("?", "en-q"), 9);
  assert.equal(fingerFor("🐦", "tr-q"), -1);
});

test("shifted punctuation follows verified Turkish Q/F and US physical layouts", () => {
  assert.deepEqual(keyHint("?", "tr-f"), {
    key: "/",
    shift: true,
    altGr: false,
    finger: 9,
  });
  assert.deepEqual(keyHint("?", "tr-q"), {
    key: "*",
    shift: true,
    altGr: false,
    finger: 9,
  });
  assert.equal(keyHint("(", "tr-q").key, "8");
  assert.equal(keyHint(")", "tr-f").key, "9");
  assert.equal(keyHint("+", "tr-q").key, "4");
  assert.equal(keyHint("+", "tr-f").shift, false);
  assert.equal(keyHint("'", "tr-f").key, "7");
  assert.equal(keyHint('"', "tr-q").finger, 0);
  assert.equal(keyHint('"', "tr-f").key, "2");
  assert.deepEqual(keyHint("@", "tr-q"), {
    key: "q",
    shift: false,
    altGr: true,
    finger: 0,
  });
  assert.equal(keyHint(":", "en-q").key, ";");
  assert.equal(keyHint(":", "tr-f").finger, 8);
  assert.equal(keyHint("ö", "en-q").key, null);
});

test("storage recovers individual valid settings and drops unsafe entries", () => {
  const data = sanitizeData(
    JSON.parse(
      '{"settings":{"uiLang":"en","textLang":"xx","layout":"tr-f","music":false,"volume":5},"results":{"__proto__":{"stars":3,"wpm":100,"accuracy":100},"tr-f:tr:1":{"stars":2,"wpm":20,"accuracy":95},"tr-f:tr:2":{"stars":3,"wpm":-5,"accuracy":100}},"history":[{"wpm":25,"accuracy":96,"date":"2026-01-01","layout":"tr-f","extra":"ignore"},{"wpm":"broken","accuracy":96}]}',
    ),
  );
  assert.deepEqual(data.settings, {
    uiLang: "en",
    textLang: "tr",
    layout: "tr-f",
    music: false,
    volume: 0.25,
  });
  assert.deepEqual(Object.keys(data.results), ["tr-f:tr:1"]);
  assert.equal(data.history.length, 1);
  assert.equal(data.history[0].date, "2026-01-01T00:00:00.000Z");
  assert.equal(data.history[0].extra, undefined);
  assert.equal({}.stars, undefined);
});

test("partial history has render-safe defaults and free practice survives reload", () => {
  const data = defaultData();
  data.settings.layout = "tr-f";
  data.settings.textLang = "en";
  data.history = [
    { wpm: 30, accuracy: 96, date: "2026-03-04", lessonId: 0 },
    {
      wpm: 40,
      accuracy: 98,
      timestamp: 1772582400000,
      lessonId: 9,
      layout: null,
      textLang: 7,
    },
    { wpm: 50, accuracy: 99, date: "nonsense" },
    { wpm: 50, accuracy: 99 },
    { wpm: 50, accuracy: 99, date: "2026-02-31" },
  ];
  const clean = sanitizeData(data);
  assert.equal(clean.history.length, 2);
  assert.equal(clean.history[0].lessonId, 0);
  assert.equal(clean.history[0].layout.toUpperCase(), "TR-F");
  assert.equal(clean.history[0].textLang.toUpperCase(), "EN");
  assert.equal(clean.history[0].duration, 0);
  assert.equal(clean.history[0].stars, 0);
  assert.equal(clean.history[1].worldId, "space");
  for (const entry of clean.history)
    assert.ok(Number.isFinite(new Date(entry.date).getTime()));
  assert.deepEqual(sanitizeData(clean), clean);
});

test("persistence survives reload and storage failures are contained", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const values = new Map();
  try {
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: {
        getItem: (key) => values.get(key) || null,
        setItem: (key, value) => values.set(key, value),
      },
    });
    const data = defaultData();
    data.settings.uiLang = "en";
    data.results["tr-q:tr:1"] = { stars: 3, wpm: 25, accuracy: 100 };
    assert.equal(saveData(data), true);
    assert.deepEqual(loadData(), data);
    values.set(STORAGE_KEY, "{broken");
    assert.deepEqual(loadData(), defaultData());
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      get() {
        throw new Error("Storage denied");
      },
    });
    assert.deepEqual(loadData(), defaultData());
    assert.equal(saveData(data), false);
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  }
});

test("history keeps valid rewards without requiring them on older records", () => {
  const date = "2026-01-01T09:00:00.000Z";
  const entry = { date, wpm: 35, accuracy: 98 };
  const { history } = sanitizeData({
    ...defaultData(),
    history: [
      entry,
      { ...entry, bestCombo: 14, gems: 9 },
      { ...entry, bestCombo: -1, gems: "bad" },
    ],
  });

  test("free-play history is retained without changing existing lesson progress", () => {
    const original = defaultData();
    original.settings.layout = "tr-f";
    original.results["tr-f:tr:1"] = { stars: 3, wpm: 31, accuracy: 100 };
    original.history = [
      {
        date: "2026-03-04",
        wpm: 42,
        accuracy: 98,
        lessonId: 0,
        worldId: "neon",
        mode: "free-play",
        title: "Neon Racing",
      },
    ];
    const restored = sanitizeData(original);
    assert.deepEqual(restored.results, original.results);
    assert.equal(restored.history[0].worldId, "neon");
    assert.equal(restored.history[0].mode, "free-play");
    assert.equal(restored.history[0].title, "Neon Racing");
    assert.equal(restored.settings.layout, "tr-f");
  });
  assert.equal(history.length, 3);
  assert.equal(history[0].bestCombo, undefined);
  assert.equal(history[1].bestCombo, 14);
  assert.equal(history[1].gems, 9);
  assert.equal(history[2].bestCombo, undefined);
  assert.equal(history[2].gems, undefined);
});

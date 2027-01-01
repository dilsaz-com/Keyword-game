export const STORAGE_KEY = "keyword:v1";

export function defaultData() {
  return {
    version: 1,
    settings: {
      uiLang: "tr",
      textLang: "tr",
      layout: "tr-q",
      music: true,
      volume: 0.25,
    },
    results: {},
    history: [],
    lastPlayed: null,
  };
}

const record = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);
const finiteIn = (value, min, max) =>
  typeof value === "number" &&
  Number.isFinite(value) &&
  value >= min &&
  value <= max;
const safeString = (value, length = 160) =>
  typeof value === "string" && value.length <= length;
const resultKey = /^(tr-q|tr-f|en-q):(tr|en):([1-9]|1[0-2])$/;
const HISTORY_WORLDS = new Set([
  "forest",
  "ocean",
  "space",
  "neon",
  "dinosaur",
  "pirate",
  "candy",
  "magic",
  "snow",
]);

function sanitizeMetric(value) {
  if (!record(value)) return null;
  if (
    !finiteIn(value.stars, 0, 3) ||
    !Number.isInteger(value.stars) ||
    !finiteIn(value.wpm, 0, 2000) ||
    !finiteIn(value.accuracy, 0, 100)
  )
    return null;
  return { stars: value.stars, wpm: value.wpm, accuracy: value.accuracy };
}

function normalizeDate(value) {
  if (typeof value === "string") {
    // Avoid permissive Date parsing of values such as "1" or "yesterday".
    const match = /^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/.exec(value);
    if (!match) return null;
    const [, year, month, day] = match.map(Number);
    const calendarDate = new Date(Date.UTC(year, month - 1, day));
    if (
      calendarDate.getUTCFullYear() !== year ||
      calendarDate.getUTCMonth() !== month - 1 ||
      calendarDate.getUTCDate() !== day
    )
      return null;
  } else if (!finiteIn(value, 0, 253402300799999)) return null;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.getTime() >= 0
    ? date.toISOString()
    : null;
}

function sanitizeHistory(value, settings) {
  if (
    !record(value) ||
    !finiteIn(value.wpm, 0, 2000) ||
    !finiteIn(value.accuracy, 0, 100)
  )
    return null;
  const date = normalizeDate(value.date) || normalizeDate(value.timestamp);
  if (!date) return null;
  const lessonId =
    Number.isInteger(value.lessonId) && finiteIn(value.lessonId, 0, 12)
      ? value.lessonId
      : 0;
  const clean = {
    wpm: value.wpm,
    accuracy: value.accuracy,
    date,
    lessonId,
    stars:
      Number.isInteger(value.stars) && finiteIn(value.stars, 0, 3)
        ? value.stars
        : 0,
    duration: finiteIn(value.duration, 0, 86400000)
      ? value.duration
      : finiteIn(value.elapsedMs, 0, 86400000)
        ? value.elapsedMs
        : 0,
    layout: ["tr-q", "tr-f", "en-q"].includes(value.layout)
      ? value.layout
      : settings.layout,
    textLang: ["tr", "en"].includes(value.textLang)
      ? value.textLang
      : settings.textLang,
    worldId: HISTORY_WORLDS.has(value.worldId)
      ? value.worldId
      : lessonId > 8
        ? "space"
        : lessonId > 4
          ? "ocean"
          : "forest",
  };
  const numbers = {
    elapsedMs: [0, 86400000],
    characters: [0, 100000],
    bestCombo: [0, 100000],
    gems: [0, 20000],
    correct: [0, 100000],
    attempts: [0, 100000],
  };
  for (const [key, [min, max]] of Object.entries(numbers))
    if (finiteIn(value[key], min, max)) clean[key] = value[key];
  for (const key of ["id", "mode", "title"])
    if (safeString(value[key])) clean[key] = value[key];
  return clean;
}

export function sanitizeData(value) {
  const clean = defaultData();
  if (!record(value)) return clean;
  if (record(value.settings)) {
    for (const key of ["uiLang", "textLang"])
      if (["tr", "en"].includes(value.settings[key]))
        clean.settings[key] = value.settings[key];
    if (["tr-q", "tr-f", "en-q"].includes(value.settings.layout))
      clean.settings.layout = value.settings.layout;
    if (typeof value.settings.music === "boolean")
      clean.settings.music = value.settings.music;
    if (finiteIn(value.settings.volume, 0, 1))
      clean.settings.volume = value.settings.volume;
  }
  if (record(value.results)) {
    for (const [key, result] of Object.entries(value.results)) {
      const metric = sanitizeMetric(result);
      if (resultKey.test(key) && metric) clean.results[key] = metric;
    }
  }
  if (Array.isArray(value.history))
    clean.history = value.history
      .slice(-200)
      .map((entry) => sanitizeHistory(entry, clean.settings))
      .filter(Boolean);
  if (finiteIn(value.lastPlayed, 1, 12) && Number.isInteger(value.lastPlayed))
    clean.lastPlayed = value.lastPlayed;
  else if (safeString(value.lastPlayed) && resultKey.test(value.lastPlayed))
    clean.lastPlayed = value.lastPlayed;
  return clean;
}

export function loadData() {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!raw || raw.length > 2_000_000) return defaultData();
    return sanitizeData(JSON.parse(raw));
  } catch {
    return defaultData();
  }
}

export function saveData(data) {
  try {
    if (!globalThis.localStorage) return false;
    globalThis.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(sanitizeData(data)),
    );
    return true;
  } catch {
    return false;
  }
}

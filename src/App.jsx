import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  Keyboard,
  BarChart3,
  BookOpen,
  Gamepad2,
  Settings,
  Volume2,
  VolumeX,
  Flame,
  Sparkles,
  Star,
  LockKeyhole,
  Play,
  Pause,
  RotateCcw,
  X,
  ShieldCheck,
  Leaf,
  Waves,
  Orbit,
  Download,
  Upload,
  Maximize,
  Minimize,
  Gem,
  Clock3,
  Target,
  Zap,
  Globe2,
  Music2,
  ExternalLink,
} from "lucide-react";
import Scene from "./scene/Scene.jsx";
import { EVERY } from "./scene/view.js";
import { useFullScreen } from "./useFullScreen.js";
import WorldArt from "./Art.jsx";
import { COPY } from "./copy.js";
import {
  WORLDS,
  getLessons,
  KEYBOARDS,
  fingerFor,
  keyHint,
  scoreResult,
} from "./curriculum.js";
import { loadData, saveData, sanitizeData } from "./storage.js";
import { FREE_PLAY_WORLDS, getFreePlayGame } from "./freePlay.js";

const WORLD_ICONS = {
  forest: Leaf,
  ocean: Waves,
  space: Orbit,
  neon: Zap,
  dinosaur: Leaf,
  pirate: Compass,
  candy: Sparkles,
  magic: Orbit,
  snow: Waves,
};
const FINGER_COLORS = [
  "#d6a48d",
  "#d9ba75",
  "#cad47d",
  "#85bdae",
  "#85bdae",
  "#85bdae",
  "#78aabb",
  "#a699c5",
  "#c195b2",
  "#d6a48d",
];
const localDay = (date = new Date()) =>
  new Date(date).toLocaleDateString("en-CA");
const secondsLabel = (ms) =>
  `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
const keyFor = (s, id) => `${s.layout}:${s.textLang}:${id}`;
const upper = (char, layout) =>
  char.toLocaleUpperCase(layout.startsWith("tr") ? "tr" : "en");
const lower = (char, layout) =>
  char.toLocaleLowerCase(layout.startsWith("tr") ? "tr" : "en");

function Stars({ count = 0, large = false }) {
  return (
    <span
      className={`stars ${large ? "large" : ""}`}
      aria-label={`${count} / 3`}
    >
      {[1, 2, 3].map((n) => (
        <Star
          key={n}
          size={large ? 44 : 14}
          fill={n <= count ? "currentColor" : "none"}
          className={n <= count ? "earned" : ""}
        />
      ))}
    </span>
  );
}
function ProgressRing({ value, size = 45 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className="progress-ring"
      aria-hidden="true"
    >
      <circle
        cx="24"
        cy="24"
        r="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        opacity=".12"
      />
      <circle
        cx="24"
        cy="24"
        r="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={`${Math.min(1, value) * 126} 126`}
        transform="rotate(-90 24 24)"
      />
      <path
        d="m17 24 5 5 10-11"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function VirtualKeyboard({ layout, expected, t }) {
  const rows = KEYBOARDS[layout];
  const hint = keyHint(expected || "", layout);
  const mapped = hint.key;
  const needsShift = hint.shift;
  const finger = hint.finger;
  return (
    <div className="keyboard-wrap">
      <div className="keyboard-caption">
        <span>
          <Keyboard size={15} />
          {layout === "tr-f"
            ? "Türkçe F"
            : layout === "tr-q"
              ? "Türkçe Q"
              : "English Q"}
        </span>
        <span className="finger-hint">
          {expected && (
            <>
              <i style={{ background: FINGER_COLORS[finger] }} />
              {hint.altGr ? "AltGr · " : needsShift ? `${t.shift} · ` : ""}
              {finger >= 0 ? t.fingers[finger] : t.press + " " + expected}
            </>
          )}
        </span>
      </div>
      <div className="keyboard" aria-label={t.keyboard}>
        {rows.map((row, ri) => (
          <div className={`key-row row-${ri}`} key={ri}>
            {ri === 1 && <span className="key key-wide control-key">Tab</span>}
            {ri === 2 && <span className="key key-caps control-key">Caps</span>}
            {ri === 3 && (
              <span
                className={`key key-shift control-key ${needsShift ? "shift-active" : ""}`}
              >
                Shift
              </span>
            )}
            {row.map((char, ci) => {
              const f = fingerFor(char, layout);
              return (
                <span
                  key={`${ri}-${ci}`}
                  className={`key ${mapped === char ? "key-active" : ""} ${["f", "j", "a", "k"].includes(char) ? "home-key" : ""}`}
                  style={{ "--finger": FINGER_COLORS[f] || FINGER_COLORS[6] }}
                >
                  {upper(char, layout)}
                </span>
              );
            })}
            {ri === 0 && <span className="key key-back control-key">⌫</span>}
            {ri === 2 && <span className="key key-enter control-key">↵</span>}
            {ri === 3 && (
              <span
                className={`key key-shift control-key ${needsShift ? "shift-active" : ""}`}
              >
                Shift
              </span>
            )}
          </div>
        ))}
        <div className="key-row">
          <span className="key control-key key-bottom">Ctrl</span>
          <span className="key control-key key-bottom">Alt</span>
          <span
            className={`key space-key ${expected === " " ? "key-active" : ""}`}
            style={{ "--finger": "#85bdae" }}
          >
            {t.space}
          </span>
          <span className="key control-key key-bottom">Alt</span>
          <span className="key control-key key-bottom">Ctrl</span>
        </div>
      </div>
      <div className="finger-legend">
        {[0, 1, 2, 3, 6, 7, 8, 9].map((f) => (
          <span key={f}>
            <i style={{ background: FINGER_COLORS[f] }} />
            {t.fingers[f]}
          </span>
        ))}
      </div>
    </div>
  );
}

const KeyboardGuide = React.memo(VirtualKeyboard);

function TouchKeyboard({ layout, lang, onType, expected, t }) {
  const [shift, setShift] = useState(false);
  const [symbols, setSymbols] = useState(false);
  const letters = KEYBOARDS[layout].slice(1);
  const extras = [
    Array.from("1234567890"),
    Array.from("!?.,:;-'"),
    Array.from('"/@#%&()'),
    Array.from("çğıiöşü"),
  ];
  const rows = symbols ? extras : letters;
  const shiftLayout = lang === "tr" ? "tr-q" : "en-q";
  const label = (c) => (shift ? upper(c, shiftLayout) : c);
  const base = lower(expected || "", shiftLayout);
  const needsSwitch = base !== " " && !rows.some((row) => row.includes(base));
  const press = (char) => {
    onType(char);
    setShift(false);
  };
  return (
    <div
      className="touch-keyboard"
      role="group"
      aria-label={t.touchKeys}
      onPointerDown={(e) => e.preventDefault()}
    >
      {rows.map((row, i) => (
        <div className="touch-row" key={i}>
          {row.map((char) => (
            <button
              type="button"
              key={char}
              className={label(char) === expected ? "expected" : ""}
              onClick={() => press(label(char))}
            >
              {label(char)}
            </button>
          ))}
        </div>
      ))}
      <div className="touch-row touch-controls">
        <button
          type="button"
          aria-label="Shift"
          className={!needsSwitch && label(base) !== expected ? "expected" : ""}
          aria-pressed={shift}
          onClick={() => setShift(!shift)}
        >
          ⇧
        </button>
        <button
          type="button"
          className={needsSwitch ? "expected" : ""}
          aria-pressed={symbols}
          onClick={() => setSymbols(!symbols)}
        >
          {symbols ? "ABC" : "123"}
        </button>
        <button
          type="button"
          className={`touch-space ${expected === " " ? "expected" : ""}`}
          onClick={() => press(" ")}
        >
          {t.space}
        </button>
      </div>
    </div>
  );
}

function ScreenButton({ screen, t, afterClick }) {
  const label = screen.mode ? t.exitScreen : t.enterScreen;
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={!!screen.mode}
      onClick={() => {
        screen.toggle();
        afterClick?.();
      }}
    >
      {screen.mode ? <Minimize size={19} /> : <Maximize size={19} />}
    </button>
  );
}

// Keep already typed and upcoming chunks stable even for long custom texts.
const TextChunk = React.memo(function TextChunk({
  chars,
  index,
  error,
  current,
}) {
  return chars.map((char, i) => (
    <span
      ref={i === index ? current : null}
      key={i}
      className={
        i < index
          ? "typed"
          : i === index
            ? `current ${error ? "error" : ""}`
            : "pending"
      }
    >
      {char === " " && i === index ? "␣" : char}
    </span>
  ));
});

const CHUNK_SIZE = 48;
function keepKeyVisible(key) {
  if (!key) return;
  const box = key.parentElement;
  if (
    key.offsetTop < box.scrollTop ||
    key.offsetTop + key.offsetHeight > box.scrollTop + box.clientHeight
  )
    box.scrollTop = key.offsetTop - 4;
}

function TypingGame({
  lesson,
  settings,
  t,
  onComplete,
  onExit,
  audioUnlock,
  screen,
  toggleMusic,
}) {
  const [cursor, setCursor] = useState(0),
    [combo, setCombo] = useState(0),
    [native, setNative] = useState(false),
    [attempts, setAttempts] = useState(0),
    [elapsed, setElapsed] = useState(0),
    [paused, setPaused] = useState(false),
    [error, setError] = useState(false),
    [caps, setCaps] = useState(false),
    [leave, setLeave] = useState(false);
  const input = useRef(null),
    state = useRef({
      cursor: 0,
      combo: 0,
      best: 0,
      attempts: 0,
      start: null,
      accum: 0,
      finished: false,
      paused: false,
    }),
    flash = useRef(null),
    current = useRef(null);
  const [touch] = useState(() => matchMedia("(any-pointer: coarse)").matches);
  const composing = useRef(false);
  const text = React.useMemo(() => Array.from(lesson.text), [lesson.text]);
  const chunks = React.useMemo(
    () =>
      Array.from({ length: Math.ceil(text.length / CHUNK_SIZE) }, (_, i) =>
        text.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE),
      ),
    [text],
  );
  const area = useRef(null);
  const focusKeys = () => {
    if (!touch || native) input.current?.focus({ preventScroll: true });
  };
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!touch || !viewport) return;
    function fit() {
      if (viewport.scale !== 1) return;
      area.current?.style.setProperty(
        "--visible-height",
        viewport.height + "px",
      );
      area.current?.style.setProperty(
        "--visible-top",
        viewport.offsetTop + "px",
      );
    }
    fit();
    viewport.addEventListener("resize", fit);
    viewport.addEventListener("scroll", fit);
    return () => {
      viewport.removeEventListener("resize", fit);
      viewport.removeEventListener("scroll", fit);
    };
  }, [touch]);
  const elapsedNow = () =>
    state.current.accum +
    (state.current.start === null
      ? 0
      : performance.now() - state.current.start);
  function pause() {
    if (state.current.finished || state.current.paused) return;
    if (touch) {
      input.current?.blur();
      setNative(false);
    }
    state.current.accum = elapsedNow();
    state.current.start = null;
    state.current.paused = true;
    setElapsed(state.current.accum);
    setPaused(true);
    audioUnlock(false);
  }
  function resume() {
    state.current.paused = false;
    if (state.current.cursor > 0 || state.current.attempts > 0)
      state.current.start = performance.now();
    setPaused(false);
    audioUnlock();
    if (!touch) input.current?.focus({ preventScroll: true });
  }
  function typeChar(char) {
    const s = state.current;
    if (s.finished || s.paused || leave) return;
    if (s.start === null) s.start = performance.now();
    s.attempts++;
    setAttempts(s.attempts);
    if (char === text[s.cursor]) {
      s.cursor++;
      s.combo++;
      s.best = Math.max(s.best, s.combo);
      setCombo(s.combo);
      setCursor(s.cursor);
      setError(false);
      if (s.cursor === text.length) {
        s.finished = true;
        const duration = Math.max(1000, elapsedNow());
        onComplete(
          {
            ...scoreResult({
              correct: text.length,
              attempts: s.attempts,
              elapsedMs: duration,
            }),
            duration,
            characters: text.length,
            bestCombo: s.best,
            gems: Math.floor(text.length / EVERY),
          },
          lesson,
        );
      }
    } else {
      s.combo = 0;
      setCombo(0);
      setError(true);
      clearTimeout(flash.current);
      flash.current = setTimeout(() => setError(false), 250);
    }
  }
  useEffect(() => {
    focusKeys();
    const tick = setInterval(() => {
      if (!state.current.finished && !state.current.paused)
        setElapsed(Math.floor(elapsedNow() / 1000) * 1000);
    }, 250);
    const hidden = () => {
      if (document.hidden) pause();
    };
    document.addEventListener("visibilitychange", hidden);
    return () => {
      clearInterval(tick);
      clearTimeout(flash.current);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, []);
  React.useLayoutEffect(
    () => keepKeyVisible(current.current),
    [cursor, native, screen.mode],
  );
  useEffect(() => {
    const observer = new ResizeObserver(() => keepKeyVisible(current.current));
    observer.observe(current.current.parentElement);
    return () => observer.disconnect();
  }, []);
  const live = scoreResult({
    correct: cursor,
    attempts,
    elapsedMs: Math.max(1000, elapsed),
  });
  function handleKey(e) {
    if (e.key === "Escape" && !screen.mode) {
      e.preventDefault();
      pause();
      return;
    }
    if (e.getModifierState) setCaps(e.getModifierState("CapsLock"));
    if (
      (e.ctrlKey || e.metaKey || e.altKey) &&
      !e.getModifierState?.("AltGraph")
    )
      return;
    if (e.isComposing || composing.current || e.keyCode === 229) return;
    if (e.key === "Backspace") {
      e.preventDefault();
      return;
    }
    if (Array.from(e.key).length === 1) {
      e.preventDefault();
      typeChar(e.key);
    }
  }
  // Touchscreen laptops can switch from tapping to physical keys mid-run.
  useEffect(() => {
    if (!touch) return;
    function hardware(event) {
      if (event.target !== document.body || state.current.paused) return;
      handleKey(event);
    }
    window.addEventListener("keydown", hardware);
    return () => window.removeEventListener("keydown", hardware);
  });
  const gems = Math.floor(cursor / EVERY);
  const worldName =
    [...WORLDS, ...FREE_PLAY_WORLDS].find((w) => w.id === lesson.worldId)
      ?.name?.[settings.uiLang] || lesson.title[settings.uiLang];
  return (
    <div
      ref={area}
      className={`game-page theme-${lesson.worldId} ${native ? "native-keys" : ""}`}
    >
      <section className="course" aria-label={worldName}>
        <Scene
          world={lesson.worldId}
          cursor={cursor}
          total={text.length}
          combo={combo}
          paused={paused}
        />
        <div className="race-tools" onMouseDown={(e) => e.preventDefault()}>
          <button
            type="button"
            aria-label={t.back}
            title={t.back}
            onClick={() => {
              pause();
              setLeave(true);
            }}
          >
            <ArrowLeft size={20} />
          </button>
          <div className="race-title">
            <span>
              {lesson.id
                ? `${worldName}  ·  ${String(lesson.id).padStart(2, "0")}`
                : t.freeLabel}
            </span>
            <h1>{lesson.title[settings.uiLang]}</h1>
          </div>
          <button
            type="button"
            aria-label={settings.music ? t.musicOn : t.musicOff}
            onClick={() => {
              toggleMusic();
              focusKeys();
            }}
          >
            {settings.music ? <Volume2 size={19} /> : <VolumeX size={19} />}
          </button>
          <ScreenButton screen={screen} t={t} afterClick={focusKeys} />
          <button
            type="button"
            aria-label={t.pause}
            title={t.pause}
            onClick={pause}
          >
            <Pause size={19} />
          </button>
        </div>
        <div className="race-score">
          <span className="gem-count" title={t.gems}>
            <Gem size={19} />
            <b key={gems}>{gems}</b> / {Math.floor(text.length / EVERY)}
          </span>
          <span className={combo >= 10 ? "boost" : ""}>
            <Flame size={19} />
            {t.combo} <b>{combo}</b>
          </span>
        </div>
      </section>
      <div className="race-panel">
        <div className="game-metrics">
          <div>
            <span>{t.speed}</span>
            <strong>
              {live.wpm}
              <small>{t.wpm}</small>
            </strong>
          </div>
          <div>
            <span>{t.accuracy}</span>
            <strong>
              {attempts ? live.accuracy : 100}
              <small>%</small>
            </strong>
          </div>
          <div>
            <span>{t.time}</span>
            <strong>{secondsLabel(elapsed)}</strong>
          </div>
          <div>
            <span>{t.completed}</span>
            <strong>
              {Math.round((cursor / text.length) * 100)}
              <small>%</small>
            </strong>
          </div>
        </div>
        <div
          className={`typing-surface ${error ? "wrong" : ""}`}
          onClick={() => input.current?.focus()}
        >
          <div className="typing-status">
            <span className="live-dot" />
            <span>
              {error
                ? t.tryKey
                : attempts
                  ? lesson.description[settings.uiLang]
                  : t.collect}
            </span>
            {touch && (
              <button
                type="button"
                className="native-toggle"
                onMouseDown={(e) => e.preventDefault()}
                aria-pressed={native}
                aria-label={native ? t.touchKeys : t.nativeKeys}
                title={native ? t.touchKeys : t.nativeKeys}
                onClick={(e) => {
                  e.stopPropagation();
                  if (native) {
                    input.current?.blur();
                    setNative(false);
                  } else input.current?.focus();
                }}
              >
                <Keyboard size={17} />
                {native ? t.touchKeys : t.nativeKeys}
              </button>
            )}
            {caps && <span className="caps-alert">{t.caps}</span>}
          </div>
          <div className="type-text" aria-hidden="true">
            {chunks.map((chars, i) => (
              <TextChunk
                key={i}
                chars={chars}
                current={current}
                index={Math.min(
                  chars.length,
                  Math.max(-1, cursor - i * CHUNK_SIZE),
                )}
                error={error && i === Math.floor(cursor / CHUNK_SIZE)}
              />
            ))}
          </div>
          <textarea
            ref={input}
            className="typing-input"
            aria-label={t.ready}
            aria-description={text.slice(cursor, cursor + 30).join("")}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            inputMode="text"
            spellCheck={false}
            onKeyDown={handleKey}
            onPaste={(e) => e.preventDefault()}
            onDrop={(e) => e.preventDefault()}
            onCompositionStart={() => {
              composing.current = true;
            }}
            onCompositionEnd={(e) => {
              composing.current = false;
              for (const c of (e.data || e.target.value).normalize("NFC"))
                typeChar(c);
              e.target.value = "";
            }}
            onChange={(e) => {
              if (composing.current || e.nativeEvent.isComposing) return;
              const value = e.target.value;
              e.target.value = "";
              if (
                [
                  "insertFromPaste",
                  "insertFromDrop",
                  "insertReplacementText",
                ].includes(e.nativeEvent.inputType)
              )
                return;
              for (const c of value.normalize("NFC")) typeChar(c);
            }}
            onFocus={() => {
              if (touch) setNative(true);
            }}
            onBlur={(e) => {
              if (touch) setNative(false);
              if (
                !e.relatedTarget?.closest?.(".race-tools") &&
                !touch &&
                !document.hidden &&
                !state.current.finished &&
                !state.current.paused
              )
                pause();
            }}
            tabIndex={0}
          />
          <div className="typing-progress">
            <i style={{ width: `${(cursor / text.length) * 100}%` }} />
          </div>
        </div>
        {touch ? (
          !native && (
            <TouchKeyboard
              layout={settings.layout}
              lang={settings.textLang}
              t={t}
              expected={text[cursor]}
              onType={typeChar}
            />
          )
        ) : (
          <div className="game-keyboard-hint">
            <KeyboardGuide
              layout={settings.layout}
              expected={text[cursor]}
              t={t}
            />
          </div>
        )}
      </div>
      {paused && !leave && (
        <div className="modal-overlay game-modal">
          <div className="modal small centered" role="dialog" aria-modal="true">
            <button
              className="modal-close icon-button"
              onClick={resume}
              aria-label={t.close}
            >
              <X size={20} />
            </button>
            <span className="modal-emblem">
              <Pause size={28} />
            </span>
            <h2>{t.paused}</h2>
            <button className="button primary" onClick={resume}>
              <Play size={16} />
              {t.resumeGame}
            </button>
            <button className="text-button" onClick={() => setLeave(true)}>
              {t.back}
            </button>
          </div>
        </div>
      )}
      {leave && (
        <div className="modal-overlay">
          <div className="modal small centered" role="dialog" aria-modal="true">
            <h2>{t.leave}</h2>
            <p>{t.leaveText}</p>
            <button
              className="button primary"
              onClick={() => {
                setLeave(false);
                resume();
              }}
            >
              {t.stay}
            </button>
            <button className="text-button" onClick={onExit}>
              {t.yesLeave}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [data, setData] = useState(loadData),
    [page, setPage] = useState("adventure"),
    [settingsOpen, setSettingsOpen] = useState(false),
    [worldOpen, setWorldOpen] = useState(null),
    [activeLesson, setActiveLesson] = useState(null),
    [result, setResult] = useState(null),
    [toast, setToast] = useState(""),
    [privacy, setPrivacy] = useState(false),
    [custom, setCustom] = useState(""),
    [useCustom, setUseCustom] = useState(false),
    [audioStarted, setAudioStarted] = useState(false);
  const screen = useFullScreen(!!activeLesson);
  const audio = useRef(null),
    toastTimer = useRef(null),
    fileInput = useRef(null),
    dataRef = useRef(data);
  const s = data.settings,
    t = COPY[s.uiLang],
    lessons = getLessons(s.layout, s.textLang);
  const finished = lessons.filter(
      (l) => data.results[keyFor(s, l.id)]?.stars > 0,
    ),
    totalStars = lessons.reduce(
      (n, l) => n + (data.results[keyFor(s, l.id)]?.stars || 0),
      0,
    ),
    nextLesson =
      lessons.find((l) => !data.results[keyFor(s, l.id)]?.stars) || lessons[0];
  const todayHistory = data.history.filter(
      (h) => localDay(h.date) === localDay(),
    ),
    dailyTime = todayHistory.reduce((n, h) => n + (h.duration || 0), 0),
    dailyPct = Math.min(100, (dailyTime / 300000) * 100);
  const world = activeLesson?.worldId || worldOpen || nextLesson.worldId;
  const musicWorld =
    {
      neon: "space",
      dinosaur: "forest",
      pirate: "ocean",
      candy: "forest",
      magic: "space",
      snow: "ocean",
    }[world] || world;
  function notify(message) {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 4500);
  }
  function update(fn) {
    const next = fn(dataRef.current);
    dataRef.current = next;
    setData(next);
    if (!saveData(next)) notify(t.storageError);
  }
  const setSetting = (key, value) =>
    update((old) => ({ ...old, settings: { ...old.settings, [key]: value } }));
  useEffect(() => {
    document.documentElement.lang = s.uiLang;
    document.title = `KEYWORD — ${t.tagline}`;
  }, [s.uiLang]);
  useEffect(() => {
    const onKey = (e) => {
      const modal = document.querySelector(".modal-overlay .modal");
      if (!modal) return;
      if (e.key === "Escape") {
        if (settingsOpen) setSettingsOpen(false);
        else if (worldOpen) setWorldOpen(null);
        else if (privacy) setPrivacy(false);
        return;
      }
      if (e.key !== "Tab") return;
      const focusable = [
        ...modal.querySelectorAll(
          'button:not(:disabled),select,input:not([hidden]),textarea,[tabindex="0"]',
        ),
      ].filter((el) => el.getClientRects().length);
      const first = focusable[0],
        last = focusable.at(-1);
      if (!first) return;
      if (
        !modal.contains(document.activeElement) ||
        (e.shiftKey && document.activeElement === first)
      ) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [settingsOpen, worldOpen, privacy]);
  useEffect(() => {
    if (!settingsOpen && !worldOpen && !privacy) return;
    const previous = document.activeElement;
    const modal = document.querySelector(".modal-overlay .modal");
    modal?.querySelector("button,select,input")?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [settingsOpen, worldOpen, privacy]);
  useEffect(() => {
    if (!audio.current) {
      audio.current = new Audio();
      audio.current.loop = true;
      audio.current.preload = "none";
    }
    const a = audio.current;
    const src = `/audio/${musicWorld}.mp3`;
    if (a.getAttribute("src") !== src) {
      a.src = src;
      a.load();
    }
    a.volume = s.volume;
    if (s.music && audioStarted && !document.hidden && !result)
      a.play().catch(() => {});
    else a.pause();
  }, [musicWorld, s.music, s.volume, audioStarted, result]);
  useEffect(() => {
    const change = () => {
      if (document.hidden) audio.current?.pause();
      else if (s.music && audioStarted && !result && !activeLesson)
        audio.current?.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", change);
    return () => document.removeEventListener("visibilitychange", change);
  }, [s.music, audioStarted, result, activeLesson]);
  useEffect(
    () => () => {
      clearTimeout(toastTimer.current);
      audio.current?.pause();
    },
    [],
  );
  function unlockAudio(shouldPlay = true) {
    setAudioStarted(shouldPlay);
    if (!shouldPlay) {
      audio.current?.pause();
      return;
    }
    if (s.music && audio.current) audio.current.play().catch(() => {});
  }
  function toggleMusic() {
    if (s.music) {
      setSetting("music", false);
    } else {
      setSetting("music", true);
      setAudioStarted(true);
      if (audio.current) audio.current.play().catch(() => notify(t.musicError));
    }
  }
  function startLesson(lesson) {
    setWorldOpen(null);
    setResult(null);
    setActiveLesson({ ...lesson, returnPage: lesson.returnPage || page });
    unlockAudio();
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function leaveLesson() {
    setActiveLesson(null);
    setResult(null);
    setPage(activeLesson?.returnPage || "adventure");
  }
  function goPage(next) {
    if (activeLesson) return;
    setPage(next);
    setWorldOpen(null);
    setResult(null);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function complete(metrics, completedLesson = activeLesson) {
    const now = new Date().toISOString();
    update((old) => {
      const next = {
        ...old,
        lastPlayed: completedLesson.id
          ? keyFor(s, completedLesson.id)
          : old.lastPlayed,
        history: [
          ...old.history,
          {
            ...metrics,
            date: now,
            lessonId: completedLesson.id || 0,
            worldId: completedLesson.worldId,
            mode:
              completedLesson.mode ||
              (completedLesson.id ? "lesson" : "practice"),
            title: completedLesson.title[s.uiLang],
            layout: s.layout,
            textLang: s.textLang,
          },
        ].slice(-200),
      };
      if (completedLesson.id) {
        const key = keyFor(s, completedLesson.id),
          previous = old.results[key];
        next.results = {
          ...old.results,
          [key]: {
            stars: Math.max(previous?.stars || 0, metrics.stars),
            wpm: Math.max(previous?.wpm || 0, metrics.wpm),
            accuracy: Math.max(previous?.accuracy || 0, metrics.accuracy),
          },
        };
      }
      return next;
    });
    setResult(metrics);
  }
  function exportBackup() {
    const blob = new Blob([JSON.stringify(dataRef.current, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = `keyword-backup-${localDay()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(t.exported);
  }
  async function importBackup(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      if (file.size > 2_000_000) throw new Error();
      const imported = JSON.parse(await file.text());
      if (
        imported.version !== 1 ||
        !imported.settings ||
        !imported.results ||
        !Array.isArray(imported.history)
      )
        throw new Error();
      const checked = sanitizeData(imported);
      update(() => checked);
      notify(COPY[checked.settings.uiLang].imported);
    } catch {
      notify(t.invalidBackup);
    }
  }
  const unlocked = (id) => id === 1 || !!data.results[keyFor(s, id - 1)]?.stars;
  const worldTitle = (id) => {
    const world = [...WORLDS, ...FREE_PLAY_WORLDS].find((w) => w.id === id);
    return (world?.name || world?.title)?.[s.uiLang];
  };
  let streak = 0;
  const days = new Set(data.history.map((h) => localDay(h.date)));
  const day = new Date();
  if (!days.has(localDay(day))) day.setDate(day.getDate() - 1);
  while (days.has(localDay(day))) {
    streak++;
    day.setDate(day.getDate() - 1);
  }

  return (
    <div
      className={`app-shell${activeLesson ? " playing" : ""}${screen.mode ? " expanded" : ""}`}
      data-screen={screen.mode || undefined}
    >
      <aside className="sidebar">
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            goPage("adventure");
          }}
        >
          <span className="brand-key">
            K<span>↵</span>
          </span>
          <span>
            KEYWORD<span className="brand-dot">.</span>
          </span>
        </a>
        <p className="brand-tagline">{t.tagline}</p>
        <div className="nav-section-label">
          {s.uiLang === "tr" ? "KEŞFET" : "EXPLORE"}
        </div>
        <nav>
          {[
            ["adventure", Compass, t.adventure],
            ["free-play", Gamepad2, t.freePlay],
            ["practice", Keyboard, t.practice],
            ["stats", BarChart3, t.stats],
            ["guide", BookOpen, t.guide],
          ].map(([id, Icon, label]) => (
            <button
              key={id}
              className={`nav-button ${page === id && !activeLesson ? "selected" : ""}`}
              onClick={() => goPage(id)}
              aria-label={label}
              disabled={!!activeLesson}
            >
              <Icon size={19} />
              <span>{label}</span>
              {id === "adventure" && <i />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="streak-card">
            <div className="streak-icon">
              <Flame size={22} />
            </div>
            <div>
              <span>{t.streak}</span>
              <strong>
                {streak} <small>{t.days}</small>
              </strong>
            </div>
            <span className="streak-spark">✦</span>
          </div>
          <button
            className="nav-button settings-link"
            aria-label={t.settings}
            onClick={() => setSettingsOpen(true)}
            disabled={!!activeLesson}
          >
            <Settings size={18} />
            {t.settings}
          </button>
          <div className="sidebar-local">
            <ShieldCheck size={15} />
            <span>
              {t.local}
              <small>{t.savedNotice}</small>
            </span>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <span>KEYWORD</span>
            <ChevronRight size={13} />
            {activeLesson
              ? activeLesson.mode === "free-play"
                ? t.freePlay
                : activeLesson.id
                  ? worldTitle(activeLesson.worldId)
                  : t.freeLabel
              : page === "free-play"
                ? t.freePlay
                : t[page]}
          </div>
          <div className="topbar-actions">
            <div className="language-switch" aria-label={t.uiLanguage}>
              {["tr", "en"].map((l) => (
                <button
                  key={l}
                  onClick={() => setSetting("uiLang", l)}
                  className={s.uiLang === l ? "active" : ""}
                  aria-pressed={s.uiLang === l}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
            <label className="layout-select">
              <Keyboard size={15} />
              <select
                value={s.layout}
                disabled={!!activeLesson}
                onChange={(e) => setSetting("layout", e.target.value)}
                aria-label={t.keyboard}
              >
                <option value="tr-q">Türkçe Q</option>
                <option value="tr-f">Türkçe F</option>
                <option value="en-q">English Q</option>
              </select>
              <ChevronDown size={12} />
            </label>
            <button
              className={`music-button ${s.music ? "enabled" : ""}`}
              onClick={toggleMusic}
              title={s.music ? t.musicOn : t.musicOff}
              aria-label={s.music ? t.musicOn : t.musicOff}
            >
              {s.music ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <span className="topbar-divider" />
            <div className="profile-badge" title={t.explorer}>
              G<span />
            </div>
          </div>
        </header>
        <main>
          {activeLesson ? (
            result ? (
              <div className={`result-page theme-${activeLesson.worldId}`}>
                <div className="result-art">
                  <Scene world={activeLesson.worldId} preview="result" />
                </div>
                <div className="race-tools result-screen">
                  <ScreenButton screen={screen} t={t} />
                </div>
                <div className="result-content">
                  <span className="eyebrow">
                    {result.stars ? t.earned : t.lesson}
                  </span>
                  <Stars count={result.stars} large />
                  <h1>{result.stars ? t.finishTitle : t.retryTitle}</h1>
                  <p>{result.stars ? t.finishCopy : t.retryCopy}</p>
                  <div className="result-rewards">
                    <span>
                      <Gem size={17} />
                      {result.gems} {t.gems}
                    </span>
                    <span>
                      <Flame size={17} />
                      {t.bestCombo} {result.bestCombo}
                    </span>
                  </div>
                  <div className="result-metrics">
                    <div>
                      <Zap size={18} />
                      <strong>
                        {result.wpm}
                        <small>{t.wpm}</small>
                      </strong>
                      <span>{t.speed}</span>
                    </div>
                    <div>
                      <Target size={18} />
                      <strong>
                        {result.accuracy}
                        <small>%</small>
                      </strong>
                      <span>{t.accuracy}</span>
                    </div>
                    <div>
                      <Clock3 size={18} />
                      <strong>{secondsLabel(result.duration)}</strong>
                      <span>{t.time}</span>
                    </div>
                  </div>
                  <div className="result-actions">
                    {result.stars > 0 &&
                    activeLesson.id &&
                    activeLesson.id < 12 ? (
                      <button
                        className="button primary"
                        onClick={() =>
                          startLesson(
                            lessons.find((l) => l.id === activeLesson.id + 1),
                          )
                        }
                      >
                        {t.next}
                        <ArrowRight size={17} />
                      </button>
                    ) : (
                      <button className="button primary" onClick={leaveLesson}>
                        {t.back}
                        <ArrowRight size={17} />
                      </button>
                    )}
                    <button
                      className="button secondary"
                      onClick={() => {
                        setResult(null);
                        setActiveLesson({ ...activeLesson });
                        unlockAudio();
                      }}
                    >
                      <RotateCcw size={16} />
                      {t.restart}
                    </button>
                  </div>
                  <button className="text-button" onClick={leaveLesson}>
                    {t.back}
                  </button>
                  <p className="saved-inline">
                    <ShieldCheck size={14} />
                    {t.saved}
                  </p>
                </div>
              </div>
            ) : (
              <TypingGame
                key={`${activeLesson.id}-${activeLesson.text}`}
                lesson={activeLesson}
                settings={s}
                t={t}
                onComplete={complete}
                onExit={leaveLesson}
                screen={screen}
                toggleMusic={toggleMusic}
                audioUnlock={unlockAudio}
              />
            )
          ) : page === "adventure" ? (
            <>
              <section className="welcome-section">
                <div className="welcome-heading">
                  <div>
                    <div className="eyebrow welcome-eyebrow">
                      <span />
                      {t.greeting}
                    </div>
                    <h1>
                      {s.uiLang === "tr"
                        ? "Biraz pratik, çokça keşif."
                        : "A little practice. A lot to discover."}
                    </h1>
                  </div>
                  <span className="small-pill">
                    <Sparkles size={13} />
                    {t.beginner}
                  </span>
                </div>
                <div className="hero-grid">
                  <div className="hero-card">
                    <Scene world={nextLesson.worldId} preview="hero" />
                    <div className="hero-shade" />
                    <div className="hero-content">
                      <span className="hero-label">
                        <span>✦</span>
                        {s.uiLang === "tr"
                          ? "3B KLAVYE MACERASI"
                          : "3D TYPING ADVENTURE"}
                      </span>
                      <h2>
                        {t.headline.split("\n").map((line, i) => (
                          <React.Fragment key={i}>
                            {line}
                            {i === 0 && <br />}
                          </React.Fragment>
                        ))}
                      </h2>
                      <p>{t.intro.replace("\n", " ")}</p>
                      <button
                        className="button primary"
                        onClick={() => startLesson(nextLesson)}
                      >
                        {finished.length ? t.resume : t.continue}
                        <ArrowRight size={17} />
                      </button>
                      <span className="hero-note">
                        <Check size={12} />
                        {t.noAccount}
                      </span>
                    </div>
                    <div className="hero-coordinate">
                      0{1 + Math.floor((nextLesson.id - 1) / 4)} / 03{" "}
                      <span>—</span> {worldTitle(nextLesson.worldId)}
                    </div>
                  </div>
                  <div className="daily-card">
                    <div className="eyebrow">
                      <span className="little-sun">☀</span>
                      {t.daily}
                    </div>
                    <div className="daily-illustration">
                      <div className="orbit one" />
                      <div className="orbit two" />
                      <div className="key-cube">
                        <Keyboard size={39} strokeWidth={1.3} />
                        <span>+1</span>
                      </div>
                      <span className="spark a">✦</span>
                      <span className="spark b">✧</span>
                      <span className="spark c">·</span>
                    </div>
                    <h3>{dailyPct === 100 ? t.dailyDone : t.dailyTitle}</h3>
                    <p>{t.dailyCopy}</p>
                    <div className="daily-progress-label">
                      <span>
                        <strong>
                          {Math.min(5, Math.floor(dailyTime / 60000))}
                        </strong>{" "}
                        / 5 {t.minutes}
                      </span>
                      <span>{Math.round(dailyPct)}%</span>
                    </div>
                    <div className="progress-bar">
                      <i style={{ width: `${dailyPct}%` }} />
                    </div>
                    <div className="daily-days">
                      {(s.uiLang === "tr"
                        ? ["P", "S", "Ç", "P", "C", "C", "P"]
                        : ["M", "T", "W", "T", "F", "S", "S"]
                      ).map((label, i) => {
                        const date = new Date();
                        date.setDate(
                          date.getDate() - ((date.getDay() + 6) % 7) + i,
                        );
                        const active = days.has(localDay(date));
                        return (
                          <span
                            key={i}
                            className={`${active ? "done" : ""} ${localDay(date) === localDay() ? "today" : ""}`}
                            title={date.toLocaleDateString(s.uiLang)}
                          >
                            {active ? <Check size={12} /> : label}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>
              <section className="worlds-section">
                <div className="section-heading">
                  <div>
                    <h2>
                      {t.journey}
                      <span className="heading-dot">✦</span>
                    </h2>
                    <p>{t.journeySub}</p>
                  </div>
                  <span className="muted-label">{t.allWorlds}</span>
                </div>
                <div className="world-grid">
                  {WORLDS.map((w, i) => {
                    const Icon = WORLD_ICONS[w.id],
                      done = lessons.filter(
                        (l) =>
                          l.worldId === w.id &&
                          data.results[keyFor(s, l.id)]?.stars,
                      ).length,
                      available = unlocked(i * 4 + 1);
                    return (
                      <button
                        key={w.id}
                        className={`world-card theme-${w.id}`}
                        onClick={() => setWorldOpen(w.id)}
                      >
                        <div className="world-image">
                          <Scene world={w.id} preview="card" />
                          <span
                            className={`world-tag ${!available ? "is-locked" : ""}`}
                          >
                            {available ? (
                              <Icon size={12} />
                            ) : (
                              <LockKeyhole size={11} />
                            )}{" "}
                            {t[`${w.id}Tag`]}
                          </span>
                          <span className="world-number">0{i + 1}</span>
                        </div>
                        <div className="world-info">
                          <div className="world-title">
                            <h3>{w.name[s.uiLang]}</h3>
                            <span className="world-arrow">
                              <ArrowRight size={17} />
                            </span>
                          </div>
                          <p>{t[`${w.id}Desc`]}</p>
                          <div className="world-footer">
                            <span>
                              {done} / 4 {t.chapters}
                            </span>
                            <div className="chapter-segments">
                              {[1, 2, 3, 4].map((n) => (
                                <i
                                  key={n}
                                  className={n <= done ? "done" : ""}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
              <section className="tip-strip">
                <div className="tip-icon">
                  <Leaf size={21} />
                </div>
                <div>
                  <h3>{t.tipTitle}</h3>
                  <p>
                    {s.layout === "tr-f"
                      ? s.uiLang === "tr"
                        ? "İşaret parmaklarını A ve K tuşlarına yerleştir. Kendi hızında, düzenli çalış."
                        : "Rest your index fingers on A and K. Practice steadily, at your own pace."
                      : t.tip}
                  </p>
                </div>
                <button onClick={() => goPage("guide")} aria-label={t.guide}>
                  <ArrowRight size={19} />
                </button>
              </section>
            </>
          ) : page === "practice" ? (
            <div className="content-page">
              <div className="eyebrow">
                <Keyboard size={15} />
                {t.practice}
              </div>
              <h1>{t.freeTitle}</h1>
              <p className="page-description">{t.freeIntro}</p>
              <div className="practice-panel panel">
                <div className="tab-buttons">
                  <button
                    className={!useCustom ? "active" : ""}
                    onClick={() => setUseCustom(false)}
                  >
                    {t.sample}
                  </button>
                  <button
                    className={useCustom ? "active" : ""}
                    onClick={() => setUseCustom(true)}
                  >
                    {t.custom}
                  </button>
                </div>
                <div className="practice-controls">
                  <label>
                    {t.textLanguage}
                    <select
                      value={s.textLang}
                      onChange={(e) => setSetting("textLang", e.target.value)}
                    >
                      <option value="tr">Türkçe</option>
                      <option value="en">English</option>
                    </select>
                  </label>
                  <label>
                    {t.keyboard}
                    <select
                      value={s.layout}
                      onChange={(e) => setSetting("layout", e.target.value)}
                    >
                      <option value="tr-q">Türkçe Q</option>
                      <option value="tr-f">Türkçe F</option>
                      <option value="en-q">English Q</option>
                    </select>
                  </label>
                </div>
                {useCustom ? (
                  <>
                    <textarea
                      className="custom-text"
                      value={custom}
                      maxLength={2000}
                      onChange={(e) => setCustom(e.target.value)}
                      placeholder={t.customPlaceholder}
                      aria-label={t.custom}
                    />
                    <div className="custom-hint">
                      <span>{t.customHint}</span>
                      <span>{custom.length} / 2000</span>
                    </div>
                  </>
                ) : (
                  <div className="sample-text">{lessons[10].text}</div>
                )}
                <p className="field-note">{t.keyboardNote}</p>
                <button
                  className="button primary"
                  disabled={useCustom && custom.trim().length < 10}
                  onClick={() =>
                    startLesson({
                      id: 0,
                      worldId: "forest",
                      title: {
                        tr: "Kendi ritminde",
                        en: "Find your own rhythm",
                      },
                      description: {
                        tr: "Rahatla, parmaklarına güven ve yazmaya başla.",
                        en: "Relax, trust your fingers, and start typing.",
                      },
                      text: useCustom
                        ? custom.trim().replace(/\s+/g, " ")
                        : lessons[10].text,
                    })
                  }
                >
                  {t.startPractice}
                  <ArrowRight size={17} />
                </button>
              </div>
              <div className="practice-tip">
                <ShieldCheck size={17} />
                {t.localDetail}
              </div>
            </div>
          ) : page === "free-play" ? (
            <div className="content-page free-play-page">
              <div className="eyebrow">
                <Gamepad2 size={15} />
                {t.freePlay}
              </div>
              <h1>{t.freePlay}</h1>
              <p className="page-description">{t.freePlayIntro}</p>
              <section className="free-play-grid" aria-label={t.freePlay}>
                {FREE_PLAY_WORLDS.map((game, index) => {
                  const Icon = WORLD_ICONS[game.id];
                  return (
                    <button
                      type="button"
                      key={game.id}
                      className={`free-game-card world-card theme-${game.id}`}
                      aria-label={`${game.title[s.uiLang]} · ${t.freeUnlocked}`}
                      onClick={() =>
                        startLesson(getFreePlayGame(game.id, s.textLang))
                      }
                    >
                      <div className="world-image">
                        <Scene world={game.id} preview="card" />
                        <span className="world-tag">
                          <Icon size={12} />
                          {t.freeUnlocked}
                        </span>
                        <span className="world-number">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <div className="world-info">
                        <div className="world-title">
                          <h3>{game.title[s.uiLang]}</h3>
                          <span className="world-arrow">
                            <ArrowRight size={17} />
                          </span>
                        </div>
                        <p>{game.description[s.uiLang]}</p>
                        <div className="world-footer">
                          <span>{game.focus[s.uiLang]}</span>
                          <span className="free-game-start">
                            {t.start}
                            <Play size={12} />
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </section>
            </div>
          ) : page === "stats" ? (
            <div className="content-page">
              <div className="eyebrow">
                <BarChart3 size={15} />
                {t.stats}
              </div>
              <h1>{t.statsTitle}</h1>
              <p className="page-description">{t.statsIntro}</p>
              <div className="stats-grid">
                {[
                  [
                    Zap,
                    t.bestSpeed,
                    Math.max(0, ...data.history.map((h) => h.wpm)),
                    t.wpm,
                  ],
                  [
                    Target,
                    t.avgAccuracy,
                    data.history.length
                      ? Math.round(
                          data.history.reduce((n, h) => n + h.accuracy, 0) /
                            data.history.length,
                        )
                      : 0,
                    "%",
                  ],
                  [
                    Clock3,
                    t.totalTime,
                    Math.floor(
                      data.history.reduce((n, h) => n + (h.duration || 0), 0) /
                        60000,
                    ),
                    t.minutes,
                  ],
                  [Star, t.totalStars, totalStars, "/ 36"],
                ].map(([Icon, label, value, unit]) => (
                  <div className="stat-card panel" key={label}>
                    <Icon size={20} />
                    <span>{label}</span>
                    <strong>
                      {value}
                      <small>{unit}</small>
                    </strong>
                  </div>
                ))}
              </div>
              {data.history.length > 0 ? (
                <>
                  <div className="panel chart-panel">
                    <h3>{t.lastRuns}</h3>
                    <div className="history-chart">
                      {data.history.slice(-10).map((h, i) => (
                        <div className="chart-column" key={i}>
                          <span>{h.wpm}</span>
                          <i
                            style={{
                              height: `${Math.max(4, (h.wpm / Math.max(...data.history.slice(-10).map((x) => x.wpm), 1)) * 130)}px`,
                            }}
                          />
                          <small>{i + 1}</small>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="panel history-panel">
                    <h3>{t.recent}</h3>
                    <div className="table-scroll">
                      <table>
                        <thead>
                          <tr>
                            <th>{t.date}</th>
                            <th>{t.lesson}</th>
                            <th>{t.speed}</th>
                            <th>{t.accuracy}</th>
                            <th>{t.result}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.history
                            .slice(-10)
                            .reverse()
                            .map((h, i) => (
                              <tr key={i}>
                                <td>
                                  {new Date(h.date).toLocaleDateString(
                                    s.uiLang,
                                    { day: "numeric", month: "short" },
                                  )}
                                </td>
                                <td>
                                  {h.mode === "free-play" && h.title
                                    ? h.title
                                    : h.lessonId
                                      ? `${t.lesson} ${h.lessonId}`
                                      : t.freeLabel}
                                  <small>
                                    {h.layout.toUpperCase()} ·{" "}
                                    {h.textLang.toUpperCase()}
                                  </small>
                                </td>
                                <td>
                                  {h.wpm} <small>{t.wpm}</small>
                                </td>
                                <td>{h.accuracy}%</td>
                                <td>
                                  <Stars count={h.stars} />
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              ) : (
                <div className="empty-state panel">
                  <span className="modal-emblem">
                    <BarChart3 size={28} />
                  </span>
                  <h3>{t.noResults}</h3>
                  <p>{t.empty}</p>
                  <button
                    className="button primary"
                    onClick={() => startLesson(nextLesson)}
                  >
                    {t.continue}
                    <ArrowRight size={17} />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="content-page guide-page">
              <div className="eyebrow">
                <BookOpen size={15} />
                {t.guide}
              </div>
              <h1>{t.guideTitle}</h1>
              <p className="page-description">{t.guideIntro}</p>
              <div className="guide-grid">
                {[1, 2, 3, 4].map((n) => (
                  <div className="panel guide-card" key={n}>
                    <span className="guide-number">0{n}</span>
                    <h3>{t[`guide${n}`]}</h3>
                    <p>{t[`guide${n}Text`]}</p>
                  </div>
                ))}
              </div>
              <div className="panel guide-keyboard">
                <VirtualKeyboard
                  layout={s.layout}
                  expected={s.layout === "tr-f" ? "a" : "f"}
                  t={t}
                />
              </div>
              <button
                className="button primary"
                onClick={() => startLesson(nextLesson)}
              >
                {t.continue}
                <ArrowRight size={17} />
              </button>
            </div>
          )}
          {!activeLesson && (
            <footer className="page-footer">
              <span>
                <ShieldCheck size={13} />
                {t.saved}
              </span>
              <button onClick={() => setPrivacy(true)}>
                {t.privacy}
                <ExternalLink size={11} />
              </button>
              <span className="footer-motto">{t.footer}</span>
            </footer>
          )}
        </main>
      </div>
      {worldOpen && !activeLesson && (
        <div
          className="modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setWorldOpen(null);
          }}
        >
          <div
            className={`modal world-modal theme-${worldOpen}`}
            role="dialog"
            aria-modal="true"
            aria-label={worldTitle(worldOpen)}
          >
            <div className="world-modal-art">
              <WorldArt world={worldOpen} id="modal" />
              <button
                className="modal-close icon-button"
                onClick={() => setWorldOpen(null)}
                aria-label={t.close}
              >
                <X size={20} />
              </button>
              <div>
                <span className="eyebrow">
                  0{WORLDS.findIndex((w) => w.id === worldOpen) + 1} · KEYWORD
                </span>
                <h2>{worldTitle(worldOpen)}</h2>
              </div>
            </div>
            <div className="world-modal-content">
              <p>{t.lessonHint}</p>
              <div className="lesson-list">
                {lessons
                  .filter((l) => l.worldId === worldOpen)
                  .map((l) => {
                    const done = data.results[keyFor(s, l.id)],
                      canPlay = unlocked(l.id);
                    return (
                      <button
                        key={l.id}
                        className={`lesson-item ${canPlay ? "" : "locked"}`}
                        disabled={!canPlay}
                        onClick={() => startLesson(l)}
                      >
                        <span
                          className={`lesson-badge ${done?.stars ? "done" : ""}`}
                        >
                          {done?.stars ? (
                            <Check size={18} />
                          ) : canPlay ? (
                            String(l.id).padStart(2, "0")
                          ) : (
                            <LockKeyhole size={16} />
                          )}
                        </span>
                        <span className="lesson-item-text">
                          <strong>{l.title[s.uiLang]}</strong>
                          <small>{l.focus[s.uiLang]}</small>
                        </span>
                        <span className="lesson-item-end">
                          {done?.stars ? (
                            <Stars count={done.stars} />
                          ) : (
                            <span>
                              {l.targetWpm} {t.wpm}
                            </span>
                          )}
                          {canPlay && <ChevronRight size={16} />}
                        </span>
                      </button>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      )}
      {settingsOpen && (
        <div
          className="modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSettingsOpen(false);
          }}
        >
          <div
            className="modal settings-modal"
            role="dialog"
            aria-modal="true"
            aria-label={t.settings}
          >
            <button
              className="modal-close icon-button"
              onClick={() => setSettingsOpen(false)}
              aria-label={t.close}
            >
              <X size={20} />
            </button>
            <span className="eyebrow">
              <Settings size={14} />
              {t.settings}
            </span>
            <h2>
              {s.uiLang === "tr" ? "Tam senin ritminde." : "Make it your own."}
            </h2>
            <div className="settings-fields">
              {[
                [
                  "uiLang",
                  t.uiLanguage,
                  [
                    ["tr", "Türkçe"],
                    ["en", "English"],
                  ],
                ],
                [
                  "textLang",
                  t.textLanguage,
                  [
                    ["tr", "Türkçe"],
                    ["en", "English"],
                  ],
                ],
                [
                  "layout",
                  t.keyboard,
                  [
                    ["tr-q", "Türkçe Q"],
                    ["tr-f", "Türkçe F"],
                    ["en-q", "English Q"],
                  ],
                ],
              ].map(([key, label, options]) => (
                <label className="setting-row" key={key}>
                  <span>{label}</span>
                  <select
                    value={s[key]}
                    onChange={(e) => setSetting(key, e.target.value)}
                  >
                    {options.map(([value, name]) => (
                      <option value={value} key={value}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <p className="field-note">{t.keyboardNote}</p>
              <div className="setting-row">
                <span>
                  <Music2 size={16} />
                  {t.music}
                </span>
                <button
                  className={`toggle ${s.music ? "on" : ""}`}
                  onClick={toggleMusic}
                  role="switch"
                  aria-checked={s.music}
                  aria-label={t.music}
                >
                  <i />
                </button>
              </div>
              <label className="setting-row">
                <span>{t.volume}</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={s.volume}
                  onChange={(e) => setSetting("volume", Number(e.target.value))}
                />
              </label>
            </div>
            <div className="backup-box">
              <h3>
                <ShieldCheck size={17} />
                {t.backupTitle}
              </h3>
              <p>{t.backupDesc}</p>
              <div>
                <button className="button secondary" onClick={exportBackup}>
                  <Download size={15} />
                  {t.export}
                </button>
                <button
                  className="text-button"
                  onClick={() => fileInput.current?.click()}
                >
                  <Upload size={15} />
                  {t.import}
                </button>
              </div>
              <input
                ref={fileInput}
                hidden
                type="file"
                accept="application/json,.json"
                onChange={importBackup}
              />
            </div>
          </div>
        </div>
      )}
      {privacy && (
        <div className="modal-overlay">
          <div
            className="modal small"
            role="dialog"
            aria-modal="true"
            aria-label={t.privacy}
          >
            <button
              className="modal-close icon-button"
              onClick={() => setPrivacy(false)}
              aria-label={t.close}
            >
              <X size={20} />
            </button>
            <span className="modal-emblem">
              <ShieldCheck size={25} />
            </span>
            <h2>{t.privacy}</h2>
            <p className="privacy-copy">{t.privacyText}</p>
          </div>
        </div>
      )}
      {toast && (
        <div className="toast" role="status">
          <ShieldCheck size={17} />
          {toast}
          <button onClick={() => setToast("")} aria-label={t.close}>
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}

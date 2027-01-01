import { useEffect, useState } from "react";

const current = () =>
  document.fullscreenElement || document.webkitFullscreenElement;

async function exitNative() {
  if (current() !== document.documentElement) return;
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  try {
    await exit?.call(document);
  } catch {
    /* Browser already left full screen. */
  }
}

// Request from the click handler only. On platforms without element
// fullscreen (or when a frame denies it), expand into the visible viewport.
export function useFullScreen(playing) {
  const [mode, setMode] = useState("");
  useEffect(() => {
    const change = () =>
      setMode(current() === document.documentElement ? "native" : "");
    document.addEventListener("fullscreenchange", change);
    document.addEventListener("webkitfullscreenchange", change);
    return () => {
      document.removeEventListener("fullscreenchange", change);
      document.removeEventListener("webkitfullscreenchange", change);
    };
  }, []);
  useEffect(() => {
    if (!playing && mode) {
      setMode("");
      exitNative();
    }
  }, [playing, mode]);
  useEffect(() => {
    if (mode !== "viewport") return;
    const escape = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setMode("");
      }
    };
    document.addEventListener("keydown", escape, true);
    return () => document.removeEventListener("keydown", escape, true);
  }, [mode]);
  async function toggle() {
    if (mode) {
      setMode("");
      await exitNative();
      return;
    }
    const el = document.documentElement;
    const request = el.requestFullscreen || el.webkitRequestFullscreen;
    if (request && document.fullscreenEnabled !== false) {
      try {
        await request.call(el);
        if (current() === el || !el.requestFullscreen) return;
      } catch {
        /* Fall through to the in-page version. */
      }
    }
    setMode("viewport");
  }
  return { mode, toggle };
}

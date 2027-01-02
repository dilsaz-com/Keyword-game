import React, { memo, useEffect, useRef } from "react";
import { view, EVERY } from "./view.js";
import { paintSky } from "./sky.js";
import { course, atmosphere } from "./terrain.js";
import { actors } from "./actors.js";
import {
  freeActors,
  freeAtmosphere,
  freeCourse,
  isFreeWorld,
  paintFreeSky,
} from "./freeWorlds.js";

// Keep animation out of React's input and score updates. Map previews render
// just once. Stop requesting frames at rest, on pause and in hidden tabs.
function mount(canvas, world, preview, total) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;
  const sky = document.createElement("canvas");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = matchMedia("(any-pointer: coarse)");
  const hero = preview === "hero";
  let v,
    frame = 0,
    last = 0,
    target = 0,
    position = 0,
    combo = 0,
    paused = false;
  let time = 0,
    energy = 0,
    reward = 0,
    visible = false;
  let slowFrames = 0,
    quality = 1;
  function draw() {
    ctx.drawImage(sky, 0, 0);
    if (isFreeWorld(world)) {
      const path = freeCourse(v, world, position);
      freeAtmosphere(v, world, time);
      freeActors(v, world, position, total, path, time, energy, reward, combo);
    } else {
      const path = course(v, world, position);
      atmosphere(v, world, time);
      actors(v, world, position, total, path, time, energy, reward, combo);
    }
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const budget = preview ? 360000 : mobile.matches ? 600000 : 1100000;
    const scale =
      quality * Math.min(devicePixelRatio, 2, Math.sqrt(budget / (w * h)));
    const width = Math.round(w * scale),
      height = Math.round(h * scale);
    if (canvas.width === width && canvas.height === height && v) return;
    canvas.width = sky.width = width;
    canvas.height = sky.height = height;
    const center = hero ? 0.745 : 0.5;
    v = view(ctx, center);
    const skyView = view(sky.getContext("2d", { alpha: false }), center);
    if (isFreeWorld(world)) paintFreeSky(skyView, world);
    else paintSky(skyView, world);
    if (visible && !frame && !document.hidden) draw();
  }
  function tick(now) {
    frame = 0;
    const delta = now - last;
    if (delta >= 15 || !last) {
      const dt = last ? Math.min(0.064, delta / 1000) : 1 / 60;
      // Scale down once after sustained slow frames. Do not adapt on the
      // initial frame of a new input or a tab returning to the foreground.
      if (last && delta > 55) slowFrames++;
      else slowFrames = 0;
      if (slowFrames >= 6 && quality === 1) {
        quality = 0.75;
        resize();
      }
      last = now;
      time += dt;
      position += (target - position) * (1 - Math.exp(-dt * 13));
      if (target - position < 0.01) position = target;
      energy = Math.max(0, energy - dt * 2.35);
      reward = Math.max(0, reward - dt * 1.84);
      draw();
    }
    if (position !== target || energy || reward)
      frame = requestAnimationFrame(tick);
    else last = 0;
  }
  function sync() {
    cancelAnimationFrame(frame);
    frame = last = 0;
    if (!visible || !v || document.hidden || paused) return;
    if (motion.matches || preview) {
      position = target;
      energy = reward = 0;
    }
    if (position !== target || energy || reward)
      frame = requestAnimationFrame(tick);
    else draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  intersection.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  motion.addEventListener("change", sync);
  return {
    update(value, chain, stop) {
      if (value === target && chain === combo && stop === paused) return;
      if (Math.floor(value / EVERY) > Math.floor(target / EVERY)) reward = 1;
      if (value !== target) energy = 1;
      target = value;
      combo = chain;
      paused = stop;
      if (!frame || paused) sync();
    },
    destroy() {
      observer.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      cancelAnimationFrame(frame);
    },
  };
}
export default memo(function Scene({
  world,
  preview,
  cursor = 0,
  combo = 0,
  total = 60,
  paused = false,
}) {
  const canvas = useRef(null),
    engine = useRef(null);
  useEffect(() => {
    engine.current = mount(canvas.current, world, preview, total);
    return () => engine.current?.destroy();
  }, [world, preview, total]);
  useEffect(
    () => engine.current?.update(cursor, combo, paused),
    [world, preview, total, cursor, combo, paused],
  );
  return (
    <canvas
      className={preview ? "scene-preview" : "race-canvas"}
      ref={canvas}
      data-world={world}
      aria-hidden="true"
    />
  );
});

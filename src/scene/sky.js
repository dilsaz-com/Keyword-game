import { noise, TAU } from "./view.js";

const skies = {
  forest: ["#408db0", "#ffdd91", "#fbf4b1", "#388474", "#143f42"],
  ocean: ["#21cace", "#118cae", "#1c668f", "#105985", "#073257"],
  space: ["#110e38", "#4e3394", "#f291bc", "#4b3f9a", "#1b1743"],
};

export function paintSky(v, world) {
  const {
    ctx,
    width: w,
    height: h,
    cx,
    horizon: hy,
    oval,
    poly,
    star,
    glow,
  } = v;
  const sea = world === "ocean",
    space = world === "space";
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  skies[world].forEach((c, i) =>
    gradient.addColorStop([0, 0.28, 0.37, 0.6, 1][i], c),
  );
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
  const sx = cx + h * 0.12,
    sy = h * 0.215;
  if (space) {
    for (let i = 0; i < 65; i++)
      glow(
        noise(i) * w,
        noise(i + 4) * h * 0.4,
        h * 0.17,
        i % 2 ? "#df51c61f" : "#676dff1f",
      );
    for (let i = 0; i < 350; i++) {
      const x = noise(i * 7) * w,
        y = noise(i * 7 + 1) * h;
      if (i % 21 === 0) star(x, y, h * 0.007, "#fcddff");
      else oval("#f5efffa8", x, y, h * (0.0006 + 0.002 * noise(i)));
    }
    const px = cx - h * 0.28,
      py = h * 0.22,
      r = h * 0.122;
    glow(px, py, r * 1.7, "#ff9fccbd");
    const planet = ctx.createLinearGradient(
      px - r * 0.6,
      py - r,
      px + r * 0.5,
      py + r,
    );
    ["#ffefd1", "#ff9b94", "#e15e9d", "#932bae", "#43267d"].forEach((c, i) =>
      planet.addColorStop(i * 0.25, c),
    );
    const ring = () => {
      ctx.beginPath();
      ctx.ellipse(px, py, r * 1.87, r * 0.28, -0.34, 0, TAU);
      ctx.strokeStyle = "#ffcfdaac";
      ctx.lineWidth = r * 0.108;
      ctx.stroke();
    };
    ring();
    oval(planet, px, py, r);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-0.34);
    ctx.beginPath();
    ctx.rect(-2 * r, 0, 4 * r, r);
    ctx.clip();
    ctx.rotate(0.34);
    ctx.translate(-px, -py);
    ring();
    ctx.restore();
    oval("#dcc2ff", cx + h * 0.38, h * 0.115, 0.026 * h);
    glow(cx, hy, h * 0.36, "#ffb89ded");
    return;
  }
  if (sea) {
    glow(sx, 0, h * 0.78, "#abfff3");
    for (let i = 0; i < 55; i++) {
      const x = sx + (noise(i) - 0.5) * w * 1.4;
      const d = (x - sx) * 0.54;
      poly("#d1fff818", [
        [x, 0],
        [x + h * 0.028, 0],
        [x + d + h * 0.12, h * 0.73],
        [x + d, h * 0.67],
      ]);
      oval("#eefffb3b", x, noise(i * 3) * 0.08 * h, h * 0.09, h * 0.004);
    }
  } else {
    glow(sx, sy, h * 0.42, "#fff5bb");
    oval("#fff8c128", sx, sy, h * 0.126);
    oval("#fffacc45", sx, sy, h * 0.094);
    oval("#ffffdf", sx, sy, h * 0.074);
    for (let i = 0; i < 19; i++) {
      const x = noise(17 * i) * w,
        y = (0.047 + noise(i) * 0.19) * h;
      const size = (0.026 + noise(13 * i) * 0.07) * h;
      poly("#fff8d084", [
        [x - size * 1.9, y],
        [x - size * 0.32, y - size * 0.1],
        [x, y - size * 0.22],
        [x + size * 0.37, y - size * 0.2],
        [x + size * 0.59, y - size * 0.08],
        [x + size * 1.7, y],
      ]);
    }
  }
  // Distant ridges and a silhouetted evergreen canopy. Cached until resize.
  const ranges = sea
    ? ["#1289a5", "#10759a", "#0a648b"]
    : ["#97b89b", "#609e8a", "#347d76"];
  for (let n = 0; n < 3; n++) {
    const ridge = [[0, h * 0.65]];
    for (let i = 0; i <= 50; i++) {
      const x = (w * i) / 50;
      const y =
        hy +
        h *
          (0.055 * n -
            0.12 *
              noise(i + n * 21) *
              Math.min(1, (Math.abs(x - cx) / h) * 2.8));
      ridge.push([x, y]);
    }
    ridge.push([w, h * 0.65]);
    poly(ranges[n], ridge);
    if (n === 2 && !sea) {
      for (let i = 0; i < 210; i++) {
        const x = (i * w) / 209,
          y = h * (0.455 - noise(i) * 0.036),
          r = h * noise(76 + i) * 0.14;
        poly(ranges[n], [
          [x - r * 0.22, y],
          [x, y - r],
          [x + r * 0.22, y],
        ]);
      }
    }
  }
  glow(cx, hy, h * 0.5, sea ? "#6cffeea6" : "#fff4afdb");
  if (!sea)
    for (let i = 0; i < 5; i++) {
      const x = cx - h * (0.05 + i * 0.035),
        y = h * (0.15 + noise(i) * 0.048),
        r = h * 0.013;
      poly("#3c6568", [
        [x - r, y - r * 0.3],
        [x, y],
        [x + r, y - r * 0.5],
        [x, y + r * 0.31],
      ]);
    }
}

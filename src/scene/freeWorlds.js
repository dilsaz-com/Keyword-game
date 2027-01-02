import { EVERY, noise, PLAYER, STEP, TAU } from "./view.js";

const palettes = {
  neon: {
    sky: ["#100d2b", "#25104c", "#101d38"],
    ground: "#16182c",
    track: "#24243d",
    edge: "#fa4fc4",
    glow: "#35f5ff",
  },
  dinosaur: {
    sky: ["#173b57", "#f38c58", "#354d35"],
    ground: "#3d773f",
    track: "#9b6940",
    edge: "#c5e95e",
    glow: "#ff914c",
  },
  pirate: {
    sky: ["#563d72", "#f58d67", "#194f70"],
    ground: "#146487",
    track: "#875534",
    edge: "#e6b45f",
    glow: "#ffe394",
  },
  candy: {
    sky: ["#6c70c7", "#ffacd1", "#f6d28a"],
    ground: "#a9cf72",
    track: "#e982c2",
    edge: "#fff2a1",
    glow: "#fff7e2",
  },
  magic: {
    sky: ["#18143f", "#493879", "#24264b"],
    ground: "#353454",
    track: "#555080",
    edge: "#b69bff",
    glow: "#f6caff",
  },
  snow: {
    sky: ["#5e9fca", "#b8e3f3", "#e7f6fc"],
    ground: "#b8e5f1",
    track: "#eefaff",
    edge: "#7adcf5",
    glow: "#ffffff",
  },
};

const isFreeWorld = (world) => Object.hasOwn(palettes, world);

function fillGradient(ctx, width, height, colors) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(0.58, colors[1]);
  gradient.addColorStop(1, colors[2]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

export function paintFreeSky(v, world) {
  const { ctx, width: w, height: h, cx, horizon, oval, poly, glow, star } = v;
  fillGradient(ctx, w, h, palettes[world].sky);
  const sy = h * 0.22;

  if (world === "neon") {
    for (let i = 0; i < 15; i++) {
      const bw = w * (0.025 + noise(i + 8) * 0.035);
      const bh = h * (0.1 + noise(i + 31) * 0.23);
      const x = (w * i) / 14 - bw * 0.35;
      ctx.fillStyle = i % 2 ? "#11172e" : "#1d1839";
      ctx.fillRect(x, horizon - bh, bw, bh + 2);
      for (let row = 0; row < 4; row++)
        for (let col = 0; col < 2; col++) {
          ctx.fillStyle = (i + row + col) % 3 ? "#32e6f04a" : "#ff69c94f";
          ctx.fillRect(
            x + bw * (0.22 + col * 0.36),
            horizon - bh + h * (0.025 + row * 0.033),
            Math.max(1, bw * 0.1),
            Math.max(1, h * 0.012),
          );
        }
    }
    glow(cx, sy, h * 0.14, "#f93fae69");
    oval("#ff78d5", cx, sy, h * 0.055);
    for (let i = 0; i < 8; i++) {
      const x = (i * w) / 7;
      poly("#39f4ff72", [
        [x, horizon],
        [x + w * 0.018, horizon],
        [cx + (x - cx) * 1.24, horizon + h * 0.1],
        [cx + (x - cx) * 1.18, horizon + h * 0.095],
      ]);
    }
  } else if (world === "dinosaur") {
    for (let i = 0; i < 3; i++) {
      const x = w * (0.18 + i * 0.32);
      const r = h * (0.08 + noise(i + 10) * 0.06);
      poly(i === 1 ? "#283941" : "#34433d", [
        [x - r * 1.45, horizon],
        [x - r * 0.8, horizon - r * 0.54],
        [x - r * 0.38, horizon - r * 0.67],
        [x, horizon - r * 1.6],
        [x + r * 0.42, horizon - r * 0.63],
        [x + r * 1.4, horizon],
      ]);
      poly("#ff914c", [
        [x - r * 0.15, horizon - r * 0.8],
        [x, horizon - r * 1.48],
        [x + r * 0.2, horizon - r * 0.78],
      ]);
      glow(x, horizon - r * 0.2, r * 1.5, "#ff673d30");
    }
    glow(cx + w * 0.19, sy, h * 0.15, "#ffd78075");
    oval("#ffd780", cx + w * 0.19, sy, h * 0.048);
  } else if (world === "pirate") {
    glow(cx, sy, h * 0.23, "#ffb36b62");
    oval("#ffe0a2", cx, sy, h * 0.075);
    for (let i = 0; i < 9; i++) {
      const y = horizon - h * (0.12 + i * 0.016);
      ctx.strokeStyle = `#ffd995${(0x24 + i * 3).toString(16)}`;
      ctx.lineWidth = Math.max(1, h * 0.002);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.quadraticCurveTo(cx, y - h * 0.018, w, y);
      ctx.stroke();
    }
  } else if (world === "candy") {
    for (let i = 0; i < 5; i++) {
      const x = w * (0.08 + i * 0.21);
      const y = h * (0.13 + noise(i + 4) * 0.12);
      const r = h * (0.045 + noise(i + 12) * 0.025);
      oval("#fff5f19c", x, y, r * 1.5, r * 0.38);
      for (let j = -1; j <= 1; j++)
        oval("#fff5f1b3", x + j * r * 0.55, y - r * 0.22, r * 0.48);
    }
    ctx.strokeStyle = "#ff759fa8";
    ctx.lineWidth = h * 0.026;
    ctx.beginPath();
    ctx.arc(cx, horizon + h * 0.05, h * 0.3, Math.PI, TAU);
    ctx.stroke();
    ctx.strokeStyle = "#ffe58fc0";
    ctx.lineWidth = h * 0.015;
    ctx.beginPath();
    ctx.arc(cx, horizon + h * 0.05, h * 0.265, Math.PI, TAU);
    ctx.stroke();
  } else if (world === "magic") {
    for (let i = 0; i < 70; i++) {
      const x = noise(i + 18) * w;
      const y = noise(i + 61) * horizon * 0.92;
      if (i % 7 === 0) star(x, y, h * 0.006, "#fff1bd");
      else oval("#eee3ffbb", x, y, Math.max(1, h * 0.0016));
    }
    for (let i = 0; i < 4; i++) {
      const x = w * (0.11 + i * 0.25);
      const tower = h * (0.15 + noise(i + 34) * 0.14);
      ctx.fillStyle = i % 2 ? "#27244d" : "#312955";
      ctx.fillRect(x, horizon - tower, w * 0.055, tower);
      poly("#3c3268", [
        [x - w * 0.012, horizon - tower],
        [x + w * 0.027, horizon - tower - h * 0.09],
        [x + w * 0.067, horizon - tower],
      ]);
      ctx.fillStyle = "#ffd98b";
      ctx.fillRect(
        x + w * 0.023,
        horizon - tower + h * 0.04,
        w * 0.01,
        h * 0.023,
      );
    }
    glow(cx + w * 0.2, sy, h * 0.11, "#d08cff55");
  } else {
    for (let i = 0; i < 4; i++) {
      const x = w * (i / 3);
      const peak = h * (0.21 + noise(i + 2) * 0.11);
      poly(i % 2 ? "#a4d5e8" : "#d4eef5", [
        [x - w * 0.19, horizon + h * 0.04],
        [x, peak],
        [x + w * 0.21, horizon + h * 0.04],
      ]);
      poly("#ffffff", [
        [x - w * 0.045, peak + h * 0.09],
        [x, peak],
        [x + w * 0.075, peak + h * 0.11],
        [x + w * 0.02, peak + h * 0.095],
      ]);
    }
    glow(cx + w * 0.2, sy, h * 0.16, "#ffffff66");
    oval("#fffceb", cx + w * 0.2, sy, h * 0.045);
  }
}

function roadBand(v, path, z, width, color, y = 0.02) {
  const { point, poly } = v;
  const x = path(z);
  const next = path(z + STEP);
  poly(color, [
    point(x - width, y, z),
    point(x + width, y, z),
    point(next + width, y, z + STEP),
    point(next - width, y, z + STEP),
  ]);
}

function scenery(v, world, x, z, seed) {
  const { point, poly, oval, glow, star, focal } = v;
  const [u, ground] = point(x, 0.02, z);
  const r = focal / z;
  if (world === "neon") {
    poly("#252641", [
      [u - r * 0.21, ground],
      [u - r * 0.18, ground - r * 1.4],
      [u + r * 0.18, ground - r * 1.4],
      [u + r * 0.21, ground],
    ]);
    for (let i = 0; i < 3; i++)
      poly(i % 2 ? "#fa4fc4" : "#35f5ff", [
        [u - r * 0.16, ground - r * (0.35 + i * 0.3)],
        [u + r * 0.16, ground - r * (0.35 + i * 0.3)],
        [u + r * 0.16, ground - r * (0.29 + i * 0.3)],
        [u - r * 0.16, ground - r * (0.29 + i * 0.3)],
      ]);
    glow(u, ground - r, r * 0.75, "#34eaff28");
  } else if (world === "dinosaur") {
    oval("#185640", u, ground - r * 0.34, r * 0.35, r * 0.5);
    poly("#286e43", [
      [u - r * 0.42, ground - r * 0.4],
      [u, ground - r * 1.7],
      [u + r * 0.42, ground - r * 0.4],
    ]);
    poly("#c6e763", [
      [u - r * 0.31, ground - r * 0.76],
      [u, ground - r * 1.55],
      [u + r * 0.1, ground - r * 0.76],
    ]);
  } else if (world === "pirate") {
    const hue = seed % 2 ? "#416c46" : "#674b38";
    oval(hue, u, ground - r * 0.16, r * 0.73, r * 0.31);
    for (let i = -1; i <= 1; i++)
      oval("#287a83", u + i * r * 0.19, ground - r * 0.11, r * 0.13, r * 0.08);
  } else if (world === "candy") {
    const colors = ["#ff82bc", "#ffe17d", "#8ee4c5"];
    oval(
      colors[seed % colors.length],
      u,
      ground - r * 0.44,
      r * 0.26,
      r * 0.34,
    );
    oval("#fff3c9", u, ground - r * 0.73, r * 0.12);
    for (let i = 0; i < 4; i++)
      star(
        u + (i - 1.5) * r * 0.11,
        ground - r * (0.28 + (i % 2) * 0.18),
        r * 0.035,
      );
  } else if (world === "magic") {
    poly("#3d3868", [
      [u - r * 0.2, ground],
      [u - r * 0.18, ground - r * 1.4],
      [u + r * 0.18, ground - r * 1.4],
      [u + r * 0.2, ground],
    ]);
    poly("#8376b5", [
      [u - r * 0.25, ground - r * 1.32],
      [u, ground - r * 1.86],
      [u + r * 0.25, ground - r * 1.32],
    ]);
    glow(u, ground - r, r * 0.7, "#cc90ff55");
    oval("#ffdf90", u, ground - r * 0.67, r * 0.06);
  } else {
    poly("#557f96", [
      [u - r * 0.3, ground],
      [u, ground - r * 1.45],
      [u + r * 0.3, ground],
    ]);
    poly("#ffffff", [
      [u - r * 0.1, ground - r * 0.95],
      [u, ground - r * 1.45],
      [u + r * 0.12, ground - r * 0.9],
    ]);
    poly("#695341", [
      [u - r * 0.055, ground - r * 0.12],
      [u - r * 0.03, ground - r * 0.85],
      [u + r * 0.03, ground - r * 0.85],
      [u + r * 0.055, ground - r * 0.12],
    ]);
    for (let i = 0; i < 3; i++)
      poly("#2d806c", [
        [u - r * (0.18 - i * 0.035), ground - r * (0.45 + i * 0.24)],
        [u, ground - r * (0.88 + i * 0.24)],
        [u + r * (0.18 - i * 0.035), ground - r * (0.45 + i * 0.24)],
      ]);
  }
}

export function freeCourse(v, world, position) {
  const { ctx, width, height, horizon, point, poly } = v;
  const colors = palettes[world];
  const path = (z) => 0.26 * Math.sin((z + position * STEP) * 0.047);
  ctx.fillStyle = colors.ground;
  ctx.fillRect(0, horizon, width, height - horizon);

  const far = 38;
  for (let z = far; z > 1.9; z -= STEP) {
    if (world === "pirate") {
      const y = point(0, 0, z)[1];
      ctx.strokeStyle = `#b5f7ed${(0x13 + Math.floor((far - z) * 2)).toString(16)}`;
      ctx.lineWidth = Math.max(1, (v.focal / z) * 0.025);
      ctx.beginPath();
      ctx.moveTo(0, y + 3);
      ctx.quadraticCurveTo(width * 0.5, y - (v.focal / z) * 0.14, width, y + 3);
      ctx.stroke();
    }
    roadBand(v, path, z, world === "neon" ? 2.55 : 2.2, colors.track);
    const middle = point(path(z), 0.025, z);
    if (world === "neon") {
      for (const side of [-1, 1]) {
        const x = path(z) + side * 2.37;
        const a = point(x, 0.045, z);
        const b = point(path(z + STEP) + side * 2.37, 0.045, z + STEP);
        ctx.strokeStyle = colors.edge;
        ctx.lineWidth = Math.max(1, (v.focal / z) * 0.045);
        ctx.beginPath();
        ctx.moveTo(...a);
        ctx.lineTo(...b);
        ctx.stroke();
      }
    } else if (world === "snow") {
      const ramp = point(path(z), 0.08 + 0.32 * noise(Math.floor(z * 3)), z);
      poly("#c4eff8", [
        point(path(z) - 0.84, 0.02, z),
        point(path(z) + 0.84, 0.02, z),
        ramp,
      ]);
    } else {
      ctx.strokeStyle = colors.edge + "99";
      ctx.lineWidth = Math.max(1, (v.focal / z) * 0.028);
      ctx.beginPath();
      ctx.moveTo(middle[0] - (v.focal / z) * 0.2, middle[1]);
      ctx.lineTo(middle[0] + (v.focal / z) * 0.2, middle[1]);
      ctx.stroke();
    }
  }

  for (let i = 22; i >= 0; i--) {
    const z = 3.2 + i * 1.52;
    const seed = i + Math.floor(position / 3);
    for (const side of [-1, 1]) {
      const lateral = side * (3.4 + noise(seed * 4 + side) * 1.7);
      if (world === "pirate" && i % 3 !== 0) continue;
      if (world === "neon" && i % 2 !== 0) continue;
      scenery(v, world, path(z) + lateral, z, seed);
    }
  }
  if (world === "snow") {
    for (let i = 0; i < 7; i++) {
      const z = 4 + i * 4;
      const p = point(path(z), 0.32 + (i % 3) * 0.15, z);
      poly("#ffffff9c", [
        [p[0] - (v.focal / z) * 1.1, p[1]],
        [p[0], p[1] - (v.focal / z) * 0.23],
        [p[0] + (v.focal / z) * 1.1, p[1]],
      ]);
    }
  }
  return path;
}

export function freeAtmosphere(v, world, time) {
  const { width, height, ctx, oval, star, poly, cx } = v;
  const colors = palettes[world];
  for (let i = 0; i < 24; i++) {
    const seed = noise(i + 30);
    const x =
      (seed * width + Math.sin(time * 0.55 + i) * height * 0.025 + width) %
      width;
    const y = ((noise(i + 76) + 1 - ((time * 0.07) % 1)) % 1) * height;
    const size = height * (0.002 + noise(i + 17) * 0.003);
    if (world === "snow") {
      ctx.strokeStyle = "#ffffffbd";
      ctx.lineWidth = Math.max(1, size * 0.6);
      ctx.beginPath();
      ctx.moveTo(x, y - size * 2);
      ctx.lineTo(x, y + size * 2);
      ctx.moveTo(x - size * 1.6, y);
      ctx.lineTo(x + size * 1.6, y);
      ctx.stroke();
    } else if (world === "magic" || world === "candy") {
      star(x, y, size * 2.1, i % 2 ? colors.glow : colors.edge);
    } else {
      oval(colors.glow + "bb", x, y, size * (world === "pirate" ? 2.2 : 1));
    }
  }
  if (world === "magic") {
    for (let i = 0; i < 3; i++) {
      const x = cx + Math.sin(time * 0.6 + i * 2.1) * width * 0.18;
      const y = height * (0.16 + i * 0.09);
      star(x, y, height * 0.008, "#ffeba6");
    }
  }
  if (world === "neon") {
    for (let i = 0; i < 6; i++) {
      const x = ((i * width) / 5 + time * height * 0.13) % width;
      poly("#3ff6ff48", [
        [x, height * 0.46],
        [x + height * 0.008, height * 0.46],
        [x - height * 0.05, height * 0.59],
        [x - height * 0.058, height * 0.59],
      ]);
    }
  }
}

function localShape(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++)
    ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

function wheel(ctx, x, y, r) {
  ctx.fillStyle = "#111723";
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 1.15, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#9ceaf0";
  ctx.beginPath();
  ctx.arc(x, y, r * 0.4, 0, TAU);
  ctx.fill();
}

function drawHero(v, world, time, activity, combo) {
  const { ctx, point, focal, glow } = v;
  const [x, ground] = point(0, 0.08, PLAYER);
  const scale = focal / PLAYER;
  const bounce = Math.sin(time * 9) * 0.035 + activity * 0.045;
  const y = ground - scale * (0.17 + bounce);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (combo >= 10) {
    glow(0, -0.22, 1.22, palettes[world].glow + "66");
  }

  if (world === "neon") {
    localShape(ctx, "#ff40ba", [
      [-0.76, 0.12],
      [-0.65, -0.24],
      [-0.37, -0.45],
      [0.34, -0.45],
      [0.63, -0.2],
      [0.75, 0.12],
      [0.6, 0.24],
      [-0.6, 0.24],
    ]);
    localShape(ctx, "#9dfcff", [
      [-0.29, -0.4],
      [0.24, -0.4],
      [0.47, -0.2],
      [-0.45, -0.2],
    ]);
    wheel(ctx, -0.46, 0.16, 0.16);
    wheel(ctx, 0.46, 0.16, 0.16);
    ctx.fillStyle = "#fff3a1";
    ctx.fillRect(-0.67, -0.03, 0.18, 0.07);
    ctx.fillRect(0.49, -0.03, 0.18, 0.07);
    if (activity > 0.12) {
      localShape(ctx, "#4df6ff", [
        [-0.18, 0.23],
        [0, 0.65],
        [0.18, 0.23],
      ]);
      localShape(ctx, "#ff81d0", [
        [0.08, 0.23],
        [0.26, 0.48],
        [0.37, 0.23],
      ]);
    }
  } else if (world === "dinosaur") {
    localShape(ctx, "#63b94e", [
      [-0.62, 0.04],
      [-0.88, -0.05],
      [-0.62, -0.18],
      [-0.52, -0.43],
      [-0.13, -0.52],
      [0.2, -0.38],
      [0.43, -0.58],
      [0.71, -0.51],
      [0.76, -0.26],
      [0.55, -0.11],
      [0.43, 0.13],
      [0.18, 0.18],
      [0.05, 0.01],
      [-0.26, 0.18],
      [-0.42, 0.16],
    ]);
    localShape(ctx, "#8bd65a", [
      [-0.5, -0.29],
      [-0.26, -0.57],
      [-0.16, -0.34],
      [0, -0.63],
      [0.1, -0.34],
      [0.29, -0.54],
      [0.39, -0.29],
    ]);
    ctx.fillStyle = "#fff7d9";
    ctx.beginPath();
    ctx.arc(0.57, -0.4, 0.055, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#152d25";
    ctx.beginPath();
    ctx.arc(0.59, -0.4, 0.025, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#286c3e";
    ctx.fillRect(-0.35, 0.02, 0.16, 0.27);
    ctx.fillRect(0.14, -0.01, 0.16, 0.3);
    ctx.fillStyle = "#f4d87a";
    ctx.fillRect(-0.4, 0.25, 0.25, 0.08);
    ctx.fillRect(0.1, 0.25, 0.25, 0.08);
  } else if (world === "pirate") {
    localShape(ctx, "#683e32", [
      [-0.92, -0.13],
      [-0.68, 0.18],
      [0.64, 0.18],
      [0.91, -0.13],
      [0.56, -0.04],
      [0.39, 0.02],
      [0.18, -0.04],
      [-0.04, 0.02],
      [-0.28, -0.04],
      [-0.53, 0.02],
    ]);
    ctx.fillStyle = "#d29a56";
    for (let i = -2; i <= 2; i++)
      ctx.fillRect(i * 0.22 - 0.04, 0.04, 0.08, 0.07);
    ctx.fillStyle = "#704437";
    ctx.fillRect(-0.04, -0.95, 0.08, 0.8);
    localShape(ctx, "#fff0ce", [
      [0.04, -0.85],
      [0.61, -0.55],
      [0.04, -0.31],
    ]);
    localShape(ctx, "#fff7df", [
      [-0.04, -0.77],
      [-0.51, -0.54],
      [-0.04, -0.29],
    ]);
    localShape(ctx, "#d94943", [
      [0.04, -0.95],
      [0.39, -0.78],
      [0.04, -0.65],
    ]);
    ctx.fillStyle = "#fff9e2";
    ctx.beginPath();
    ctx.arc(0, -0.51, 0.095, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#3e3044";
    ctx.beginPath();
    ctx.arc(-0.025, -0.51, 0.065, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#fff9e2";
    ctx.fillRect(-0.036, -0.56, 0.02, 0.1);
    ctx.fillRect(0.001, -0.56, 0.02, 0.1);
  } else if (world === "candy") {
    ctx.fillStyle = "#f28cc6";
    ctx.beginPath();
    ctx.ellipse(0, -0.16, 0.48, 0.53, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-0.3, -0.54, 0.18, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0.3, -0.54, 0.18, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#ffb8d7";
    ctx.beginPath();
    ctx.ellipse(-0.3, -0.54, 0.09, 0.11, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0.3, -0.54, 0.09, 0.11, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#503449";
    for (const eye of [-0.18, 0.18]) {
      ctx.beginPath();
      ctx.arc(eye, -0.24, 0.045, 0, TAU);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, -0.12, 0.045, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "#8b3f72";
    ctx.lineWidth = 0.035;
    ctx.beginPath();
    ctx.arc(0, -0.08, 0.13, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.fillStyle = "#ffd968";
    for (const [cx, cy] of [
      [-0.58, -0.18],
      [0.58, -0.17],
      [-0.34, -0.93],
      [0.4, -0.89],
    ]) {
      ctx.beginPath();
      ctx.arc(cx, cy, 0.12, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#ff7c89";
      ctx.beginPath();
      ctx.arc(cx, cy, 0.055, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#ffd968";
    }
  } else if (world === "magic") {
    localShape(ctx, "#5c4ba2", [
      [-0.47, 0.18],
      [-0.29, -0.4],
      [0, -0.65],
      [0.29, -0.4],
      [0.47, 0.18],
    ]);
    ctx.fillStyle = "#f3d9bd";
    ctx.beginPath();
    ctx.arc(0, -0.58, 0.23, 0, TAU);
    ctx.fill();
    localShape(ctx, "#372b6a", [
      [-0.42, -0.75],
      [-0.09, -1.2],
      [0.02, -0.81],
      [0.4, -0.71],
    ]);
    ctx.fillStyle = "#30264b";
    ctx.beginPath();
    ctx.arc(-0.08, -0.59, 0.028, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0.1, -0.59, 0.028, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "#ddc5f5";
    ctx.lineWidth = 0.055;
    ctx.beginPath();
    ctx.moveTo(0.38, 0.12);
    ctx.lineTo(0.64, -0.75);
    ctx.stroke();
    glow(0.65, -0.84, 0.25, "#ca83ffcc");
    ctx.fillStyle = "#fff0aa";
    ctx.beginPath();
    ctx.arc(0.65, -0.84, 0.11, 0, TAU);
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      const a = time * 2 + (i * TAU) / 3;
      v.star(
        0.65 + Math.cos(a) * 0.34,
        -0.84 + Math.sin(a) * 0.3,
        0.04,
        "#fff7d1",
      );
    }
  } else {
    ctx.save();
    ctx.rotate(-0.12 + Math.sin(time * 3) * 0.08);
    localShape(ctx, "#2a5265", [
      [-0.88, 0.31],
      [-0.7, 0.14],
      [0.68, 0.14],
      [0.9, 0.31],
      [0.66, 0.45],
      [-0.62, 0.45],
    ]);
    ctx.restore();
    ctx.strokeStyle = "#34495e";
    ctx.lineWidth = 0.12;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-0.18, -0.22);
    ctx.lineTo(-0.48, 0.11);
    ctx.lineTo(-0.18, 0.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0.1, -0.19);
    ctx.lineTo(0.45, 0.06);
    ctx.lineTo(0.27, 0.2);
    ctx.stroke();
    ctx.fillStyle = "#eb765d";
    ctx.beginPath();
    ctx.ellipse(-0.02, -0.42, 0.2, 0.25, -0.1, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#e7a676";
    ctx.beginPath();
    ctx.arc(0.05, -0.72, 0.19, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#1f4059";
    ctx.beginPath();
    ctx.arc(0.05, -0.76, 0.2, Math.PI, TAU);
    ctx.fill();
    ctx.fillStyle = "#b9f1fb";
    ctx.fillRect(0.03, -0.73, 0.18, 0.05);
    if (activity > 0.12) {
      for (let i = 0; i < 5; i++) {
        const sx = -0.55 + i * 0.27;
        ctx.fillStyle = "#ffffffc9";
        ctx.beginPath();
        ctx.arc(
          sx,
          0.02 + Math.sin(time * 7 + i) * 0.08,
          0.035 + i * 0.003,
          0,
          TAU,
        );
        ctx.fill();
      }
    }
  }

  if (combo >= 10) {
    for (let i = 0; i < 6; i++) {
      const a = time * 3 + (i * TAU) / 6;
      v.star(
        Math.cos(a) * 0.93,
        -0.28 + Math.sin(a) * 0.56,
        0.045,
        palettes[world].glow,
      );
    }
  }
  ctx.restore();
}

export function freeActors(
  v,
  world,
  position,
  total,
  path,
  time,
  activity,
  reward,
  combo,
) {
  const { point, focal, glow, star, oval, poly, ctx } = v;
  const next = Math.floor(position / EVERY) + 1;
  for (let i = next + 4; i >= next; i--) {
    if (i * EVERY >= total) continue;
    const z = PLAYER + (i * EVERY - position) * STEP;
    if (z > 34) continue;
    const x = path(z) + 0.18 * Math.sin(time * 2 + i);
    const [u, y] = point(x, 1.15 + Math.sin(time * 3 + i) * 0.08, z);
    const r = focal / z;
    const color =
      world === "pirate"
        ? "#ffd25c"
        : world === "candy"
          ? "#ff8fc9"
          : world === "snow"
            ? "#ffffff"
            : palettes[world].glow;
    glow(u, y, r * 0.72, color + "66");
    if (world === "pirate") {
      oval("#e99a37", u, y, r * 0.23);
      oval("#ffe487", u, y, r * 0.16);
      oval("#d8812c", u, y, r * 0.065);
    } else {
      star(u, y, r * 0.21, color);
      star(u, y, r * 0.09, "#fffbe5");
    }
  }
  const [x, y] = point(0, 0.08, PLAYER);
  if (reward > 0) {
    const colors = [
      palettes[world].glow,
      palettes[world].edge,
      world === "candy" ? "#ff7890" : "#fff3c5",
    ];
    for (let i = 0; i < 15; i++) {
      const a = (i * TAU) / 15 + time * 1.4;
      const spread = (focal / PLAYER) * (0.66 + (1 - reward) * 0.58);
      const px = x + Math.cos(a) * spread;
      const py = y - (focal / PLAYER) * 0.55 + Math.sin(a) * spread * 0.75;
      if (world === "snow" || world === "pirate")
        oval(colors[i % colors.length], px, py, (focal / PLAYER) * 0.045);
      else star(px, py, (focal / PLAYER) * 0.07, colors[i % colors.length]);
    }
  }
  if (world === "pirate" && reward > 0) {
    for (let i = 0; i < 3; i++) {
      const a = time * 5 + i * 2.1;
      const px = x + ((Math.cos(a) * focal) / PLAYER) * (0.55 + reward * 0.5);
      const py = y - (focal / PLAYER) * (0.5 + Math.sin(a) * 0.45);
      star(px, py, (focal / PLAYER) * 0.08, "#ffe582");
    }
  }
  drawHero(v, world, time, activity, combo);
}

export { isFreeWorld };

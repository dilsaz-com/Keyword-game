import { noise, PLAYER, STEP } from "./view.js";

const roads = {
  forest: [
    "#846044",
    "#d99557",
    "#e1a664",
    "#ffd78a",
    "#704733",
    "#ffe89c",
    "#80ba4c",
    "#438749",
  ],
  ocean: [
    "#155e89",
    "#217ea1",
    "#258aa7",
    "#75eee1",
    "#154676",
    "#a2fff5",
    "#126e8c",
    "#125172",
  ],
  space: ["#241d52", "#514788", "#574e94", "#ef94ff", "#2c285a", "#73eaff"],
};
const evergreens = [
  ["#247663", "#105454", "#469852", "#17715b", "#81b94d", "#298456"],
  ["#125a52", "#0c3b45", "#257857", "#105349", "#4d9951", "#196a55"],
  ["#1a8e78", "#0e5964", "#49a869", "#20836a", "#abc85a", "#418f58"],
];

function pine(v, x, y, r, k) {
  const { poly, ctx } = v;
  const c = evergreens[k % 3];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(r, r);
  poly("#3f3634", [
    [-0.032, 0],
    [-0.017, -0.77],
    [0.02, -0.77],
    [0.038, 0],
  ]);
  poly("#936248", [
    [-0.029, 0],
    [-0.01, -0.63],
    [0.005, -0.01],
  ]);
  for (let i = 0; i < 3; i++) {
    const a = 0.23 - i * 0.046,
      b = 0.16 + i * 0.186,
      t = b + 0.47;
    poly(c[2 * i + 1], [
      [-a, -b],
      [0, -t],
      [a * 0.93, -b - 0.02],
      [0.04, -b + 0.024],
    ]);
    poly(c[2 * i], [
      [-a, -b],
      [0, -t],
      [-0.012, -b + 0.018],
    ]);
    poly("#ffec8130", [
      [-a, -b],
      [0, -t],
      [-a * 0.46, -b - 0.13],
    ]);
  }
  ctx.restore();
}
function fan(v, x, y, r, k) {
  const { ctx, poly, oval } = v;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(r, r);
  for (let i = -2; i <= 2; i++) {
    const d = i * 0.2,
      h = 0.54 + 0.44 * noise(k + i);
    const coral = k % 2;
    poly(coral ? "#fe767a" : "#42d4ab", [
      [0, 0],
      [d - 0.076, -h * 0.72],
      [d * 1.2, -h],
      [d + 0.076, -h * 0.72],
      [0.085, 0],
    ]);
    poly(coral ? "#f13d76" : "#089fa3", [
      [0.04, 0],
      [d * 1.2, -h],
      [d + 0.076, -h * 0.72],
      [0.085, 0],
    ]);
    oval(coral ? "#ffdb91" : "#b3ffb5", d * 1.2, -h, 0.038);
  }
  ctx.restore();
}

function beacon(v, x, z, world) {
  const { point, oval, glow, focal, poly } = v;
  const [u, y] = point(x, 0, z),
    r = focal / z;
  const color =
    world === "forest" ? "#ffe279" : world === "ocean" ? "#6effec" : "#ff95ef";
  oval("#0e1c4244", u, y, r * 0.27, r * 0.08);
  poly("#23333c", [
    [u - 0.1 * r, y],
    [u - 0.08 * r, y - r],
    [u + 0.08 * r, y - r],
    [u + 0.1 * r, y],
  ]);
  poly("#596867", [
    [u - 0.1 * r, y],
    [u - 0.08 * r, y - r],
    [u, y - r],
    [u, y],
  ]);
  poly(color, [
    [u - 0.11 * r, y - 0.68 * r],
    [u - 0.12 * r, y - 0.97 * r],
    [u + 0.12 * r, y - 0.97 * r],
    [u + 0.11 * r, y - 0.68 * r],
  ]);
  oval("#263338", u, y - 0.97 * r, 0.14 * r, 0.04 * r);
  glow(u, y - 0.82 * r, r * 0.41, color + "99");
  oval("#fffeea", u, y - 0.84 * r, 0.055 * r, 0.12 * r);
}

const bends = (distance) =>
  2.05 * Math.sin(distance * 0.096) + 1.15 * Math.sin(distance * 0.17);
export function course(v, world, position) {
  const {
    poly,
    point,
    width: w,
    height: h,
    horizon,
    cx,
    ctx,
    focal,
    oval,
    rock,
  } = v;
  const forest = world === "forest",
    space = world === "space";
  const dist = position * STEP;
  const origin = bends(dist);
  const path = (z) => bends(z - PLAYER + dist) - origin;
  const c = roads[world];
  const far = 43;
  const start = Math.floor((dist - PLAYER + 3) / STEP);
  const end = start + Math.ceil(far / STEP);
  // Adjacent sections share end vertices so the curved road stays continuous.
  for (let i = end; i >= start; i--) {
    const z = PLAYER + i * STEP - dist;
    const nz = z + STEP;
    const x = path(z),
      nx = path(nz);
    const band = (a, b, color, dy = 0) => {
      const p = point(x + a, dy, z),
        q = point(x + b, dy, z);
      p[1] += 0.85;
      q[1] += 0.85;
      poly(color, [p, q, point(nx + b, dy, nz), point(nx + a, dy, nz)]);
    };
    if (!space) {
      band(-120, 120, c[6]);
      for (const side of [-1, 1]) {
        const span = 2.8 + noise(i) * 2;
        poly(c[7], [
          point(x + side * span, 0, z),
          point(nx + side * 2.25, 0, nz),
          point(x + side * 9, 0, z),
        ]);
      }
    }
    band(-2.18, 2.18, c[0], 0.025);
    band(-1.81, 1.81, c[(Math.abs(i) % 2) + 1], 0.025);
    for (const side of [-1, 1]) {
      band(side * 1.87, side * 2.1, c[4], 0.04);
      band(side * 1.82, side * 1.88, c[3], 0.05);
      band(side * 2.08, side * 2.15, c[5], 0.05);
      if (i % 2 === 0) {
        const middle = z + STEP * 0.5,
          b = side * 1.54;
        poly(c[5], [
          point(x + b, 0.05, z),
          point(path(middle) + b - side * 0.12, 0.05, middle),
          point(nx + b, 0.05, nz),
          point(path(middle) + b + side * 0.045, 0.05, middle),
        ]);
      }
    }
    if (forest) {
      poly("#60371835", [
        point(x - 1.81, 0.04, z),
        point(x + 1.81, 0.04, z),
        point(x + 1.81, 0.04, z + 0.056),
        point(x - 1.81, 0.04, z + 0.056),
      ]);
      for (let j = 0; j < 3; j++) {
        const a = noise(i * 7 + j) * 2.6 - 1.6;
        poly("#fff5b338", [
          point(x + a, 0.04, z + 0.25),
          point(x + a + 0.8, 0.04, z + 0.3),
          point(x + a + 0.1, 0.04, z + 0.34),
        ]);
      }
    } else if (i % 3 === 0) {
      poly(c[3] + "88", [
        point(x - 0.68, 0.04, z),
        point(nx, 0.04, nz),
        point(x + 0.68, 0.04, z),
        point(nx, 0.04, nz - 0.52),
      ]);
    }
  }
  const fog = ctx.createLinearGradient(0, horizon, 0, horizon + h * 0.31);
  const mist = forest ? "#ffe9a1" : space ? "#cb81ef" : "#6feadf";
  fog.addColorStop(0, mist + "00");
  fog.addColorStop(0.18, mist + "de");
  fog.addColorStop(1, mist + "00");
  ctx.fillStyle = fog;
  ctx.fillRect(0, horizon, w, h * 0.31);

  for (let i = end; i >= start; i--) {
    const z = PLAYER + i * STEP - dist;
    if (z < 1.9) continue;
    const center = path(z);
    ctx.globalAlpha = Math.min(1, Math.max(0, (far - z) / 25));
    for (const side of [-1, 1]) {
      const k = 91 + i * 7 + side * 237;
      const n = noise(k);
      const r = focal / z;
      const x = center + side * (4.3 + n * 1.68);
      const [u, y] = point(x, 0, z);
      if (!space) {
        // Outer rows frame wide displays without stretching the central lane.
        const rows =
          z > 15 ? 1 : Math.min(6, Math.ceil(Math.max(cx, w - cx) / r / 3));
        for (let j = rows; j >= 0; j--) {
          const seed = k + 21 * j;
          const tx = u + side * j * 3.35 * r;
          if (tx < -2 * r || tx > w + 2 * r) continue;
          if (forest) {
            oval("#16342942", tx, y, r * 1.17, r * 0.32);
            const size = (3.2 + noise(seed + 1) * 4.2) * r;
            if (j > 0 || i % 3 !== 1) pine(v, tx, y, size, Math.abs(seed));
            oval("#aacc4c", tx - r * 0.27, y, r * 0.4, r * 0.17);
            oval("#388548", tx + r * 0.13, y, r * 0.52, r * 0.3);
          } else {
            if (z < 16 && j < 2)
              rock(
                x + side * j * 3.35,
                0,
                z,
                0.88,
                1.6 + n,
                ["#3caaa7", "#147494", "#174875"],
                k,
              );
            fan(
              v,
              tx,
              y - r * 0.22,
              (0.6 + noise(seed + 2) * 2.4) * r,
              seed + j,
            );
          }
        }
        if (z < 17) {
          const [px, py] = point(center + side * (2.43 + n * 0.48), 0, z);
          oval("#12473855", px, py, 0.36 * r, 0.11 * r);
          poly(forest ? "#a0d948" : "#34c9b6", [
            [px - 0.22 * r, py - 0.26 * r],
            [px, py - 0.09 * r],
            [px + 0.12 * r, py - 0.32 * r],
            [px + 0.14 * r, py],
          ]);
          for (let b = 0; b < 3; b++)
            oval(
              b === 1 ? "#fff0b3" : "#ff9645",
              px + r * 0.12 * (b - 1),
              py - r * (noise(k + b) * 0.24 + 0.123),
              r * 0.05,
            );
        }
      } else if (i % 2 !== 0) {
        for (let j = 0; j < (z < 16 ? 3 : 1); j++) {
          const a = x + side * j * 3.5;
          if (Math.abs(a * r) > w) continue;
          const sz = 0.22 + noise(k + j + 7) * 0.9;
          rock(
            a,
            noise(k + j + 4) * 6 - 1.9,
            z,
            sz,
            sz * 1.72,
            [
              ["#8a72cb", "#544a9c", "#302465"],
              ["#937acc", "#6151a7", "#352769"],
              ["#d79eee", "#9273ce", "#554699"],
              ["#fbcaeb", "#b394ec", "#926bd6"],
            ],
            k + j,
          );
        }
      }
      if (i % 5 === 0) beacon(v, center + side * 2, z, world);
    }
  }
  ctx.globalAlpha = 1;
  return path;
}

export function atmosphere(v, world, t) {
  const { width: w, height: h, cx, ctx, oval, star, poly } = v;
  const ocean = world === "ocean";
  for (let i = 0; i < 45; i++) {
    const x = noise(15 + i) * w + Math.sin(i + t * 0.54) * h * 0.035;
    const y = ((noise(90 + i) + 1 - ((t * 0.028) % 1)) % 1) * h;
    const r = (1.25 + Math.sin(t * 2 + i)) * h * 0.0027;
    if (ocean) {
      oval("#befffe57", x, y, r * 2.5);
      oval("#e8fff9ac", x - r, y - r, r * 0.65);
    } else if (i % 6 === 0) star(x, y, r * 2);
    else oval("#ffffc994", x, y, r);
  }
  if (world === "forest") {
    v.glow(cx + h * 0.12, h * 0.215, h * 0.32, "#fff7bd98");
    for (let j = 0; j < 4; j++) {
      const x = cx + h * (0.125 + 0.051 * j);
      poly("#fff8b00d", [
        [x, 0],
        [x + h * 0.03, 0],
        [x - h * 0.66, h],
        [x - h * 0.9, h],
      ]);
    }
  }
  if (ocean)
    for (let i = 0; i < 12; i++) {
      const dir = i < 6 ? 1 : -1;
      const x =
        cx +
        dir *
          h *
          (0.23 + noise(i) * 0.42 + Math.sin(t * 0.5 + i * 0.09) * 0.05);
      const y = h * (0.17 + noise(8 + i) * 0.19 + Math.sin(t + i) * 0.013);
      const s = h * (0.012 + noise(i + 3) * 0.024);
      const c = dir === 1 ? "#ffb746" : "#164b7b";
      oval(c, x, y, s, s * 0.46);
      poly(c, [
        [x + dir * s * 0.55, y],
        [x + dir * s * 1.56, y - s * 0.54],
        [x + dir * s * 1.56, y + s * 0.54],
      ]);
      oval("#163553", x - dir * s * 0.65, y - s * 0.1, s * 0.115);
    }
  const shade = ctx.createRadialGradient(
    cx,
    0.48 * h,
    0.28 * h,
    cx,
    0.48 * h,
    Math.max(h * 0.91, w * 0.61),
  );
  shade.addColorStop(0, "#04223600");
  shade.addColorStop(1, "#02132472");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);
}

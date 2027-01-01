import { PLAYER, STEP, EVERY, TAU } from "./view.js";

const fur = ["#ffbb40", "#f77829", "#be4220"];
const cream = ["#fffbd4", "#ffebbc", "#dfac76"];
const ink = ["#65413a", "#3f2a38", "#2a1e2c"];
const blue = ["#84ffff", "#20cacf", "#157196"];
const pearl = ["#fffcf0", "#c8deff", "#6479af"];
const steel = ["#6d8eb7", "#3e5177", "#202342"];

function fox(v, t, stride, jump) {
  const { mesh, point, poly } = v;
  const z = PLAYER,
    y = 0.066 + jump + 0.055 * Math.abs(stride);
  for (const d of [-1, 1]) {
    const swing = d * stride;
    mesh(
      d * 0.203,
      y,
      z,
      [
        [0.02, 0, 0, 0, swing * 0.21 - 0.18],
        [0.04, 0.13, 0.18, 0, swing * 0.21 - 0.18],
        [0.19, 0.116, 0.11, 0, swing * 0.16 - 0.15],
        [0.38, 0.124, 0.12, 0, -0.08],
        [0.46, 0],
      ],
      [ink, ink, fur, fur],
      6,
    );
  }
  mesh(
    0,
    y,
    z,
    [
      [0.24, 0],
      [0.28, 0.33, 0.32],
      [0.61, 0.385, 0.37],
      [0.85, 0.26],
      [0.86, 0],
    ],
    fur,
  );
  // Ears and charcoal tips.
  for (const d of [-1, 1]) {
    mesh(
      0.331 * d,
      y,
      z,
      [
        [1.2, 0],
        [1.26, 0.246, 0.13],
        [1.56, 0.15, 0.089, 0.084 * d],
        [1.797, 0, 0, 0.155 * d],
      ],
      [fur, fur, ink],
      5,
    );
  }
  mesh(
    0,
    y,
    z,
    [
      [0.78, 0],
      [0.84, 0.43, 0.35],
      [1.02, 0.607, 0.44],
      [1.35, 0.54, 0.4],
      [1.47, 0.38, 0.31],
      [1.5, 0],
    ],
    [cream, cream, fur, fur, fur],
    8,
    Math.PI / 8,
  );
  for (const d of [-1, 1]) {
    poly("#ffe6b0", [
      point(d * 0.36, y + 0.84, z - 0.25),
      point(d * 0.7, y + 1.07, z - 0.08),
      point(d * 0.41, y + 1.01, z - 0.28),
    ]);
  }
  // Windblown scarf and an articulated white-tipped tail.
  const flap = Math.sin(t * 5) * 0.05;
  poly("#04afc4", [
    point(-0.18, y + 0.8, z - 0.4),
    point(-0.74, y + 0.74 + flap, z - 0.52),
    point(-0.9, y + 0.83 + flap, z - 0.58),
    point(-0.84, y + 0.59 + flap, z - 0.64),
    point(-0.6, y + 0.54 + flap, z - 0.45),
    point(-0.19, y + 0.66, z - 0.33),
  ]);
  mesh(
    0,
    y,
    z,
    [
      [0.645, 0],
      [0.67, 0.437, 0.445],
      [0.825, 0.46, 0.45],
      [0.83, 0],
    ],
    blue,
    8,
  );
  const sway = 0.12 * Math.sin(t * 3) + stride * 0.07;
  mesh(
    0,
    y,
    z - 0.25,
    [
      [0.44, 0],
      [0.27, 0.139, 0.12, 0.14, -0.29],
      [0.31, 0.234, 0.2, 0.385, -0.44],
      [0.51, 0.235, 0.16, 0.555 + sway, -0.49],
      [0.665, 0.148, 0.11, 0.664 + sway, -0.46],
      [0.853, 0, 0, 0.682 + sway, -0.37],
    ],
    [fur, fur, fur, cream, cream],
    7,
  );
}

function submarine(v, y, t) {
  const { mesh, poly, point, oval, focal } = v;
  const z = PLAYER;
  for (const d of [-1, 1]) {
    poly("#e66739", [
      point(0, y, z + 0.5),
      point(1.04 * d, y - 0.19, z - 0.38),
      point(1.1 * d, y - 0.08, z + 0.25),
    ]);
    mesh(
      0.7 * d,
      y,
      z,
      [
        [0, 0],
        [0.17, 0.14, 0.43],
        [0.32, 0],
      ],
      steel,
    );
  }
  mesh(
    0,
    y,
    z,
    [
      [0.25, 0],
      [0.45, 0.152],
      [0.76, 0.13],
      [0.8, 0],
    ],
    steel,
  );
  mesh(
    0,
    y,
    z,
    [
      [0.62, 0],
      [0.65, 0.12],
      [0.72, 0.12],
      [0.734, 0],
    ],
    cream,
  );
  mesh(
    0,
    y,
    z,
    [
      [-0.46, 0],
      [-0.32, 0.46, 0.62],
      [-0.03, 0.61, 0.85],
      [0.07, 0.62, 0.83],
      [0.34, 0.5, 0.65],
      [0.49, 0],
    ],
    [fur, fur, cream, fur, fur],
    10,
  );
  const [x, cy] = point(0, y, z - 0.82),
    r = (0.235 * focal) / (z - 0.82);
  oval("#194061", x, cy, r);
  for (let i = 0; i < 3; i++) {
    const a = (i * TAU) / 3 + t * 6;
    oval(
      "#9cb7cb",
      x + Math.cos(a) * r * 0.45,
      cy + Math.sin(a) * r * 0.45,
      r * 0.417,
      r * 0.21,
      a,
    );
  }
  oval("#ffcb65", x, cy, r * 0.223);
}

function ship(v, y, t) {
  const { poly, point, mesh, oval, glow, focal } = v;
  const z = PLAYER;
  for (const d of [-1, 1]) {
    const a = point(0, y, z + 1.46),
      b = point(1.27 * d, y - 0.14, z - 0.49),
      c = point(0.24 * d, y, z - 0.27);
    poly("#ebecff", [a, b, c]);
    poly("#ff5e44", [a, b, point(0.9 * d, y - 0.09, z - 0.42)]);
    poly("#8895dc", [b, c, point(0.3 * d, y - 0.12, z - 0.53)]);
    mesh(
      0.435 * d,
      y,
      z - 0.12,
      [
        [-0.2, 0],
        [-0.12, 0.18, 0.56],
        [0.14, 0.163, 0.51],
        [0.29, 0],
      ],
      steel,
      6,
    );
    poly("#e84a48", [
      point(0.39 * d, y + 0.06, z),
      point(0.573 * d, y + 0.61, z - 0.72),
      point(0.54 * d, y + 0.07, z - 0.53),
    ]);
    const [x, cy] = point(0.44 * d, y, z - 0.655);
    const r = (0.163 * focal) / z;
    oval("#50ddff", x, cy, r * 1.19);
    oval("#e0fbff", x, cy, r * 0.65);
    glow(x, cy, r * 3, "#2feaffbc");
    poly("#8af9ffa8", [
      [x - r * 0.85, cy],
      [x, cy + r * (2.5 + 0.6 * Math.sin(t * 18))],
      [x + r * 0.85, cy],
    ]);
  }
  mesh(
    0,
    y,
    z,
    [
      [-0.24, 0],
      [-0.12, 0.22, 0.68],
      [0.14, 0.32, 1.186, 0, 0.37],
      [0.27, 0.21, 0.54],
      [0.49, 0],
    ],
    [steel, pearl, pearl, blue],
    8,
  );
}

export function actors(
  v,
  world,
  position,
  total,
  path,
  t,
  activity,
  reward,
  combo,
) {
  const { point, ctx, mesh, poly, oval, star, glow, focal } = v;
  const z = PLAYER;
  const gate = z + (total - position) * STEP;
  if (gate < 42) {
    const x = path(gate);
    const [u, y] = point(x, 2.05, gate),
      r = focal / gate;
    glow(u, y, 3.25 * r, "#fff7aece");
    ctx.beginPath();
    ctx.arc(u, y, 2 * r, 0, TAU);
    ctx.lineWidth = 0.224 * r;
    ctx.strokeStyle = "#8f5837";
    ctx.stroke();
    ctx.lineWidth = 0.145 * r;
    ctx.strokeStyle = "#ffdd7d";
    ctx.stroke();
    ctx.lineWidth = 0.054 * r;
    ctx.strokeStyle = "#ffffdf";
    ctx.stroke();
    star(u, y - 2 * r, 0.54 * r);
  }
  const next = Math.floor(position / EVERY) + 1;
  for (let i = next + 4; i >= next; i--) {
    if (i * EVERY >= total) continue;
    const d = z + (i * EVERY - position) * STEP;
    const x = path(d),
      y = 1.12 + Math.sin(t * 2.6 + i) * 0.084;
    const [a, b] = point(x, y, d),
      r = focal / d;
    const [ox, oy] = point(x, 0.055, d);
    oval("#33142630", ox, oy, r * 0.3, r * 0.08);
    glow(a, b, r * 0.96, "#ffdb219c");
    mesh(
      x,
      y,
      d,
      [
        [-0.415, 0],
        [0.058, 0.324],
        [0.249, 0.255],
        [0.294, 0],
      ],
      [
        ["#ffdc3f", "#ffa51d", "#e87417"],
        ["#fffeaa", "#ffdf35", "#ffb211"],
        cream,
      ],
      5,
      t * 1.8 + i,
    );
    star(a - r * 0.179, b - r * 0.152, r * 0.122, "#fff");
  }
  const [x, ground] = point(0, 0.06, z),
    r = focal / z;
  const jump =
    activity *
    Math.max(0, Math.sin(((position % EVERY) * Math.PI) / EVERY)) *
    0.25;
  oval("#28152c46", x, ground, r * (0.61 - jump * 0.48), r * 0.15);
  if (combo >= 10) {
    glow(x, ground - r * 0.38, r * 1.73, "#ffcd299c");
    for (const d of [-1, 1])
      poly("#fff6a994", [
        [x + d * r * 0.76, ground - r * 0.22],
        [x + d * r * 1.57, ground + r * 0.9],
        [x + d * r * 1.05, ground + r * 0.43],
      ]);
  }
  if (world === "forest") fox(v, t, Math.sin(position * 3.7) * activity, jump);
  else {
    const hover = 0.81 + Math.sin(t * 3) * 0.057 + jump;
    if (world === "ocean") submarine(v, hover, t);
    else ship(v, hover, t);
  }
  if (reward > 0) {
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12;
      const spread = (2.25 - reward * 1.63) * r;
      star(
        x + spread * Math.cos(a),
        ground - r * 0.97 + spread * 0.85 * Math.sin(a),
        reward * r * 0.105,
      );
    }
  }
}

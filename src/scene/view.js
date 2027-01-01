// Coordinates are in world units. Z increases away from the chase camera.
// Draw distant scenery first and sort the faces of each convex mesh locally.
export const TAU = Math.PI * 2;
export const EYE = 2.6;
export const PLAYER = 5.35;
export const STEP = 1.55;
export const EVERY = 5;
export const noise = (i) => {
  const n = Math.sin(i * 78.233 + 1.347) * 43758.5453;
  return n - Math.floor(n);
};

export function view(ctx, center) {
  const { width, height } = ctx.canvas;
  const horizon = height * 0.34;
  const cx = width * center;
  const focal = height * 1.11;
  const point = (x, y, z) => [
    cx + (x * focal) / z,
    horizon + ((EYE - y) * focal) / z,
  ];
  function poly(color, vertices) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < vertices.length; ++i) {
      const [x, y] = vertices[i];
      if (!i) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }
  function oval(color, x, y, rx, ry = rx, rotation = 0) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rotation, 0, TAU);
    ctx.fill();
  }
  function glow(x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    oval(g, x, y, r);
  }
  function star(x, y, r, c = "#fffecc") {
    poly(c, [
      [x, y - r],
      [x + r * 0.2, y - r * 0.2],
      [x + r * 0.78, y],
      [x + r * 0.2, y + r * 0.2],
      [x, y + r],
      [x - r * 0.2, y + r * 0.2],
      [x - r * 0.78, y],
      [x - r * 0.2, y - r * 0.2],
    ]);
  }
  // Surface of revolution with optional offsets per ring for curved silhouettes.
  // Light each facet from the left. Cull back faces by projected winding.
  function mesh(x, y, z, rings, colors, count = 7, yaw = 0) {
    const layers = rings.map(([dy, rx, rz = rx, dx = 0, dz = 0]) =>
      Array.from({ length: count }, (_, i) => {
        const a = (TAU * i) / count + yaw;
        const px = x + dx + rx * Math.cos(a),
          pz = z + dz + rz * Math.sin(a);
        return { p: point(px, y + dy, pz), z: pz };
      }),
    );
    const faces = [];
    for (let j = 1; j < layers.length; j++) {
      const a = layers[j - 1],
        b = layers[j];
      for (let i = 0; i < count; i++) {
        const n = (i + 1) % count;
        const vs = [a[i], b[i], b[n], a[n]];
        const [p, q, r, s] = vs.map((vertex) => vertex.p);
        if ((r[0] - p[0]) * (s[1] - q[1]) - (r[1] - p[1]) * (s[0] - q[0]) <= 0)
          continue;
        const light = Math.cos((TAU * (i + 0.5)) / count + yaw - 0.45);
        const shade = light < -0.48 ? 0 : light < 0.35 ? 1 : 2;
        const palette = Array.isArray(colors[0]) ? colors[j - 1] : colors;
        const color = palette[shade] || palette[0];
        faces.push({
          z: vs.reduce((d, v) => d + v.z, 0),
          color,
          pts: [p, q, r, s],
        });
      }
    }
    faces.sort((a, b) => b.z - a.z);
    ctx.lineWidth = 0.68;
    ctx.lineJoin = "round";
    for (const face of faces) {
      poly(face.color, face.pts);
      ctx.strokeStyle = face.color;
      ctx.stroke();
    }
  }
  function rock(x, y, z, r, h, colors, angle = 0) {
    mesh(
      x,
      y,
      z,
      [
        [0, 0],
        [h * 0.12, r * 0.89],
        [h * 0.66, r],
        [h * 0.92, r * 0.66],
        [h, 0],
      ],
      colors,
      6,
      angle,
    );
  }
  return {
    ctx,
    width,
    height,
    horizon,
    cx,
    focal,
    poly,
    point,
    oval,
    star,
    glow,
    mesh,
    rock,
  };
}

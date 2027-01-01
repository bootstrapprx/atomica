import { Vector3, Quaternion, Euler } from 'three';
import { sphere } from './scene.js';
export const orbitals = [
  's',
  'px',
  'py',
  'pz',
  'dxy',
  'dxz',
  'dyz',
  'dx²−y²',
  'dz²',
  'fxyz',
  'fxz²',
  'fyz²',
  'fz³',
  'fz(x²−y²)',
  'fx(x²−3y²)',
  'fy(3x²−y²)',
];
// Real s, p, d and f angular factors, relative to each orbital’s maximum.
export function angularAmplitude(index, x, y, z) {
  return [
    1,
    x,
    y,
    z,
    2 * x * y,
    2 * x * z,
    2 * y * z,
    x * x - y * y,
    (3 * z * z - 1) / 2,
    5.19 * x * y * z,
    (x * (5 * z * z - 1)) / 1.38,
    (y * (5 * z * z - 1)) / 1.38,
    (z * (5 * z * z - 3)) / 2,
    2.59 * z * (x * x - y * y),
    x * (x * x - 3 * y * y),
    y * (3 * x * x - y * y),
  ][index];
}
// Sample the squared angular part of real spherical harmonics, with a schematic radial envelope.
function cloud(index) {
  const samples = [];
  while (samples.length < 4200) {
    const u = Math.random() * 2 - 1,
      phi = Math.random() * Math.PI * 2;
    const x = Math.sqrt(1 - u * u) * Math.cos(phi),
      y = Math.sqrt(1 - u * u) * Math.sin(phi),
      z = u;
    const amp = angularAmplitude(index, x, y, z);
    if (Math.random() > amp * amp) continue;
    const r = 135 * Math.cbrt(Math.random()) * (0.3 + 0.7 * Math.abs(amp));
    samples.push([new Vector3(x * r, y * r, z * r), amp > 0 ? '#cb5acb' : '#40c9ce']);
  }
  return samples;
}
export function atomScene(canvas, shells, symbol, opts = {}) {
  const ctx = canvas.getContext('2d'),
    size = 330,
    ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = canvas.height = size * ratio;
  ctx.scale(ratio, ratio);
  ctx.translate(size / 2, size / 2);
  // Redraw idle models only when a control or a pointer changes them.
  let playing = opts.playing ?? true,
    flat = false,
    rings = true;
  const state = {
    orbital: -1,
    speed: opts.speed ?? 0.6,
    get playing() {
      return playing;
    },
    set playing(value) {
      playing = value;
      last = 0;
      invalidate();
    },
    get rings() {
      return rings;
    },
    set rings(value) {
      rings = value;
      invalidate();
    },
    get flat() {
      return flat;
    },
    set flat(value) {
      flat = value;
      invalidate();
    },
  };
  let rotation = new Quaternion().setFromEuler(new Euler(0.48, 0.25, 0.25)),
    time = 0,
    frame,
    last = 0,
    pointer = null,
    particles = [];
  const vec = new Vector3();
  function invalidate() {
    frame ??= requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = null;
    const step = last ? Math.min(50, now - last) : 0;
    last = now;
    if (state.playing) time += step * 0.001 * state.speed;
    ctx.clearRect(-165, -165, 330, 330);
    if (state.orbital >= 0) {
      ctx.fillStyle = '#10111d';
      ctx.fillRect(-165, -165, 330, 330);
      const q = new Quaternion().setFromEuler(new Euler(0, time * 0.32, 0)).multiply(rotation);
      for (const [p, color] of particles) {
        vec.copy(p).applyQuaternion(q);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.54 + vec.z * 0.0025;
        ctx.fillRect(vec.x, vec.y, 1.7, 1.7);
      }
      ctx.globalAlpha = 1;
    } else {
      const points = [];
      shells.forEach((count, i) => {
        const radius = shells.length === 1 ? 104 : 42 + (102 * i) / (shells.length - 1);
        const q = state.flat
          ? new Quaternion()
          : rotation.clone().multiply(new Quaternion().setFromEuler(new Euler(0.14 * i, 0.29 * i, 0.35 * i)));
        const point = (t) => new Vector3(radius * Math.cos(t), radius * Math.sin(t), 0).applyQuaternion(q);
        if (state.rings) {
          ctx.beginPath();
          for (let j = 0; j <= 128; j++) {
            const p = point((j * Math.PI) / 64);
            ctx.lineTo(p.x, p.y);
          }
          ctx.strokeStyle = '#7289a38a';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
        for (let j = 0; j < count; j++)
          points.push(point((j * 2 * Math.PI) / count + time / (1 + i * 0.5) + i * 1.2));
      });
      points.push(new Vector3());
      points.sort((a, b) => a.z - b.z);
      for (const p of points) {
        if (p.lengthSq() === 0) sphere(ctx, 0, 0, 29, 'teal', symbol);
        else sphere(ctx, p.x, p.y, (points.length > 30 ? 4.2 : 6.2) * (1 + p.z * 0.0015), '#337cda');
      }
    }
    if (playing) invalidate();
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointer = [e.clientX, e.clientY];
    invalidate();
  };
  canvas.onpointermove = (e) => {
    if (!pointer) return;
    rotation.premultiply(
      new Quaternion().setFromEuler(
        new Euler((pointer[1] - e.clientY) * 0.013, (e.clientX - pointer[0]) * 0.013, 0),
      ),
    );
    pointer = [e.clientX, e.clientY];
    invalidate();
  };
  canvas.onpointerup = canvas.onpointercancel = () => (pointer = null);
  invalidate();
  return {
    state,
    orbital(i) {
      state.orbital = i;
      particles = i < 0 ? [] : cloud(i);
      invalidate();
    },
    destroy() {
      cancelAnimationFrame(frame);
    },
  };
}

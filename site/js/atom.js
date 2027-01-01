import { Vector3, Quaternion, Euler } from 'three';
import { sphere } from './scene.js';
import { ELEMENT_COLORS, CATEGORY_COLORS } from './element-theme.js';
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

// Deterministic pseudo-random generator so the nucleus keeps the same
// packing between frames and visits.
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pack protons and neutrons into a sphere. Radius follows the empirical
// R = r0 * A^(1/3) law (r0 = 1.2 fm), scaled into world units.
export function packNucleus(protons, neutrons) {
  const total = protons + neutrons;
  if (!total) return { nucleons: [], radius: 0, nucleonRadius: 0 };
  const rand = seeded(protons * 7919 + neutrons * 104729 + 17);
  const radius = Math.max(10, 7.5 * Math.cbrt(total));
  const nucleonRadius = Math.max(2.4, (radius / Math.cbrt(total)) * 0.62);
  const minDist = nucleonRadius * 2.05;
  const nucleons = [];
  const kinds = [
    ...Array.from({ length: protons }, () => 'p'),
    ...Array.from({ length: neutrons }, () => 'n'),
  ];
  // Interleave kinds so protons are not clustered on one side.
  kinds.sort(() => rand() - 0.5);
  for (const kind of kinds) {
    let best = null;
    for (let tries = 0; tries < 60 && !best; tries++) {
      const u = rand() * 2 - 1,
        phi = rand() * Math.PI * 2,
        rr = radius * Math.cbrt(rand()) * 0.82;
      const s = Math.sqrt(1 - u * u);
      const p = new Vector3(rr * s * Math.cos(phi), rr * s * Math.sin(phi), rr * u);
      if (nucleons.every((n) => n.position.distanceToSquared(p) > minDist * minDist)) best = p;
    }
    nucleons.push({ kind, position: best || new Vector3() });
  }
  return { nucleons, radius, nucleonRadius };
}

export const NUCLEON_COLORS = { p: '#d64541', n: '#8d99ae' };
export const SPIN_COLORS = ['#337cda', '#7fb2e8'];

// Element color used by the Structure view: symbol override first, then the
// periodic-table category, so rings/electrons change with the element.
export function elementHue(symbol, category) {
  return ELEMENT_COLORS[symbol] || CATEGORY_COLORS[category] || '#7fb2e8';
}

export function atomScene(canvas, shells, symbol, opts = {}) {
  const ctx = canvas.getContext('2d'),
    size = 330,
    ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = canvas.height = size * ratio;
  ctx.scale(ratio, ratio);
  const protons = opts.protons ?? 0;
  const neutrons = opts.neutrons ?? 0;
  const hue = elementHue(symbol, opts.category);
  const hueSoft = hue + '8a';
  let nucleus = packNucleus(protons, neutrons);
  let playing = opts.playing ?? true,
    flat = false,
    rings = true,
    showNucleus = protons > 0,
    tempFactor = 0,
    zoom = 1,
    pan = { x: 0, y: 0 },
    targetZoom = 1,
    targetPan = { x: 0, y: 0 },
    focus = null, // {kind:'nucleon'|'electron', index, shell}
    hits = [];
  const state = {
    orbital: -1,
    speed: opts.speed ?? 0.6,
    get playing() { return playing; },
    set playing(value) { playing = value; last = 0; invalidate(); },
    get rings() { return rings; },
    set rings(value) { rings = value; invalidate(); },
    get flat() { return flat; },
    set flat(value) { flat = value; invalidate(); },
    get nucleus() { return showNucleus; },
    set nucleus(value) { showNucleus = value; invalidate(); },
    get tempFactor() { return tempFactor; },
    set tempFactor(value) { tempFactor = Math.max(0, Math.min(1, value)); invalidate(); },
    get zoom() { return zoom; },
    get focus() { return focus; },
  };
  let rotation = new Quaternion().setFromEuler(new Euler(0.48, 0.25, 0.25)),
    time = 0,
    frame,
    last = 0,
    pointer = null,
    downAt = null,
    particles = [];
  const vec = new Vector3();
  function invalidate() {
    frame ??= requestAnimationFrame(draw);
  }
  const animating = () =>
    Math.abs(targetZoom - zoom) > 0.005 ||
    Math.abs(targetPan.x - pan.x) > 0.5 ||
    Math.abs(targetPan.y - pan.y) > 0.5;
  function resetView() {
    targetZoom = 1;
    targetPan = { x: 0, y: 0 };
    focus = null;
    invalidate();
  }
  function focusOn(hit) {
    focus = hit;
    targetZoom = hit.kind === 'nucleon' ? 5.5 : 3.2;
    targetPan = { x: -hit.p.x * targetZoom, y: -hit.p.y * targetZoom };
    invalidate();
  }
  function draw(now) {
    frame = null;
    const step = last ? Math.min(50, now - last) : 0;
    last = now;
    if (state.playing) time += step * 0.001 * state.speed * (1 + tempFactor * 1.5);
    // Ease the camera toward its target so zoom/focus animate smoothly.
    if (animating()) {
      zoom += (targetZoom - zoom) * 0.18;
      pan.x += (targetPan.x - pan.x) * 0.18;
      pan.y += (targetPan.y - pan.y) * 0.18;
      if (!animating()) { zoom = targetZoom; pan = { ...targetPan }; }
    }
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(size / 2 + pan.x, size / 2 + pan.y);
    ctx.scale(zoom, zoom);
    hits = [];
    if (state.orbital >= 0) {
      ctx.fillStyle = '#10111d';
      ctx.fillRect(-165 - pan.x / zoom, -165 - pan.y / zoom, 330 / zoom, 330 / zoom);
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
        const point = (t) => {
          const jitter = tempFactor ? 1 + 0.07 * tempFactor * Math.sin(time * 3 + t * 3 + i) : 1;
          return new Vector3(radius * jitter * Math.cos(t), radius * jitter * Math.sin(t), 0).applyQuaternion(q);
        };
        if (state.rings) {
          ctx.beginPath();
          for (let j = 0; j <= 128; j++) {
            const p = point((j * Math.PI) / 64);
            ctx.lineTo(p.x, p.y);
          }
          ctx.strokeStyle = tempFactor > 0.05 ? '#c0564a8a' : hueSoft;
          ctx.lineWidth = 1.2 / zoom;
          ctx.stroke();
        }
        for (let j = 0; j < count; j++)
          points.push({
            p: point((j * 2 * Math.PI) / count + time / (1 + i * 0.5) + i * 1.2),
            shell: i,
            spin: j % 2,
            phase: (j * 2 * Math.PI) / count,
          });
      });
      const drawables = [];
      if (showNucleus && nucleus.nucleons.length) {
        for (const [index, n] of nucleus.nucleons.entries()) {
          const p = n.position.clone().applyQuaternion(state.flat ? new Quaternion() : rotation);
          drawables.push({ kind: 'nucleon', index, p, r: nucleus.nucleonRadius, color: NUCLEON_COLORS[n.kind], sign: n.kind === 'p' ? '+' : '0' });
        }
      } else {
        drawables.push({ kind: 'core', p: new Vector3(), r: 29, color: hue, sign: symbol });
      }
      for (const e of points)
        drawables.push({ kind: 'electron', p: e.p, shell: e.shell, spin: e.spin, phase: e.phase, r: (points.length > 30 ? 4.2 : 6.2) * (1 + e.p.z * 0.0015), color: e.spin ? hue : '#ffffff' });
      drawables.sort((a, b) => a.p.z - b.p.z);
      for (const d of drawables) {
        const focused = focus && focus.kind === d.kind && focus.index === d.index;
        if (focused) {
          ctx.beginPath();
          ctx.arc(d.p.x, d.p.y, d.r + 4 / zoom, 0, Math.PI * 2);
          ctx.strokeStyle = '#f0a128';
          ctx.lineWidth = 1.6 / zoom;
          ctx.stroke();
        }
        if (d.kind === 'electron' && tempFactor > 0.05) {
          ctx.beginPath();
          ctx.arc(d.p.x, d.p.y, d.r * (1.6 + tempFactor), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(240,161,40,${0.16 * tempFactor})`;
          ctx.fill();
        }
        const label = d.kind === 'core' ? symbol : d.r * zoom > 10 ? d.sign : '';
        sphere(ctx, d.p.x, d.p.y, d.r, d.color, label);
        hits.push({ ...d, sx: d.p.x, sy: d.p.y });
      }
    }
    ctx.restore();
    if (playing || animating()) invalidate();
  }
  const toWorld = (e) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * (size / rect.width) - size / 2 - pan.x) / zoom,
      y: ((e.clientY - rect.top) * (size / rect.height) - size / 2 - pan.y) / zoom,
    };
  };
  function pick(e) {
    const { x, y } = toWorld(e);
    return hits.slice().reverse().find((h) => Math.hypot(h.sx - x, h.sy - y) < Math.max(h.r, 6 / zoom));
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointer = [e.clientX, e.clientY];
    downAt = { hit: pick(e), x: e.clientX, y: e.clientY };
    invalidate();
  };
  canvas.onpointermove = (e) => {
    if (!pointer) return;
    const dx = e.clientX - pointer[0],
      dy = e.clientY - pointer[1];
    if (downAt?.hit && downAt.hit.kind !== 'core') {
      // Dragging a particle pans the camera so it can be followed.
      targetPan = { x: targetPan.x + dx, y: targetPan.y + dy };
      pan = { ...targetPan };
    } else {
      rotation.premultiply(
        new Quaternion().setFromEuler(new Euler(dy * 0.013, dx * 0.013, 0)),
      );
    }
    pointer = [e.clientX, e.clientY];
    invalidate();
  };
  canvas.onpointerup = (e) => {
    const moved = downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 4;
    if (!moved && downAt?.hit && downAt.hit.kind !== 'core') focusOn(downAt.hit);
    pointer = null;
    downAt = null;
  };
  canvas.onpointercancel = () => { pointer = null; downAt = null; };
  canvas.onwheel = (e) => {
    e.preventDefault();
    targetZoom = Math.max(0.6, Math.min(9, targetZoom - e.deltaY * 0.002 * targetZoom));
    zoom = targetZoom;
    invalidate();
  };
  canvas.ondblclick = () => resetView();
  invalidate();
  return {
    state,
    orbital(i) {
      state.orbital = i;
      particles = i < 0 ? [] : cloud(i);
      if (i >= 0) { targetZoom = 1; targetPan = { x: 0, y: 0 }; zoom = 1; pan = { x: 0, y: 0 }; }
      invalidate();
    },
    focusShell(shellIndex) {
      const hit = hits.find((h) => h.kind === 'electron' && h.shell === shellIndex);
      if (hit) focusOn(hit);
    },
    resetView,
    zoomBy(factor) {
      targetZoom = Math.max(0.6, Math.min(9, targetZoom * factor));
      invalidate();
    },
    setShells(next) {
      shells = next;
      invalidate();
    },
    setNucleus(p, n) {
      nucleus = packNucleus(p, n);
      if (p > 0) showNucleus = true;
      invalidate();
    },
    destroy() {
      cancelAnimationFrame(frame);
    },
  };
}

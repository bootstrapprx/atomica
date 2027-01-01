import { Vector3, Quaternion, Euler } from 'three';
import { facing } from './geometry.js';
const TAU = 2 * Math.PI;
const colors = {
  O: '#df544c',
  C: '#505461',
  S: '#eabc39',
  Cl: '#61b659',
  F: '#6cc7ab',
  H: '#ccd5e6',
  N: '#466ddd',
  B: '#d99184',
  P: '#ec9452',
  Xe: '#976774',
  Br: '#995b3b',
};
export function sphere(ctx, x, y, r, color = 'silver', label = '') {
  const g = ctx.createRadialGradient(x - r * 0.32, y - r * 0.38, 0, x, y, r);
  if (color === 'silver') {
    g.addColorStop(0, '#f4f6fb');
    g.addColorStop(0.41, '#dee3ed');
    g.addColorStop(1, '#acb1bc');
  } else if (color === 'teal') {
    g.addColorStop(0, '#d5e6e6');
    g.addColorStop(0.17, '#76a8ac');
    g.addColorStop(0.36, '#216e75');
    g.addColorStop(1, '#175860');
  } else {
    g.addColorStop(0, 'white');
    g.addColorStop(0.45, color);
    g.addColorStop(1, color);
  }
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = g;
  ctx.fill();
  if (label) {
    ctx.fillStyle = ['H', 'S'].includes(label) ? '#253640' : '#fff';
    ctx.font = 'bold ' + Math.round(0.55 * r) + 'px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y + 0.19 * r);
  }
}
export function studio(canvas, { remove, angles }) {
  const ctx = canvas.getContext('2d');
  let rotation = facing(2),
    positions = [],
    groups = [],
    spec,
    display = {},
    factor = 1,
    drag = null,
    hits = [],
    center,
    scale;
  function project(v, i) {
    const p = v.clone().applyQuaternion(rotation).multiplyScalar(212);
    const focal = canvas.clientWidth <= 900 ? 1860 : 1380;
    const size = focal / (focal - p.z);
    return { x: p.x * size, y: p.y * size, z: p.z, r: 59.5 * size, i };
  }
  function draw() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      dpr = Math.min(devicePixelRatio, 2),
      small = w <= 900;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    center = [w / 2 - (small ? 29 : 0), small ? h * 0.297 : h / 2 + 1];
    scale =
      factor * (small ? Math.min((h / 900) * 0.54, (w - 58) / 740) : Math.min(h / 900, (w - 630) / 590, 1.3));
    if (!scale || !w || !h) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.translate(...center);
    ctx.scale(scale, scale);
    const nodes = positions.map(project);
    const bonds = nodes.filter((p) => groups[p.i]);
    const measures = [];
    for (const a of bonds)
      for (const b of bonds)
        if (a.i < b.i) {
          const angle = Math.round((positions[a.i].angleTo(positions[b.i]) * 1800) / Math.PI) / 10;
          measures.push(angle);
          if (display.angles) {
            ctx.beginPath();
            ctx.strokeStyle = '#748a99';
            ctx.lineWidth = 2;
            const u = Math.atan2(a.y, a.x),
              v = Math.atan2(b.y, b.x);
            const delta = Math.atan2(Math.sin(v - u), Math.cos(v - u));
            ctx.arc(0, 0, 105, u, u + delta, delta < 0);
            ctx.stroke();
            ctx.fillStyle = '#277d85';
            ctx.textAlign = 'center';
            ctx.font = 'bold 18px Arial';
            ctx.fillText(angle + '°', 144 * Math.cos(u + delta / 2), 144 * Math.sin(u + delta / 2));
          }
        }
    angles([...new Set(measures)].sort((a, b) => a - b));
    if (display.outline) {
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#7b9cbd';
      ctx.setLineDash([5, 6]);
      for (const [i, a] of nodes.entries())
        for (const b of nodes.slice(i + 1)) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      ctx.setLineDash([]);
    }
    for (const { x, y, i } of bonds) {
      ctx.save();
      ctx.rotate(Math.atan2(y, x));
      const len = Math.hypot(x, y);
      for (let k = 0; k < groups[i]; k++) {
        const off = (k - (groups[i] - 1) / 2) * 22,
          th = groups[i] === 1 ? 13 : 8;
        const g = ctx.createLinearGradient(0, off - th, 0, off + th);
        g.addColorStop(0, '#a2adbf');
        g.addColorStop(0.4, '#f0f3f9');
        g.addColorStop(1, '#96a1b3');
        ctx.fillStyle = g;
        ctx.fillRect(0, off - th, len, th * 2);
      }
      ctx.restore();
    }
    hits = [...nodes, { x: 0, y: 0, z: 0, i: -1, r: 80 }].sort((a, b) => a.z - b.z);
    for (const { x, y, r, i } of hits) {
      if (i !== -1 && !groups[i]) {
        if (!display.lone) continue;
        ctx.save();
        ctx.rotate(Math.atan2(y, x));
        const d = Math.hypot(x, y);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(d * 0.6, -r, d + r, -r, d + r, 0);
        ctx.bezierCurveTo(d + r, r, d * 0.6, r, 0, 0);
        ctx.fillStyle = '#82aaff77';
        ctx.fill();
        ctx.strokeStyle = '#678fea';
        ctx.stroke();
        for (let j of [-1, 1]) sphere(ctx, d, j * r * 0.32, 10, '#f1bb42');
        ctx.restore();
      } else {
        const atom = spec ? (i === -1 ? spec[1] : spec[2].split(' ')[i]) : '';
        sphere(ctx, x, y, r, colors[atom] || (i === -1 ? 'teal' : 'silver'), atom);
      }
    }
    if (display.polarity && bonds.length) {
      const dir = bonds.reduce((a, p) => a.add(positions[p.i]), new Vector3()).applyQuaternion(rotation);
      if (spec?.[1] === 'C' && spec[0] === 'Hydrogen cyanide')
        dir.copy(positions[1]).applyQuaternion(rotation);
      if (dir.length() > 0.01) {
        ctx.save();
        ctx.rotate(Math.atan2(dir.y, dir.x));
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(170, 0);
        ctx.moveTo(150, -14);
        ctx.lineTo(170, 0);
        ctx.lineTo(150, 14);
        ctx.moveTo(12, -12);
        ctx.lineTo(12, 12);
        ctx.strokeStyle = '#f0a128';
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.restore();
      }
    }
  }
  const coords = (e) => [(e.clientX - center[0]) / scale, (e.clientY - center[1]) / scale];
  function pick(e) {
    const [x, y] = coords(e);
    return (
      hits
        .slice()
        .reverse()
        .find((a) => (a.i < 0 || groups[a.i] || display.lone) && Math.hypot(a.x - x, a.y - y) < a.r)?.i ?? -1
    );
  }
  const spin = (x, y) => {
    rotation.premultiply(new Quaternion().setFromEuler(new Euler(-y * 0.009, x * 0.009, 0))).normalize();
    draw();
  };
  canvas.onpointerdown = (e) => {
    drag = { x: e.clientX, y: e.clientY, i: pick(e) };
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    if (drag.i < 0) spin(e.clientX - drag.x, e.clientY - drag.y);
    else {
      let [x, y] = coords(e);
      const z = Math.sqrt(Math.max(0, 212 ** 2 - x * x - y * y));
      const p = new Vector3(x, y, z * (project(positions[drag.i]).z < 0 ? -1 : 1)).normalize();
      positions[drag.i] = p.applyQuaternion(rotation.clone().invert());
      draw();
    }
    drag.x = e.clientX;
    drag.y = e.clientY;
  };
  canvas.onpointerup = canvas.onpointercancel = () => {
    drag = null;
  };
  canvas.ondblclick = (e) => {
    const i = pick(e);
    if (i >= 0) remove(i);
    else {
      rotation = facing(groups.length);
      draw();
    }
  };
  canvas.onkeydown = (e) => {
    if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      spin({ ArrowRight: 14, ArrowLeft: -14 }[e.key] || 0, { ArrowUp: -14, ArrowDown: 14 }[e.key] || 0);
    }
  };
  canvas.onwheel = (e) => {
    e.preventDefault();
    factor = Math.max(0.48, Math.min(1.6, factor - e.deltaY * 0.001));
    draw();
  };
  new ResizeObserver(draw).observe(canvas);
  return {
    update(b, g, mode, real) {
      groups = b;
      positions = g.positions;
      spec = real;
      display = mode;
      rotation = real ? new Quaternion().setFromEuler(new Euler(0.2, 0.25, 0.85)) : facing(b.length);
      factor = 1;
      draw();
    },
    options(next) {
      display = next;
      draw();
    },
    zoom(s) {
      factor = s;
      draw();
    },
  };
}

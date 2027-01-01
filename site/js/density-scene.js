import { sampleField } from './density-model.js';
import { elementPalette, shellPaletteFor, displayNucleusRadiusPm } from './element-theme.js';

export const shellColors = ['#fbe946', '#64eac8', '#69adef', '#fd8dbf', '#ee9d58', '#b3ed69', '#ac9af3'];
// Fallback (no element) keeps the previous heat palette.
const fallbackPalette = [
  '#f5ffd6', '#fffdb5', '#ecff43', '#fff008', '#eaba02', '#95ea06',
  '#24c999', '#00a7bc', '#2261c2', '#f63b91', '#f87611',
];

// Coordinates are in picometres. Only the camera and the decorative streaks
// change on each frame. A paused scene is redrawn solely on user input.
export function densityScene(canvas, prefs) {
  const ctx = canvas.getContext('2d', { alpha: false });
  let playing = prefs.playing,
    time = 0,
    last = 0,
    frame,
    disposed = false;
  let width, height, dpr, field, colors, batches, trails, mode;
  let yaw = -0.42,
    tilt = 0.31,
    zoom = 1,
    pointer = null,
    shape = null,
    nucleusInfo = null; // {protons, neutrons, symbol} — drawn at the center
  function invalidate() {
    if (frame == null && !disposed) frame = requestAnimationFrame(draw);
  }
  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    invalidate();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  function setField(levels, nextMode, orbital, element = null) {
    mode = nextMode;
    shape = orbital;
    if (element) {
      nucleusInfo = {
        protons: element.n || 0,
        neutrons: Math.max(0, (element.isotope || element.n || 1) - (element.n || 0)),
        symbol: element.s || '',
      };
    }
    field = sampleField(levels, orbital, width < 430 ? 15600 : 32000);
    colors =
      mode === 'shells'
        ? element
          ? shellPaletteFor(element)
          : shellColors
        : mode === 'orbitals'
          ? ['#80fff7', '#42ccfb', '#e77eff', '#ffb3e4']
          : element
            ? elementPalette(element)
            : fallbackPalette;
    batches = colors.map(() => []);
    const { points, extent } = field;
    for (let i = 0; i < points.length; i += 6) {
      let color;
      if (mode === 'shells') color = points[i + 4] - 1;
      else if (mode === 'orbitals') color = (points[i + 5] > 0 ? 0 : 2) + (Math.random() < 0.35 ? 1 : 0);
      else {
        const fraction = points[i + 3] / extent;
        const jitter = Math.random();
        // Inner (denser) samples get the bright end of the element palette.
        color = Math.max(0, Math.min(colors.length - 1, Math.floor((1 - fraction) * 3.2 + jitter * 1.6)));
      }
      batches[color].push(i);
    }
    reset();
    return field.peakPm;
  }

  function draw(now) {
    frame = undefined;
    if (!width || !height || !field) return;
    if (playing && last && now - last < 31) return invalidate();
    if (playing && last) time += Math.min(80, now - last) * 0.001 * prefs.speed;
    last = now;
    const { points, extent } = field;
    const size = Math.min(width, height);
    const scale = (size * (mode === 'density' ? 0.67 : 0.46) * zoom) / extent;
    const rotation = yaw + time * 0.21;
    const ca = Math.cos(rotation),
      sa = Math.sin(rotation),
      cb = Math.cos(tilt),
      sb = Math.sin(tilt);
    ctx.setTransform(dpr, 0, 0, dpr, width * dpr * 0.5, height * dpr * 0.5);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#05060b';
    ctx.fillRect(-width, -height, width * 2, height * 2);

    const dot = Math.max(1, Math.min(1.45, size / 405));
    for (let k = colors.length - 1; k >= 0; k--) {
      const ids = batches[k];
      ctx.fillStyle = colors[k];
      ctx.globalAlpha = mode !== 'density' ? 0.66 : k < 3 ? 0.92 : k < 6 ? 0.79 : 0.69;
      for (let j = 0; j < ids.length; j++) {
        const i = ids[j];
        const x = (ca * points[i] + sa * points[i + 2]) * scale;
        const y = (cb * points[i + 1] + sb * (sa * points[i] - ca * points[i + 2])) * scale;
        if (Math.abs(x) > width / 2 || Math.abs(y) > height / 2) continue;
        const r = j % 6 ? dot : dot * 1.46;
        ctx.fillRect(x - r / 2, y - r / 2, r, r);
      }
    }

    // Nucleus drawn OVER the cloud so the center is always readable:
    // red protons and gray-blue neutrons inside a soft glow, radius by
    // A^(1/3) (exaggerated scale, see element-theme.js). For light nuclei
    // individual nucleons are shown; for heavy ones a shaded core with a
    // proton/neutron speckle reads better than hundreds of tiny balls.
    if (nucleusInfo && nucleusInfo.protons > 0) {
      const rn = displayNucleusRadiusPm(nucleusInfo.protons, nucleusInfo.neutrons, extent) * scale;
      if (rn > 2) {
        ctx.globalAlpha = 1;
        const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, rn * 2.2);
        glow.addColorStop(0, 'rgba(255,110,80,0.28)');
        glow.addColorStop(1, 'rgba(255,110,80,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, rn * 2.2, 0, Math.PI * 2);
        ctx.fill();
        const total = nucleusInfo.protons + nucleusInfo.neutrons;
        const core = ctx.createRadialGradient(-rn * 0.3, -rn * 0.35, rn * 0.1, 0, 0, rn);
        core.addColorStop(0, '#ffc4bb');
        core.addColorStop(0.5, '#d64541');
        core.addColorStop(1, '#7c8aa0');
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(0, 0, rn, 0, Math.PI * 2);
        ctx.fill();
        // Proton (red) / neutron (gray) speckle, deterministic per element.
        const seed = nucleusInfo.protons * 31 + nucleusInfo.neutrons * 17 + 7;
        let s = seed;
        const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
        const speck = Math.min(140, Math.max(10, total * 2));
        for (let i = 0; i < speck; i++) {
          const a = rnd() * Math.PI * 2;
          const rr = rn * Math.sqrt(rnd()) * 0.82;
          const isProton = rnd() < nucleusInfo.protons / total;
          ctx.fillStyle = isProton ? 'rgba(255,90,80,0.85)' : 'rgba(180,195,215,0.85)';
          ctx.beginPath();
          ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, Math.max(1, rn * 0.09), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, rn, 0, Math.PI * 2);
        ctx.stroke();
        if (rn > 20) {
          ctx.fillStyle = '#fff';
          ctx.font = `bold ${Math.max(9, Math.round(rn * 0.5))}px Arial`;
          ctx.textAlign = 'center';
          ctx.fillText(nucleusInfo.symbol, 0, rn * 0.18);
        }
      }
    }

    // Curved light accents are tied to sampled positions. They are optional
    // and deliberately subtle: short, sparse and in the element's own hue so
    // they never turn the cloud into a generic yellow/green tangle.
    if (trails && points.length) {
      ctx.strokeStyle = colors[2] || colors[0];
      const count = width < 430 ? 90 : 170;
      for (let j = 0; j < count; j++) {
        const i = 6 * Math.floor(((j * 0.61803398875) % 1) * (points.length / 6));
        const x = (ca * points[i] + sa * points[i + 2]) * scale;
        const y = (cb * points[i + 1] + sb * (sa * points[i] - ca * points[i + 2])) * scale;
        const length = Math.hypot(x, y);
        if (length < size * 0.035 || length > size * 0.99) continue;
        const wave = Math.sin(2.2 * time + 3.8 * j);
        const bend = 0.31 * wave + 0.14 * Math.cos(1.76 * j + time * 1.7);
        const end = 1.16 + 0.1 * Math.sin(5.1 * j + time);
        ctx.globalAlpha = 0.1 + (0.16 * (j % 7)) / 6;
        ctx.lineWidth = 0.8 * Math.min(1, size / 420);
        ctx.beginPath();
        ctx.moveTo(x * 0.66 - y * bend * 0.29, y * 0.66 + x * bend * 0.29);
        ctx.bezierCurveTo(
          x * 0.74 + y * bend * 0.52,
          y * 0.74 - x * bend * 0.52,
          x * 0.8 - y * bend * 0.38,
          y * 0.8 + x * bend * 0.38,
          x,
          y,
        );
        ctx.bezierCurveTo(
          x * 1.2 + y * bend * 0.38,
          y * 1.2 - x * bend * 0.38,
          x * 1.15 - y * bend,
          y * 1.15 + x * bend,
          x * end + y * bend * 0.6,
          y * end - x * bend * 0.6,
        );
        ctx.stroke();
      }
    }
    if (playing && points.length) invalidate();
  }
  function changeZoom(amount) {
    zoom = Math.max(0.35, Math.min(4, zoom * amount));
    invalidate();
  }
  canvas.onwheel = (event) => {
    event.preventDefault();
    changeZoom(Math.exp(-event.deltaY * 0.001));
  };
  canvas.onpointerdown = (event) => {
    canvas.setPointerCapture(event.pointerId);
    pointer = [event.clientX, event.clientY];
  };
  canvas.onpointermove = (event) => {
    if (!pointer) return;
    yaw += (event.clientX - pointer[0]) * 0.009;
    tilt += (event.clientY - pointer[1]) * 0.009;
    pointer = [event.clientX, event.clientY];
    invalidate();
  };
  canvas.onpointerup = canvas.onlostpointercapture = canvas.onpointercancel = () => (pointer = null);
  function reset() {
    // Present the lobes side by side on first selection, especially for pz and dz².
    yaw = shape === null ? -0.42 : [3, 6, 8, 11, 12].includes(shape) ? 1.42 : -0.18;
    tilt = shape === null ? 0.31 : [5, 10].includes(shape) ? 1.42 : 0.18;
    time = 0;
    zoom = 1;
    invalidate();
  }
  canvas.ondblclick = reset;
  canvas.onkeydown = (event) => {
    if (event.key.startsWith('Arrow')) {
      event.preventDefault();
      event.stopPropagation();
      yaw += { ArrowLeft: -0.18, ArrowRight: 0.18 }[event.key] || 0;
      tilt += { ArrowUp: -0.18, ArrowDown: 0.18 }[event.key] || 0;
      invalidate();
    }
  };
  return {
    setField,
    reset,
    changeZoom,
    motion(value) {
      playing = value;
      last = 0;
      invalidate();
    },
    streaks(value) {
      trails = value;
      invalidate();
    },
    destroy() {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
    },
  };
}

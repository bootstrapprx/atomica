import { AMINO_ACIDS, analyzeProtein, cleanSequence, STRUCTURE_INFO } from './protein.js';

// Schematic protein ribbon: residues laid along a gentle backbone wave,
// coloured by secondary structure. Drag rotates the wave phase; the
// hydrophobicity profile is drawn below in the same component.
export function mountProtein(canvas, sequence) {
  const ctx = canvas.getContext('2d');
  const W = 660, H = 300, ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * ratio; canvas.height = H * ratio;
  ctx.scale(ratio, ratio);
  let data = analyzeProtein(sequence);
  let phase = 0, pointer = null, frame;
  function draw() {
    frame = null;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#10111d';
    ctx.fillRect(0, 0, W, H);
    const seq = data.seq;
    if (!seq.length) {
      ctx.fillStyle = '#9aa7bd'; ctx.font = '16px Arial'; ctx.textAlign = 'center';
      ctx.fillText('—', W / 2, H / 2);
      return;
    }
    const n = seq.length;
    const step = Math.min(30, (W - 80) / Math.max(1, n - 1));
    const pts = [...seq].map((c, i) => {
      const x = 40 + i * step;
      const y = 92 + Math.sin(i * 0.55 + phase) * 40 + Math.cos(i * 0.21 + phase * 0.6) * 14;
      return { x, y, c, i };
    });
    // backbone
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.strokeStyle = '#aebad2'; ctx.lineWidth = 4; ctx.stroke();
    // helix turns hint: short perpendicular ticks on H runs
    for (const p of pts) {
      const s = data.structure[p.i];
      const color = STRUCTURE_INFO[s][2];
      ctx.beginPath(); ctx.arc(p.x, p.y, s === 'C' ? 8 : 10, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      if (step >= 11) {
        ctx.fillStyle = '#fff'; ctx.font = 'bold 8px Arial'; ctx.textAlign = 'center';
        ctx.fillText(p.c, p.x, p.y + 3);
      }
      if (s === 'H') {
        ctx.beginPath();
        ctx.moveTo(p.x - 6, p.y + 12); ctx.lineTo(p.x + 6, p.y + 12);
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      }
    }
    // hydrophobicity profile
    const base = 245, amp = 34;
    ctx.strokeStyle = '#3a465e'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(40, base); ctx.lineTo(W - 40, base); ctx.stroke();
    ctx.beginPath();
    data.profile.forEach((v, i) => {
      const x = 40 + i * step, y = base - v * amp / 4.5;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.strokeStyle = '#f0a128'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#9aa7bd'; ctx.font = '11px Arial'; ctx.textAlign = 'left';
    ctx.fillText('hydrophobicity (Kyte–Doolittle)', 40, base + 22);
    canvas.setAttribute('aria-label', `${n} residues · ${data.weight.toFixed(1)} Da`);
  }
  function invalidate() { frame ??= requestAnimationFrame(draw); }
  canvas.onpointerdown = (e) => { canvas.setPointerCapture(e.pointerId); pointer = e.clientX; };
  canvas.onpointermove = (e) => {
    if (pointer == null) return;
    phase += (e.clientX - pointer) * 0.01;
    pointer = e.clientX;
    invalidate();
  };
  canvas.onpointerup = canvas.onpointercancel = () => (pointer = null);
  invalidate();
  return {
    setSequence(next) { data = analyzeProtein(cleanSequence(next)); invalidate(); return data; },
    get data() { return data; },
    destroy() { cancelAnimationFrame(frame); },
  };
}
export { AMINO_ACIDS };

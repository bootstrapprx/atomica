const metals = [
  ['Li', 'Lithium', 'Crimson', '#ff305f'],
  ['Ca', 'Calcium', 'Orange-red', '#ff7432'],
  ['Na', 'Sodium', 'Yellow', '#ffda33'],
  ['Ba', 'Barium', 'Apple green', '#97ef42'],
  ['Cu', 'Copper', 'Blue-green', '#38eacc'],
  ['K', 'Potassium', 'Lilac', '#c38cff'],
];
const $ = (s) => document.querySelector(s),
  buttons = [...document.querySelectorAll('nav button')];
const canvas = $('canvas'),
  ctx = canvas.getContext('2d');
let mode = 0,
  choice = 0,
  offset = 0,
  last;
new ResizeObserver(() => {
  canvas.width = canvas.clientWidth * 2;
  canvas.height = canvas.clientHeight * 2;
}).observe(canvas);
function change(i) {
  mode = i;
  buttons.forEach((b, j) => b.classList.toggle('active', i === j));
  if (i === 2) choice = Math.floor(Math.random() * metals.length);
  $('h1').textContent = i === 2 ? 'Identify the element' : i ? metals[choice][1] : buttons[i].textContent;
  $('section').innerHTML = metals
    .map(
      ([s, n], j) => `<button class="${j === choice && i !== 2 && i ? 'active' : ''}">${s} · ${n}</button>`,
    )
    .join('');
  $('p').textContent =
    i === 3
      ? 'Excited atoms emit characteristic wavelengths of light. ' +
        metals[choice][1] +
        ' · ' +
        metals[choice][2]
      : i === 1
        ? metals[choice][2]
        : '';
  [...document.querySelectorAll('section button')].forEach(
    (b, j) =>
      (b.onclick = () => {
        if (mode === 2) {
          $('p').textContent = choice === j ? 'Correct!' : 'Try again';
          if (choice === j) {
            const next = document.createElement('button');
            next.textContent = 'Next →';
            next.onclick = () => change(2);
            $('p').append(' ', next);
          }
        } else {
          choice = j;
          change(mode || 1);
        }
      }),
  );
}
buttons.forEach((b, i) => (b.onclick = () => change(i)));
$('#reset').onclick = () => {
  offset = 0;
  choice = 0;
  change(0);
};
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  last = e.clientX;
};
canvas.onpointermove = (e) => {
  if (last !== undefined) {
    offset = Math.min(70, Math.max(-70, offset + e.clientX - last));
    last = e.clientX;
  }
};
canvas.onpointerup = () => (last = undefined);
function draw(t) {
  const w = canvas.width,
    h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const list = mode ? [metals[choice]] : metals;
  list.forEach(([s, , , color], i) => {
    const x = (w * (i + 0.5)) / list.length + offset,
      y = h * 0.78,
      k = Math.min(h * 0.33, (w / list.length) * 0.41);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 35; j++) {
      const f = (t / 1150 + j / 35) % 1,
        a = Math.sin(j * 33 + t * 0.002) * (0.24 - 0.13 * f),
        b = -1.9 * f;
      const r = 0.66 * (1 - f) + 0.12,
        g = ctx.createRadialGradient(a, b, 0, a, b, r);
      g.addColorStop(0, color + '6a');
      g.addColorStop(0.38, color + '20');
      g.addColorStop(1, color + '00');
      ctx.fillStyle = g;
      ctx.fillRect(a - r, b - r, 2 * r, 2 * r);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#51495c';
    ctx.fillRect(-0.43, 0.08, 0.86, 0.22);
    ctx.fillStyle = '#ada9ba';
    ctx.fillRect(-0.46, 0.04, 0.92, 0.07);
    ctx.restore();
    if (mode !== 2) {
      ctx.font = 'bold 27px Arial';
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.fillText(s, x, h * 0.97);
    }
  });
  requestAnimationFrame(draw);
}
change(0);
requestAnimationFrame(draw);

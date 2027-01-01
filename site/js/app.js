// iPhone marketing page: reveal each scene's copy as it reaches the middle,
// mirroring the original's scroll-position toggle (copy is hidden at top).
const scenes = Array.from(document.querySelectorAll('.app-scene'));
const hint = document.querySelector('.app-scroll-hint');

let centres = [];
function measure() {
  centres = scenes.map((s) => {
    const r = s.getBoundingClientRect();
    return r.top + window.scrollY + r.height / 2;
  });
}

function update() {
  const vh = window.innerHeight;
  const mid = window.scrollY + vh / 2;
  scenes.forEach((scene, i) => {
    const offset = (centres[i] - mid) / vh;
    scene.classList.toggle('on', Math.abs(offset) < 0.45);
  });
  if (hint) hint.classList.toggle('gone', window.scrollY > 40);
}

let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { update(); ticking = false; });
}

window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', () => { measure(); update(); });
measure();
update();

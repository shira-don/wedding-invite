const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const TINTS = [['#ffffff', '#e7dcf3'], ['#f3e6f7', '#c9aee6'], ['#fbe9ef', '#eab9cc'], ['#efe7fb', '#b598dc'], ['#fffaf2', '#efdcc6']];

// Pre-draw one sprite per tint so each frame only stamps images.
const sprites = TINTS.map(([inner, outer]) => {
  const s = document.createElement('canvas'), w = 64, h = 96;
  s.width = w; s.height = h;
  const c = s.getContext('2d');
  c.translate(w / 2, h / 2);
  const g = c.createRadialGradient(-6, -14, 4, 0, 0, 52);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(0, -44);
  c.bezierCurveTo(30, -30, 28, 22, 2, 44);
  c.quadraticCurveTo(0, 38, -2, 44);
  c.bezierCurveTo(-28, 22, -30, -30, 0, -44);
  c.fill();
  c.strokeStyle = 'rgba(150,110,180,.18)';
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(0, -36);
  c.quadraticCurveTo(4, 0, 0, 38);
  c.stroke();
  return s;
});

let W, H, petals = [];
const rnd = (a, b) => a + Math.random() * (b - a);
function spawn(p, anywhere) {
  const depth = Math.random();   // 0 = far and small, 1 = near and large
  Object.assign(p, {
    x: rnd(-.1, 1.05) * W,
    y: anywhere ? rnd(-.1, 1) * H : rnd(-.15, -.03) * H,
    size: (.028 + depth * .04) * H,
    fall: (.03 + depth * .05) * H,
    drift: rnd(.02, .06) * W,
    sway: rnd(.25, .6), phase: rnd(0, 6.28),
    spin: rnd(-1.2, 1.2), angle: rnd(0, 6.28),
    flip: rnd(.8, 2), alpha: .75 + depth * .25,
    sprite: sprites[Math.floor(Math.random() * sprites.length)],
  });
  return p;
}

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.round(W * H / 30000);
  petals = Array.from({ length: count }, () => spawn({}, true));
}

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, .05), t = now / 1000;
  last = now;
  ctx.clearRect(0, 0, W, H);
  for (const p of petals) {
    p.y += p.fall * dt;
    p.x += (p.drift * .35 + Math.sin(t * p.sway + p.phase) * p.drift) * dt;
    p.angle += p.spin * dt;
    if (p.y > H + p.size * 2 || p.x > W + p.size * 3) spawn(p, false);
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.scale(1, .35 + .65 * Math.abs(Math.cos(t * p.flip + p.phase)));   // tumbling: the petal turns edge-on and back
    ctx.drawImage(p.sprite, -p.size / 3, -p.size / 2, p.size * 2 / 3, p.size);
    ctx.restore();
  }
  requestAnimationFrame(frame);
}

resize();
addEventListener('resize', resize);
document.addEventListener('keydown', e => {
  if (e.key.toLowerCase() !== 'f') return;
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen().catch(() => {});
});
requestAnimationFrame(frame);

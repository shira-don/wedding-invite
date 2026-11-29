const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const TINTS = [['#f6eefc', '#c7a9ea'], ['#f3e6f7', '#b48fdf'], ['#fbe9ef', '#e6a6c0'], ['#efe7fb', '#a383d6'], ['#fdeef3', '#efb8cb']];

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

// Sage leaves to match the greenery in the corner bouquets.
const leaves = [['#c3d3b8', '#6f8f69'], ['#b4c8aa', '#5d7d58'], ['#d0dcc6', '#86a07e']].map(([light, dark]) => {
  const s = document.createElement('canvas'), w = 64, h = 96;
  s.width = w; s.height = h;
  const c = s.getContext('2d');
  c.translate(w / 2, h / 2);
  const g = c.createLinearGradient(-16, 0, 16, 0);
  g.addColorStop(0, light);
  g.addColorStop(1, dark);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(0, -46);
  c.bezierCurveTo(22, -24, 20, 20, 0, 42);
  c.bezierCurveTo(-20, 20, -22, -24, 0, -46);
  c.fill();
  c.strokeStyle = 'rgba(60,85,55,.35)';
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(0, -40);
  c.lineTo(0, 46);
  for (let y = -26; y <= 22; y += 12) {
    c.moveTo(0, y + 6); c.lineTo(11, y - 2);
    c.moveTo(0, y + 6); c.lineTo(-11, y - 2);
  }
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
    sprite: (pool => pool[Math.floor(Math.random() * pool.length)])(Math.random() < .3 ? leaves : sprites),
  });
  return p;
}

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.round(W * H / 9000);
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

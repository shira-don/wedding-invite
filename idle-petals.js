const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
// Watercolor petals and leaves cut from Canva graphics, so they match the bouquet art.
const load = names => names.map(n => Object.assign(new Image(), { src: `images/petals/${n}.png` }));
let sprites = load(['petal-white', 'petal-sheer', 'petal-sheer-lilac', 'petal-pink', 'petal-pink-lilac', 'petal-curl', 'petal-curl-lilac']);
let leaves = load(['leaf-dark', 'leaf-pale']);

let W, H, petals = [];
const rnd = (a, b) => a + Math.random() * (b - a);
function spawn(p, anywhere) {
  const depth = Math.random();   // 0 = far and small, 1 = near and large
  Object.assign(p, {
    x: rnd(-.1, 1.05) * W,
    y: anywhere ? rnd(-.1, 1) * H : rnd(-.15, -.03) * H,
    size: (.035 + depth * .045) * H,   // longest side
    fall: (.03 + depth * .05) * H,
    drift: rnd(.02, .06) * W,
    sway: rnd(.25, .6), phase: rnd(0, 6.28),
    spin: rnd(-1.2, 1.2), angle: rnd(0, 6.28),
    flip: rnd(.8, 2), alpha: .8 + depth * .2, mirror: Math.random() < .5 ? -1 : 1,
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
    ctx.scale(p.mirror, .35 + .65 * Math.abs(Math.cos(t * p.flip + p.phase)));   // tumbling: the petal turns edge-on and back
    const img = p.sprite, k = p.size / Math.max(img.naturalWidth, img.naturalHeight);
    ctx.drawImage(img, -img.naturalWidth * k / 2, -img.naturalHeight * k / 2, img.naturalWidth * k, img.naturalHeight * k);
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
// Start with whatever loaded, so one missing image can't stop the whole animation.
Promise.allSettled([...sprites, ...leaves].map(i => i.decode())).then(() => {
  const ok = i => i.naturalWidth > 0;
  sprites = sprites.filter(ok); leaves = leaves.filter(ok);
  if (!leaves.length) leaves = sprites;
  if (!sprites.length) sprites = leaves;
  if (sprites.length) { petals.forEach(p => spawn(p, true)); requestAnimationFrame(frame); }
});

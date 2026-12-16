// Far Out background: plugs Ayden's living-sky map (farout-sky.js + farout-actors.js + farout-atlas.png)
// into the game, and flies the rocket: it waits on the launch pad, blasts off on your first guess,
// then really flies (speeds up, slows down, flame, smoke trail) as your score climbs.
(function () {
  const ZONES = ['Earth', 'Low Orbit', 'Moon', 'Mars', 'Deep Space', 'Far Out', 'Beyond'];
  const UNITS_PER_ZONE = 1500; // zones are spread far apart
  const GROUND = 149;     // ground line in the map, below the camera anchor
  let PAD_VIEW = -121;  // camera offset that shows the launch pad near the top of the screen
  let LIFT = 46;        // how far the rocket rises on screen before the camera starts following
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let C, X, art, rocketImg = null, draw = null, last = 0, time = 0;
  let h = 0, v = 0, target = 0, launched = false, launchAt = 0, smoke = [];
  window.FAR_OUT_ROCKET_Y = 0.24;

  function size() {
    if (!C) return;
    C.width = Math.max(480, Math.round(700 * innerWidth / innerHeight));
    C.height = Math.round(C.width * innerHeight / innerWidth);
    // At launch, push the city down so it reaches the bottom of the screen (no empty space under it).
    // The rocket then flies up the screen until it reaches its normal spot near the top, and the camera follows.
    const Y = Math.round(C.height * window.FAR_OUT_ROCKET_Y);
    PAD_VIEW = Math.max(-121, C.height - Y - 305);
    LIFT = PAD_VIEW + 167;
  }
  const camFor = hh => PAD_VIEW + Math.max(0, hh - LIFT);
  const zoneOf = s => ZONES[Math.max(0, Math.min(ZONES.length - 1, Math.floor(s / UNITS_PER_ZONE)))];
  const rnd = () => Math.random();
  // Cut the rocket out of the map image and erase the dark space behind it (flood fill from the edges),
  // so it doesn't show up as a box.
  function cutRocket() {
    const w = 60, hgt = 106, cv = document.createElement('canvas'); cv.width = w; cv.height = hgt;
    const g = cv.getContext('2d'); g.drawImage(art, 330, 1015, w, hgt, 0, 0, w, hgt);
    const d = g.getImageData(0, 0, w, hgt), p = d.data;
    const dark = i => { const r = p[i], gg = p[i + 1], b = p[i + 2]; return r + gg + b < 210 && b >= r - 6; };
    const seen = new Uint8Array(w * hgt), stack = [];
    for (let x = 0; x < w; x++) { stack.push(x, (hgt - 1) * w + x); }
    for (let y = 0; y < hgt; y++) { stack.push(y * w, y * w + w - 1); }
    while (stack.length) { const k = stack.pop(); if (seen[k]) continue; seen[k] = 1; const i = k * 4; if (!dark(i)) continue; p[i + 3] = 0;
      const x = k % w, y = (k / w) | 0; if (x > 0) stack.push(k - 1); if (x < w - 1) stack.push(k + 1); if (y > 0) stack.push(k - w); if (y < hgt - 1) stack.push(k + w); }
    // soften the leftover dark halo pixels next to the cut-out
    for (let k = 0; k < w * hgt; k++) { const i = k * 4; if (p[i + 3] && dark(i)) { const x = k % w, y = (k / w) | 0; const near = [k - 1, k + 1, k - w, k + w].some(n => n >= 0 && n < w * hgt && p[n * 4 + 3] === 0 && Math.abs((n % w) - x) <= 1); if (near) p[i + 3] = 0; } }
    g.putImageData(d, 0, 0); return cv;
  }

  function drawRocket(cam, dt) {
    const W = C.width, H = C.height, cx = W / 2;
    const anchor = Math.round(H * window.FAR_OUT_ROCKET_Y);
    const groundY = anchor + cam + GROUND;
    const speed = Math.min(1, Math.abs(v) / 260);
    const shake = launched && !reduce ? (Math.sin(time * 47) * 0.6 + Math.sin(time * 31) * 0.4) * (0.4 + speed * 1.4) : 0;
    const rw = 34, rh = rocketImg && rocketImg.naturalHeight ? Math.round(rw * rocketImg.naturalHeight / rocketImg.naturalWidth) : Math.round(rw * 106 / 60);
    const flameInSprite = rocketImg && rocketImg.naturalHeight ? Math.round(rh * 0.12) : 0;
    const bottom = Math.round(groundY - h), x = Math.round(cx - rw / 2 + shake), y = bottom - rh + flameInSprite;
    // launch pad under the rocket
    if (groundY - 4 < H + 10) {
      X.fillStyle = '#16182b'; X.fillRect(cx - 26, groundY - 3, 52, 5);
      X.fillStyle = '#8a8fa8'; X.fillRect(cx - 24, groundY - 2, 48, 2);
      X.fillStyle = '#ff5a3c'; for (let k = -22; k <= 20; k += 8) X.fillRect(cx + k, groundY - 2, 4, 2);
    }
    // smoke (kept in world space, so it trails behind as the rocket climbs)
    {
      const puff = !launched ? (rnd() < 0.15 ? 1 : 0) : Math.ceil(1 + speed * 4);
      for (let k = 0; k < puff; k++) smoke.push({ wx: (rnd() - 0.5) * (launched ? 8 : 34), wh: h - 2, vx: (rnd() - 0.5) * (launched ? 14 : 8), vh: launched ? -20 - rnd() * 30 : 6, r: launched ? 2 + rnd() * 2 : 1.5 + rnd(), life: 1 });
      smoke = smoke.filter(p => { p.life -= dt * (launched ? 0.9 : 0.6); p.wx += p.vx * dt; p.wh += p.vh * dt; p.r += dt * 4; return p.life > 0; });
      if (smoke.length > 260) smoke.splice(0, smoke.length - 260);
      for (const p of smoke) {
        const sx = cx + p.wx, sy = groundY - p.wh;
        if (sy < -20 || sy > H + 20) continue;
        X.globalAlpha = Math.max(0, p.life) * 0.7;
        X.fillStyle = p.life > 0.6 ? '#dfe3f2' : p.life > 0.3 ? '#a9aec8' : '#6c7194';
        const r = Math.round(p.r); X.fillRect(Math.round(sx - r), Math.round(sy - r), r * 2, r * 2);
      }
      X.globalAlpha = 1;
    }
    // flame
    if (launched || time - launchAt < 0) {
      const len = Math.round(10 + speed * 34 + rnd() * 6);
      for (let j = 0; j < len; j++) {
        const w = Math.max(1, Math.round((rw * 0.22) * (1 - j / len) + 1));
        X.fillStyle = j < len * 0.25 ? '#fffbd0' : j < len * 0.55 ? '#ffd23f' : j < len * 0.8 ? '#ff8c1a' : '#ff4422';
        if (j > len * 0.6 && rnd() < 0.3) continue;
        X.fillRect(Math.round(cx - w + shake), bottom - 4 + j, w * 2, 1);
      }
      X.globalAlpha = 0.18 + speed * 0.12; X.fillStyle = '#ffc04d'; X.beginPath(); X.arc(cx, bottom + 8, 6 + speed * 9, 0, Math.PI * 2); X.fill(); X.globalAlpha = 1;
    }
    if (rocketImg) X.drawImage(rocketImg, x, y, rw, rh);
    // speed lines when flying fast
    if (speed > 0.25 && !reduce) {
      X.fillStyle = '#ffffff';
      for (let k = 0; k < 10; k++) { X.globalAlpha = 0.25 + 0.35 * speed; X.fillRect(((k * 97 + Math.floor(time * 13) * 31) % W) | 0, ((k * 61 + time * 900) % H) | 0, 1, 8 + speed * 18); }
      X.globalAlpha = 1;
    }
  }

  function frame(ms) {
    requestAnimationFrame(frame);
    if (ms - last < 33) return; // ~30 fps, easier on school laptops
    const dt = Math.min(0.1, (ms - last) / 1000); last = ms;
    time += dt;
    // rocket physics: a spring toward the target height, so it accelerates and slows down like a real flight
    { const a = (target - h) * 7 - v * 5.2; v += a * dt; h += v * dt; if (Math.abs(target - h) < 0.4 && Math.abs(v) < 2) { h = target; v = 0; } }
    if (h < 0) { h = 0; v = 0; }
    const cam = camFor(h);
    if (draw) { try { draw(cam, time, false); } catch (e) { console.error(e); draw = null; } }
    else { X.fillStyle = '#141a3a'; X.fillRect(0, 0, C.width, C.height); }
    drawRocket(cam, dt);
    if (FO.onAlt) FO.onAlt(Math.max(0, h - LIFT * 0), zoneOf(Math.max(0, cam + 400))); // +400: name the zone you can see on screen
  }

  const FO = window.FOScene = {
    ALT_PER_POINT: 16, // every answer is a big jump: 25 pts ≈ half a screen, 45+ pts = a whole new part of the map
    init(canvas) {
      C = canvas; X = C.getContext('2d'); size(); addEventListener('resize', size);
      art = new Image();
      art.src = '/farout-atlas.png';
      const rs = new Image(); rs.src = '/fo-rocket.webp'; rs.decode().then(() => { rocketImg = rs; }).catch(() => {});
      art.decode().then(() => { if (!rocketImg) rocketImg = cutRocket(); if (typeof farOutSky === 'function') draw = farOutSky(C, art); X.imageSmoothingEnabled = false; })
        .catch(() => console.warn('Far Out map image did not load'));
      requestAnimationFrame(frame);
    },
    // Back on the launch pad (home screen / new game).
    reset() { launched = false; target = h = v = 0; smoke = []; },
    // Blast off (first guess). A small hop so it leaves the pad even before any points.
    launch() { if (launched) return; launched = true; launchAt = time; target = Math.max(target, 70); },
    // Fly to the height for this score (points * ALT_PER_POINT), plus the launch hop.
    setAlt(a) { if (!launched) return; target = 70 + Math.max(0, a); },
    // Jump straight there without flying (e.g. showing a finished run).
    jump(a) { launched = a > 0; target = h = a > 0 ? 70 + a : 0; v = 0; },
    launched: () => launched,
    zone: zoneOf,
  };
})();

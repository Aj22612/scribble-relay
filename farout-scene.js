// Far Out background: plugs Ayden's living-sky map (farout-sky.js + farout-actors.js + farout-atlas.png)
// into the game. The camera climbs smoothly with your score.
(function () {
  const ZONES = ['Earth', 'Low Orbit', 'Moon', 'Mars', 'Deep Space', 'Far Out', 'Beyond'];
  const UNITS_PER_ZONE = 500;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let C, draw = null, alt = 0, target = 0, last = 0, time = 0;
  window.FAR_OUT_ROCKET_Y = 0.24; // keep the rocket above the question card

  function size() {
    if (!C) return;
    C.width = Math.max(480, Math.round(700 * innerWidth / innerHeight));
    C.height = Math.round(C.width * innerHeight / innerWidth);
  }
  function frame(ms) {
    requestAnimationFrame(frame);
    if (ms - last < 33) return; // ~30 fps, easier on school laptops
    const dt = Math.min(0.1, (ms - last) / 1000); last = ms;
    if (!reduce) time += dt;
    alt += (target - alt) * (reduce ? 1 : Math.min(1, dt * 1.8));
    if (Math.abs(target - alt) < 0.5) alt = target;
    if (draw) { try { draw(alt, time, true); } catch (e) { console.error(e); draw = null; } }
    if (FO.onAlt) FO.onAlt(alt, zoneOf(alt));
  }
  const zoneOf = a => ZONES[Math.min(ZONES.length - 1, Math.floor(a / UNITS_PER_ZONE))];

  const FO = window.FOScene = {
    ALT_PER_POINT: 3.8, // a strong 700-point Daily reaches the Far Out zone
    init(canvas) {
      C = canvas; size(); addEventListener('resize', size);
      const art = new Image();
      art.src = '/farout-atlas.png';
      art.decode().then(() => { if (typeof farOutSky === 'function') draw = farOutSky(C, art); })
        .catch(() => console.warn('Far Out map image did not load'));
      requestAnimationFrame(frame);
    },
    setAlt(a) { target = Math.max(0, a); },
    jump(a) { target = alt = Math.max(0, a); },
    alt: () => alt,
    zone: zoneOf,
  };
})();

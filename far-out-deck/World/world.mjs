// Far Out • Tall World renderer (Squad Arcade).
// One continuous 1672 × 35,072 column: 13 zones × 3 tiles, a parallax front layer and placed sprites.
// The camera glides to any height, so the rocket can sit mid-zone or between zones.
// API: const v = flight(host, {onEvent}); v.ready; v.setPoints(p); v.fire(tier); v.sound(on); v.dispose()
const ROOT = new URL('./', import.meta.url).href
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = u => (u = clamp(u), u * u * (3 - 2 * u))
let worldData = null
async function manifest() {
  if (!worldData) worldData = fetch(ROOT + 'world.json').then(r => { if (!r.ok) throw Error('world.json ' + r.status); return r.json() })
  return worldData
}
export const NAMES = ['Dawn Pier', 'Cloud Sea', 'High Blue', 'Relay Nine', 'Earthrise', 'The Tether', 'Red Limb', 'The Quarry', 'The Crossing', 'The Caldera', 'Drift Gardens', 'The Sleeper', 'Last Light']
// Points → 0…1 of the climb. Early answers get a push; 350 is halfway, 700 is the top.
export function climb(points) { const x = clamp(points / 700); return x < .5 ? .5 * Math.pow(2 * x, .72) : x }

export function flight(host, { onEvent = () => {}, frame = host.parentElement } = {}) {
  const canvas = document.createElement('canvas')
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'
  host.append(canvas)
  const c = canvas.getContext('2d', { alpha: false })
  let w, W = 1672, H = 941, closed = false, raf = 0, last = 0, clock = 0
  let cam = 0, target = 0, tier = 0, firedAt = -99, missAt = -99, zoneNow = 0, drawn = false
  let resolveReady, rejectReady
  const ready = new Promise((a, b) => { resolveReady = a; rejectReady = b })
  ready.catch(() => {})
  // --- images: load what's near the camera, drop what's far away ---
  const pool = new Map(), bad = new Set()
  let serial = 0
  function img(file, priority) {
    let rec = pool.get(file)
    if (!rec) {
      const im = new Image(); im.decoding = 'async'
      if (priority) im.fetchPriority = 'high'
      rec = { im, ok: false, serial }
      im.onload = () => { rec.ok = true }
      im.onerror = () => { if (!bad.has(file)) { bad.add(file); console.warn('Far Out art missing', file) } }
      im.src = ROOT + file
      pool.set(file, rec)
    }
    rec.serial = serial
    return rec.ok ? rec.im : null
  }
  const tileName = (i, layer) => layer + '/z' + String(1 + Math.floor(i / 3)).padStart(2, '0') + '-' + (1 + i % 3) + '.webp'
  const flameFile = t => t ? w.flames[t - 1].file : 'FO-F03-0-common.png'
  // --- viewport: keep 1672 wide; portrait screens get a taller window so the side scenery stays visible ---
  function fit() {
    const r = frame.clientWidth / Math.max(1, frame.clientHeight)
    const h = r < 1672 / 941 ? Math.round(clamp(1672 / r, 941, 1640)) : 941
    if (h !== H || canvas.height !== h) {
      H = h; canvas.width = W; canvas.height = H; c.imageSmoothingEnabled = false
      frame.style.setProperty('--ar', (W / H).toFixed(4))
    }
  }
  const observer = new ResizeObserver(fit)
  const top = () => w.worldHeight - H
  // --- drawing ---
  function row(i, layer, y, parallax) {
    const im = img(tileName(i, layer), true); if (!im) return false
    const usable = i === 38 ? 1024 : w.tileStride, bottom = H + y - i * w.tileStride, sc = parallax ? 1.065 : 1
    const Y = Math.round(H / 2 + (bottom - usable - H / 2) * sc), end = Math.round(H / 2 + (bottom - H / 2) * sc), width = Math.round(W * sc)
    c.drawImage(im, 0, 1024 - usable, W, usable, Math.round((W - width) / 2), Y, width, end - Y)
    return true
  }
  function actors(y) {
    const out = []
    for (const z of w.zones) {
      if (z.baseY > y + H + 720 || z.baseY + w.zoneHeight < y - 720) continue
      z.sprites.forEach((s, j) => {
        const hh = (s.drawHeight || s.frameHeight) / 2
        const low = z.baseY + (s.area ? s.area[1] : s.y) - hh, high = z.baseY + (s.area ? s.area[3] : s.y) + hh
        if (high < y - 520 || low > y + H + 520) return
        const im = img(s.file)
        if (im && high >= y - 110 && low <= y + H + 110) out.push({ s, im, base: z.baseY, j: j + z.zone * 9 })
      })
    }
    return out
  }
  function actor({ s, im, base, j }, t, y) {
    const n = s.count || 1, fw = s.frameWidth, fh = s.frameHeight, dw = s.drawWidth || fw, dh = s.drawHeight || fh
    for (let k = 0; k < n; k++) {
      const seed = j * 381 + k * 29, ph = (seed * .6180339) % 1
      let x = s.x, yy = s.y
      const f = Math.floor(t * s.fps + ph * s.frames) % s.frames
      if (s.kind === 'traveller') {
        const span = W + dw + 22
        x = (s.speed * t + span * ((j * .397 + .18) % 1) + span * k / n) % span - dw / 2 - 11
        yy += s.file.includes('tugboat') ? 0 : 20 * Math.sin(t * .78 + seed) + (k - (n - 1) / 2) * 37
      } else if (s.area) {
        const [x1, y1, x2, y2] = s.area
        x = x1 + (x2 - x1) * ((k * .61803398875 + j * .2135) % 1)
        yy = y1 + (y2 - y1) * ((k * .414213562 + j * .35674) % 1)
      }
      const X = Math.round(x - dw / 2), Y = Math.round(H + y - base - yy - dh / 2)
      if (Y + dh < 0 || Y > H || X + dw < 0 || X > W) continue
      c.drawImage(im, f * fw, 0, fw, fh, X, Y, dw, dh)
    }
  }
  function rocket(y, t) {
    const body = img('Pioneer.webp', true); if (!body) return
    const lifted = smooth(y / 635), x = 836 + 3 * Math.sin(t * .6) * lifted
    const kick = t >= firedAt ? smooth(1 - (t - firedAt) / 3.5) : 0
    const cough = t - missAt < 1.4 ? .45 + .3 * Math.sin((t - missAt) * 40) : 1
    const heat = y > 0 ? clamp((.55 + .45 * kick) * cough) : 0
    const size = 96, tall = Math.round(body.height * size / body.width)
    const bottom = (H - w.launchPad.y + 13) * (1 - lifted) + lifted * (H / 2 + 43 + 3 * Math.sin(t * 1.87)) - heat * 20
    if (lifted < 1) { // launch-pad shadow
      c.save(); c.globalAlpha = .72 * (1 - lifted)
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 84); g.addColorStop(0, '#180a27'); g.addColorStop(1, '#180a2700')
      c.translate(836, H - w.launchPad.y + Math.min(100, y)); c.scale(1, .19); c.fillStyle = g; c.fillRect(-85, -85, 170, 170); c.restore()
    }
    const flame = heat > 0 ? img(flameFile(tier), true) : null
    if (flame) {
      const fr = Math.floor(t * 60) % 60, sc = .91 + heat * .28
      c.save(); c.globalAlpha = clamp(heat * 3)
      c.drawImage(flame, 128 * fr, 0, 128, 256, Math.round(x - 72 * sc), Math.round(bottom - 30 * sc - 10), Math.round(144 * sc), Math.round(288 * sc))
      c.restore()
    }
    c.drawImage(body, Math.round(x - size / 2), Math.round(bottom - tall), size, tall)
  }
  function render(y, t) {
    serial++
    y = Math.round(clamp(y, 0, top()))
    const first = Math.min(38, Math.floor(y / w.tileStride)), end = Math.min(38, Math.floor((y + H - 1) / w.tileStride))
    img('Pioneer.webp', true); img(flameFile(tier), true)
    // warm up the tiles just above/below
    for (const i of [end + 1, end + 2, first - 1]) if (i >= 0 && i <= 38) { img(tileName(i, 'bg')); img(tileName(i, 'front')) }
    let complete = true
    for (let i = first; i <= end; i++) if (!img(tileName(i, 'bg'), true) || !img(tileName(i, 'front'), true)) complete = false
    const cast = actors(y)
    for (const [name, rec] of pool) if (rec.serial < serial - 2) { rec.im.onload = rec.im.onerror = null; pool.delete(name) }
    if (!complete) return false
    for (let i = first; i <= end; i++) row(i, 'bg', y, false)
    for (const a of cast) if (a.s.layer === 'back') actor(a, t, y)
    rocket(y, t)
    for (let i = first; i <= end; i++) row(i, 'front', y, true)
    for (const a of cast) if (a.s.layer === 'front') actor(a, t, y)
    return true
  }
  function tick(now) {
    raf = 0; if (closed) return
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now; clock += dt
    cam += (target * top() - cam) * (1 - Math.exp(-dt * 5))
    if (Math.abs(target * top() - cam) < .5) cam = target * top()
    if (render(cam, clock)) {
      if (!drawn) { drawn = true; resolveReady() }
      const z = clamp(1 + Math.floor((cam + H / 2) / w.zoneStride), 1, 13)
      if (z !== zoneNow) { const prev = zoneNow; zoneNow = z; onEvent({ type: 'enter', zone: z, previous: prev || null }) }
    }
    raf = requestAnimationFrame(tick)
  }
  // --- music ---
  let music = null
  function sound(on) {
    if (!on) { music?.pause(); return Promise.resolve(false) }
    if (!music) { music = new Audio(ROOT + 'The-Long-Way-Up.m4a'); music.loop = true; music.volume = .45 }
    return music.play().then(() => true)
  }
  manifest().then(data => {
    if (closed) return
    w = data; fit(); observer.observe(frame)
    raf = requestAnimationFrame(tick)
  }).catch(e => { onEvent({ type: 'error', message: e.message }); rejectReady(e) })
  return {
    ready,
    element: canvas,
    // Score shown on the HUD; the camera glides there.
    setPoints(p) { target = climb(p) },
    fire(t) { if (t >= 0 && t <= 5) { tier = t | 0; firedAt = clock; if (w) img(flameFile(tier), true) } else missAt = clock },
    get tier() { return tier },
    get zone() { return zoneNow },
    sound,
    dispose() {
      if (closed) return
      closed = true; cancelAnimationFrame(raf); observer.disconnect(); music?.pause(); music = null
      for (const r of pool.values()) r.im.onload = r.im.onerror = null
      pool.clear(); canvas.remove()
    }
  }
}

// Squad Arcade sound effects, made on the fly with Web Audio (no sound files to download).
// SFX.play('gavel') etc. Muting is remembered per browser (localStorage 'sa-sound' = 'off').
(function () {
  let ac = null, master = null;
  const on = () => { try { return localStorage.getItem('sa-sound') !== 'off'; } catch (e) { return true; } };
  function ctx() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination); } catch (e) { return null; } }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    return ac;
  }
  // Browsers only allow sound after the first tap/click.
  addEventListener('pointerdown', () => ctx(), { once: true });
  addEventListener('keydown', () => ctx(), { once: true });
  function tone(f, t0, dur, type = 'triangle', vol = 0.3, slide = 0) {
    const a = ac, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, a.currentTime + t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), a.currentTime + t0 + dur);
    g.gain.setValueAtTime(0.0001, a.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(vol, a.currentTime + t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur);
    o.connect(g).connect(master); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05);
  }
  function noise(t0, dur, vol = 0.3, freq = 800) {
    const a = ac, n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f).connect(g).connect(master); s.start(a.currentTime + t0);
  }
  const notes = (list, type, vol) => list.forEach(([f, t, d]) => tone(f, t, d, type, vol));
  const SOUNDS = {
    gavel: () => { noise(0, 0.12, 0.6, 1400); tone(110, 0, 0.18, 'sine', 0.5, 0.5); },
    sold: () => { SOUNDS.gavel(); notes([[784, 0.18, 0.25], [1047, 0.32, 0.5]], 'triangle', 0.25); },
    bid: () => notes([[988, 0, 0.08], [1319, 0.07, 0.14]], 'square', 0.08),
    tick: () => tone(660, 0, 0.12, 'sine', 0.2),
    open: () => notes([[523, 0, 0.12], [659, 0.1, 0.12], [784, 0.2, 0.22]], 'triangle', 0.2),
    thud: () => { noise(0, 0.2, 0.4, 300); tone(80, 0, 0.3, 'sine', 0.4, 0.6); },
    tip: () => notes([[1568, 0, 0.18], [2093, 0.1, 0.3]], 'sine', 0.12),
    cash: () => { notes([[1319, 0, 0.06], [1760, 0.05, 0.06], [2637, 0.1, 0.2]], 'square', 0.06); noise(0.02, 0.15, 0.15, 5000); },
    gain: () => notes([[523, 0, 0.12], [659, 0.1, 0.12], [784, 0.2, 0.12], [1047, 0.3, 0.35]], 'triangle', 0.22),
    loss: () => notes([[392, 0, 0.2], [330, 0.18, 0.2], [262, 0.36, 0.45]], 'sawtooth', 0.08),
    whoosh: () => noise(0, 0.35, 0.25, 1800),
    pop: () => tone(600, 0, 0.08, 'sine', 0.25, 1.8),
    ding: () => notes([[1047, 0, 0.4]], 'sine', 0.2),
    buzz: () => tone(140, 0, 0.35, 'square', 0.12),
    fanfare: () => notes([[523, 0, 0.15], [523, 0.16, 0.1], [523, 0.28, 0.1], [698, 0.4, 0.5], [880, 0.62, 0.25], [1047, 0.85, 0.7]], 'triangle', 0.22),
  };
  window.SFX = {
    play(name) { if (!on() || !SOUNDS[name] || !ctx()) return; try { SOUNDS[name](); } catch (e) {} },
    on, set(v) { try { localStorage.setItem('sa-sound', v ? 'on' : 'off'); } catch (e) {} },
    // A small 🔊/🔇 button. Pass a container element.
    button(el) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sfx-btn';
      const draw = () => { b.textContent = on() ? '🔊' : '🔇'; b.setAttribute('aria-label', on() ? 'Mute sounds' : 'Turn sounds on'); b.title = b.getAttribute('aria-label'); };
      b.onclick = () => { SFX.set(!on()); draw(); if (on()) SFX.play('ding'); };
      draw(); el.appendChild(b); return b;
    },
  };
})();

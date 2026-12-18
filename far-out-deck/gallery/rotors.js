/* Far Out · Exploration flight audio. No audio context exists before enable(true).
   The two loops are baked once in memory. Flight updates only steer AudioParams. */
(() => {
  'use strict'
  const TAU = 2 * Math.PI
  const clamp = (value, fallback = 0) =>
    Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : fallback

  function flightLoops(ctx) {
    const rate = 24000, length = rate * 3
    const blades = ctx.createBuffer(2, length, rate)
    const breeze = ctx.createBuffer(2, length, rate)
    let seed = 23985
    const noise = () => ((seed = Math.imul(seed, 1664525) + 1013904223 | 0) / 2147483648)
    // Two slightly different blades, 360 RPM. Each pressure impulse has a low
    // chest note, a short dry slap and a trailing rush of turbulent air.
    const pulse = (u, tone) => {
      const hit = (1 - Math.exp(-110 * u)) * Math.exp(-6.9 * u)
      const thud = Math.sin(TAU * (6.7 * u - 1.9 * u * u))
      const rasp = Math.sin(TAU * (13.4 * u - 3.2 * u * u))
      return hit * (0.68 * thud + 0.20 * rasp + 0.32 * tone)
    }
    for (let channel = 0; channel < 2; ++channel) {
      const rotor = blades.getChannelData(channel), wind = breeze.getChannelData(channel)
      let low = 0, mid = 0, bright = 0, slow = 0
      for (let i = 0; i < length; ++i) {
        const phase = TAU * i / length
        // Integer cycles and a short circular interaural delay keep loop joins quiet.
        const rev = i * 36 / length + channel * .005 + .017 * Math.sin(phase * 3)
        const blade = Math.floor(rev), u = rev - blade
        const strength = (blade % 2 ? .77 : 1) * (.92 + .08 * Math.cos(phase * 5))
        const raw = noise()
        bright += .53 * (raw - bright)
        mid += .19 * (raw - mid)
        low += .057 * (raw - low)
        slow += .022 * (raw - slow)
        const chop = pulse(u, bright - low) + .32 * pulse((u + .79) % 1, mid)
        const wash = (.12 + .14 * Math.sin(Math.PI * u) ** 4) * (mid - slow)
        rotor[i] = strength * chop + wash + .075 * Math.sin(TAU * rev * 8)
        const gust = .82 + .12 * Math.sin(phase * 3 + channel) + .06 * Math.cos(phase * 8)
        wind[i] = gust * (1.25 * (low - slow) + .28 * (bright - low))
      }
    }
    return { blades, breeze }
  }

  class RotorSound {
    constructor() {
      this.ctx = null
      this.enabled = false
      this.paused = false
      this.running = false
      this.lastBell = this.lastTouch = -Infinity
      this.power = 0
      this.speed = 0
      this.altitude = 0
      this.x = .5
      this.tick = 1
      this._visibility = () => this._gate()
    }

    // Invoke from the sound button or another trusted input handler.
    enable(on) {
      if (!on) {
        this.enabled = false
        this._gate()
        return false
      }
      try {
        if (!this.ctx || this.ctx.state === 'closed') {
          const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
          if (!Audio) return false
          this.ctx = new Audio()
          this._build()
        }
        this.enabled = true
        clearTimeout(this.sleepTimer)
        this.sleepTimer = null
        if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {})
        this._gate()
        return true
      } catch {
        this.enabled = false
        this.running = false
        if (this.ctx) this.ctx.close?.().catch(() => {})
        this.ctx = null
        return false
      }
    }

    _gain(target, level = 0) {
      const g = this.ctx.createGain()
      g.gain.value = level
      g.connect(target)
      return g
    }

    _filter(target, type, frequency, q = .65) {
      const f = this.ctx.createBiquadFilter()
      f.type = type
      f.frequency.value = frequency
      f.Q.value = q
      f.connect(target)
      return f
    }

    _pan(target, position) {
      if (!this.ctx.createStereoPanner) return target
      const f = this.ctx.createStereoPanner()
      f.pan.value = position
      f.connect(target)
      return f
    }

    _build() {
      const ctx = this.ctx
      this.output = this._gain(ctx.destination)
      const flight = this._filter(this.output, 'highpass', 37)
      this.cabin = this._pan(flight, 0)
      const loops = flightLoops(ctx)
      this.air = loops.breeze
      const loop = (buffer, target, rate) => {
        const source = ctx.createBufferSource()
        source.buffer = buffer
        source.loop = true
        source.playbackRate.value = rate
        source.connect(target)
        source.start()
        return source
      }
      this.rotor = this._gain(this.cabin)
      this.tone = this._filter(this.rotor, 'lowpass', 920)
      this.blades = loop(loops.blades, this.tone, .73)
      this.wind = this._gain(flight)
      this.vent = this._filter(this.wind, 'lowpass', 470)
      this.gust = loop(loops.breeze, this.vent, .92)
      // A motor under load and a quieter, slightly detuned upper partial.
      // At high altitude the mechanical noise gives way to the turbine.
      this.motors = [0, 1].map(index => {
        const gain = this._gain(this.cabin)
        const osc = ctx.createOscillator()
        osc.type = index ? 'sine' : 'triangle'
        osc.frequency.value = index ? 330 : 110
        osc.connect(gain)
        osc.start()
        return { osc, gain }
      })
      this.running = false
      this.tick = 1
      globalThis.document?.addEventListener('visibilitychange', this._visibility)
    }

    _gate() {
      if (!this.ctx) return
      const audible = this.enabled && !this.paused && !globalThis.document?.hidden
      if (this.running !== audible) {
        this.running = audible
        this.output.gain.setTargetAtTime(audible ? .73 : 0, this.ctx.currentTime, audible ? .065 : .016)
        this.tick = 1
      }
      // Allow the fade to finish before suspending. A pause uses only the fade,
      // so returning from a menu does not require a second audio gesture.
      if (!this.enabled && !this.sleepTimer) {
        this.sleepTimer = setTimeout(() => {
          this.sleepTimer = null
          if (!this.enabled && this.ctx?.state === 'running') this.ctx.suspend().catch(() => {})
        }, 165)
      }
    }

    update(dtSeconds, { power, speed, zone, x, paused } = {}) {
      if (this.paused !== !!paused) {
        this.paused = !!paused
        this._gate()
      }
      if (!this.running) return
      const dt = Math.min(.16, clamp(dtSeconds))
      const approach = (a, b, tau) => a + (b - a) * (1 - Math.exp(-dt / tau))
      this.power = approach(this.power, clamp(power), power > this.power ? .19 : .38)
      this.speed = approach(this.speed, clamp(speed), .21)
      this.x = approach(this.x, clamp(x, .5), .14)
      const height = clamp(((zone || 1) - 2) / 5)
      this.altitude = approach(this.altitude, height, 1.35)
      this.tick += dt
      if (this.tick < .031) return
      this.tick = 0
      const p = this.power, v = this.speed, a = this.altitude
      const now = this.ctx.currentTime
      const steer = (param, value, tau = .085) => param.setTargetAtTime(value, now, tau)
      const drift = .0037 * Math.sin(now * 2.8) + .002 * Math.sin(now * 6.4)
      const rpm = .745 + .40 * p + .047 * v + drift
      steer(this.blades.playbackRate, rpm)
      steer(this.rotor.gain, (.113 + .204 * p + .04 * v) * (1 - .58 * a))
      steer(this.tone.frequency, 760 + 1500 * p + 570 * v - 310 * a, .14)
      steer(this.gust.playbackRate, .84 + .29 * v)
      steer(this.vent.frequency, 440 + 1750 * v + 270 * p)
      steer(this.wind.gain, (.025 + .135 * v * v + .037 * p) * (1 - .67 * a))
      const [motor, turbine] = this.motors
      steer(motor.osc.frequency, 129 * rpm + 19 * a + 6 * p)
      steer(motor.gain.gain, .006 + .011 * p + .008 * a)
      steer(turbine.osc.frequency, (315 + 47 * a) * rpm + 5 * Math.sin(now * .8))
      steer(turbine.gain.gain, .0014 + .0022 * p + .0048 * a)
      if (this.cabin.pan) steer(this.cabin.pan, (this.x - .5) * .9, .1)
    }

    _note(time, frequency, endFrequency, level, life, pan, attack = .009) {
      const ctx = this.ctx, osc = ctx.createOscillator()
      const env = this._gain(this._pan(this.output, pan))
      osc.frequency.setValueAtTime(frequency, time)
      osc.frequency.exponentialRampToValueAtTime(endFrequency, time + life * .54)
      env.gain.setValueAtTime(0, time)
      env.gain.linearRampToValueAtTime(level, time + attack)
      env.gain.exponentialRampToValueAtTime(.00002, time + life)
      osc.connect(env)
      osc.start(time)
      osc.stop(time + life + .01)
    }

    chime(zone) {
      if (!this.running) return
      const now = this.ctx.currentTime
      if (now - this.lastBell < .62) return
      this.lastBell = now
      const z = Math.max(1, Math.min(13, Math.round(zone || 1)))
      const offsets = [0, 2, 4, 7, 9, 7, 4, 2, -3, -5, 2, 7, 12]
      const root = 293.665 * 2 ** (offsets[z - 1] / 12)
      const notes = z === 13 ? [.5, .75, 1, 1.5] : [1, z >= 8 && z <= 12 ? 1.2 : 1.5]
      notes.forEach((ratio, i) => {
        const t = now + .008 + i * .116, freq = root * ratio
        const pan = i % 2 ? .21 : -.21
        this._note(t, freq, freq * .999, .045, 1.13, pan)
        this._note(t, freq * 2.006, freq * 2, .009, .39, pan)
        this._note(t + .213, freq, freq, .008, .8, -pan)
      })
    }

    land() {
      if (!this.running) return
      const t = this.ctx.currentTime
      if (t - this.lastTouch < .52) return
      this.lastTouch = t
      // The two skids touch a fraction apart, then scrape softly to rest.
      this._note(t, 146, 48, .105, .27, -.22, .004)
      this._note(t + .072, 115, 51, .077, .32, .22, .005)
      this._note(t + .084, 431, 306, .013, .18, .22)
      const env = this._gain(this.cabin)
      env.gain.setValueAtTime(0, t)
      env.gain.linearRampToValueAtTime(.33, t + .018)
      env.gain.exponentialRampToValueAtTime(.0001, t + .36)
      const contact = this.ctx.createBufferSource()
      contact.buffer = this.air
      contact.playbackRate.value = 1.56
      contact.connect(this._filter(env, 'bandpass', 1330, .92))
      contact.start(t, .37, .68)
    }
  }

  globalThis.RotorSound = RotorSound
})()


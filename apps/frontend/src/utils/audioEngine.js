// Procedural Web Audio API deep-sea ambience synthesizer (zero external files)

class OceanAudioEngine {
  constructor() {
    this.ctx = null
    this.masterGain = null
    this.filter = null
    this.osc = null
    this.enabled = false
  }

  init() {
    if (this.ctx) return
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    this.ctx = new AudioCtx()

    // Master gain
    this.masterGain = this.ctx.createGain()
    this.masterGain.gain.value = 0.0001
    this.masterGain.connect(this.ctx.destination)

    // Warm filtered brown-ish noise bed for underwater current
    const bufferSize = this.ctx.sampleRate * 3
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate)
    const output = noiseBuffer.getChannelData(0)
    let lastOut = 0.0
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1
      output[i] = (lastOut + 0.02 * white) / 1.02
      lastOut = output[i]
      output[i] *= 3.0
    }
    const noise = this.ctx.createBufferSource()
    noise.buffer = noiseBuffer
    noise.loop = true

    this.filter = this.ctx.createBiquadFilter()
    this.filter.type = 'lowpass'
    this.filter.frequency.value = 340
    this.filter.Q.value = 1.2

    const noiseGain = this.ctx.createGain()
    noiseGain.gain.value = 0.24

    noise.connect(this.filter)
    this.filter.connect(noiseGain)
    noiseGain.connect(this.masterGain)
    noise.start()

    // Subtle deep sub-bass drone
    this.osc = this.ctx.createOscillator()
    this.osc.type = 'sine'
    this.osc.frequency.value = 54
    const oscGain = this.ctx.createGain()
    oscGain.gain.value = 0.08
    this.osc.connect(oscGain)
    oscGain.connect(this.masterGain)
    this.osc.start()
  }

  toggle() {
    if (!this.ctx) this.init()
    if (!this.ctx) return false
    if (this.ctx.state === 'suspended') {
      this.ctx.resume()
    }
    this.enabled = !this.enabled
    const now = this.ctx.currentTime
    this.masterGain.gain.cancelScheduledValues(now)
    this.masterGain.gain.exponentialRampToValueAtTime(
      this.enabled ? 0.55 : 0.0001,
      now + 0.6
    )
    return this.enabled
  }

  updateDepth(progress) {
    if (!this.enabled || !this.filter || !this.osc || !this.ctx) return
    const now = this.ctx.currentTime
    // Sound gets deeper and more muffled as you descend
    const targetFreq = 420 - progress * 300
    const targetPitch = 62 - progress * 24
    this.filter.frequency.setTargetAtTime(targetFreq, now, 0.25)
    this.osc.frequency.setTargetAtTime(targetPitch, now, 0.4)
  }

  playPing() {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(520, now)
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.12)
    g.gain.setValueAtTime(0.001, now)
    g.gain.linearRampToValueAtTime(0.11, now + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.85)
    osc.connect(g)
    g.connect(this.masterGain)
    osc.start(now)
    osc.stop(now + 0.9)
  }
}

export const audioEngine = new OceanAudioEngine()

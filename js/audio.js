export class WorldAudio {
  constructor() { this.ctx = null; this.on = false; }
  toggle(stats, biome) {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      const len = this.ctx.sampleRate * 4;
      const buf = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = buf.getChannelData(c); let last = 0;
        for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.0; }
      }
      this.master = this.ctx.createGain(); this.master.gain.value = 0.0001; this.master.connect(this.ctx.destination);
      const src = this.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      this.windF = this.ctx.createBiquadFilter(); this.windF.type = 'bandpass'; this.windF.frequency.value = 420; this.windF.Q.value = 0.7;
      src.connect(this.windF).connect(this.master); src.start();
      this.drone = this.ctx.createOscillator(); this.drone.type = 'triangle'; this.drone.frequency.value = biome.freq;
      this.droneG = this.ctx.createGain(); this.droneG.gain.value = 0.16;
      const df = this.ctx.createBiquadFilter(); df.type = 'lowpass'; df.frequency.value = 220;
      this.drone.connect(df).connect(this.droneG).connect(this.master); this.drone.start();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.on = !this.on;
    this.update(stats, biome);
    return this.on;
  }
  update(stats, biome) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.on ? 0.55 : 0.0001, t, 0.14);
    this.windF.frequency.setTargetAtTime(240 + stats.avgElev * 640, t, 0.2);
    this.drone.frequency.setTargetAtTime(biome.freq * (1 + stats.waterRatio * 0.18), t, 0.25);
  }
}

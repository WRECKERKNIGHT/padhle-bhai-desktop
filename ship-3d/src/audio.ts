export class Ambience {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private windGain: GainNode | null = null;
  private engineGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  start() {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    try {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0.22;
      master.connect(ctx.destination);

      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuffer = buf;

      const wind = ctx.createBufferSource();
      wind.buffer = buf;
      wind.loop = true;
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = "lowpass";
      windFilter.frequency.value = 420;
      const windGain = ctx.createGain();
      windGain.gain.value = 0.32;
      wind.connect(windFilter).connect(windGain).connect(master);
      wind.start();

      const hum = ctx.createOscillator();
      hum.type = "sawtooth";
      hum.frequency.value = 46;
      const humFilter = ctx.createBiquadFilter();
      humFilter.type = "lowpass";
      humFilter.frequency.value = 130;
      const engineGain = ctx.createGain();
      engineGain.gain.value = 0.08;
      hum.connect(humFilter).connect(engineGain).connect(master);
      hum.start();

      this.ctx = ctx;
      this.master = master;
      this.windGain = windGain;
      this.engineGain = engineGain;
    } catch {
      this.ctx = null;
    }
  }

  setInterior(active: boolean) {
    if (!this.ctx || !this.windGain || !this.engineGain) return;
    const now = this.ctx.currentTime;
    this.windGain.gain.setTargetAtTime(active ? 0.16 : 0.32, now, 0.3);
    this.engineGain.gain.setTargetAtTime(active ? 0.14 : 0.08, now, 0.3);
  }

  step() {
    if (!this.ctx || !this.noiseBuffer || !this.master || this.ctx.state !== "running") return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 620;
    filter.Q.value = 1.4;
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(now);
    src.stop(now + 0.08);
  }

  dispose() {
    void this.ctx?.close();
    this.ctx = null;
  }
}

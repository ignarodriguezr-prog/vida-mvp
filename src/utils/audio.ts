class SirenEngine {
  private ctx: AudioContext | null = null;
  private osc: OscillatorNode | null = null;
  private gain: GainNode | null = null;
  private lfoInterval: number | null = null;
  private active = false;

  start() {
    if (this.active) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 660;
      gain.gain.value = 0.08;

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();

      let high = true;
      this.lfoInterval = window.setInterval(() => {
        if (!this.ctx || !this.osc) return;
        high = !high;
        const targetFreq = high ? 880 : 620;
        this.osc.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.08);
      }, 450);

      this.osc = osc;
      this.gain = gain;
      this.active = true;

      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate([300, 150, 300, 150, 500]);
      }
    } catch {
      // Ignore autoplay restrictions gracefully until user interacts
    }
  }

  stop() {
    if (this.lfoInterval !== null) {
      window.clearInterval(this.lfoInterval);
      this.lfoInterval = null;
    }
    try {
      this.osc?.stop();
      this.osc?.disconnect();
      this.gain?.disconnect();
    } catch {
      // ignore
    }
    this.osc = null;
    this.gain = null;
    this.active = false;
  }

  isPlaying() {
    return this.active;
  }
}

export const sirenEngine = new SirenEngine();

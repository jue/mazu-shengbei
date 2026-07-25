// Web Audio API Synthesizer for Mazu Divination application
// Pure native browser audio - zero external MP3 dependencies

class AudioController {
  private ctx: AudioContext | null = null;

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Wooden block clack & thud
  playBlockThrowSound() {
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // 1. Initial wooden impact (wood block clack)
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.12);

    gain.gain.setValueAtTime(0.8, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.15);

    // 2. Secondary bounce thud at +0.18s
    const bounceOsc = this.ctx.createOscillator();
    const bounceGain = this.ctx.createGain();

    bounceOsc.type = 'sine';
    bounceOsc.frequency.setValueAtTime(220, now + 0.18);
    bounceOsc.frequency.exponentialRampToValueAtTime(60, now + 0.28);

    bounceGain.gain.setValueAtTime(0.5, now + 0.18);
    bounceGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    bounceOsc.connect(bounceGain);
    bounceGain.connect(this.ctx.destination);

    bounceOsc.start(now + 0.18);
    bounceOsc.stop(now + 0.3);
  }

  // Incense crackle / flame ignition sound
  playIncenseSound() {
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.8;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.Q.setValueAtTime(3, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.3, now + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(now);
    noise.stop(now + 0.8);
  }

  // Temple bronze chime / gong for 圣杯 (Shengbei success)
  playBellSound() {
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    const freqs = [261.63, 329.63, 392.00, 523.25]; // C E G C chord
    freqs.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);

      gain.gain.setValueAtTime(0, now + idx * 0.05);
      gain.gain.linearRampToValueAtTime(0.3 / (idx + 1), now + idx * 0.05 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);

      osc.start(now + idx * 0.05);
      osc.stop(now + 1.8);
    });
  }
}

export const soundFx = new AudioController();

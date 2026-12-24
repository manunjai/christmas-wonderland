// Synthesized Web Audio Music Box, Parade Fanfare, Church Bells & Wedding Organ

const NOTE = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77,
  C6: 1046.5, D6: 1174.66, E6: 1318.51, Fs4: 369.99, Fs5: 739.99, Gs4: 415.3,
  Bb4: 466.16, Eb5: 622.25, G3: 196.0, C3: 130.81, F3: 174.61, A3: 220.0, D3: 146.83, E3: 164.81, B3: 246.94,
};

// "We Wish You a Merry Christmas" melody in C/G
const CAROL = [
  [NOTE.G4, 0.36], [NOTE.C5, 0.36], [NOTE.C5, 0.2], [NOTE.D5, 0.2], [NOTE.C5, 0.2], [NOTE.B4, 0.2],
  [NOTE.A4, 0.36], [NOTE.A4, 0.36], [NOTE.A4, 0.36],
  [NOTE.D5, 0.36], [NOTE.D5, 0.2], [NOTE.E5, 0.2], [NOTE.D5, 0.2], [NOTE.C5, 0.2],
  [NOTE.B4, 0.36], [NOTE.G4, 0.36], [NOTE.G4, 0.36],
  [NOTE.E5, 0.36], [NOTE.E5, 0.2], [NOTE.F5, 0.2], [NOTE.E5, 0.2], [NOTE.D5, 0.2],
  [NOTE.C5, 0.36], [NOTE.A4, 0.36], [NOTE.G4, 0.2], [NOTE.G4, 0.2],
  [NOTE.A4, 0.36], [NOTE.D5, 0.36], [NOTE.B4, 0.36], [NOTE.C5, 0.72],
];

// Gentle Canon-inspired Wedding Organ chords for the Church
const WEDDING_CHORDS = [
  [NOTE.C3, NOTE.E4, NOTE.G4, NOTE.C5, NOTE.E5],
  [NOTE.G3, NOTE.D4, NOTE.G4, NOTE.B4, NOTE.D5],
  [NOTE.A3, NOTE.C4, NOTE.E4, NOTE.A4, NOTE.C5],
  [NOTE.E3, NOTE.B3, NOTE.E4, NOTE.G4, NOTE.B4],
  [NOTE.F3, NOTE.C4, NOTE.F4, NOTE.A4, NOTE.C5],
  [NOTE.C3, NOTE.E4, NOTE.G4, NOTE.C5, NOTE.E5],
  [NOTE.F3, NOTE.C4, NOTE.F4, NOTE.A4, NOTE.D5],
  [NOTE.G3, NOTE.D4, NOTE.G4, NOTE.B4, NOTE.G5],
];

export class FestiveAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = false;
    this.mode = 'carol'; // 'carol' | 'church'
    this.carolIdx = 0;
    this.chordIdx = 0;
    this.timer = null;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.26;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.ensure();
      this.startLoop();
    } else {
      this.stopLoop();
    }
    return this.enabled;
  }

  setMode(mode) {
    if (this.mode === mode) return;
    this.mode = mode;
    if (this.enabled) {
      this.stopLoop();
      this.startLoop();
    }
  }

  stopLoop() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  startLoop() {
    this.stopLoop();
    if (!this.enabled) return;
    const tick = () => {
      if (!this.enabled) return;
      if (this.mode === 'church') {
        const chord = WEDDING_CHORDS[this.chordIdx % WEDDING_CHORDS.length];
        this.chordIdx++;
        this.playOrganChord(chord, 1.9);
        this.timer = setTimeout(tick, 1850);
      } else {
        const [freq, dur] = CAROL[this.carolIdx % CAROL.length];
        this.carolIdx++;
        this.playMusicBoxNote(freq, dur * 1.6, 0.17);
        if (this.carolIdx % 4 === 1) {
          this.playMusicBoxNote(freq * 0.5, dur * 2.2, 0.06);
        }
        this.timer = setTimeout(tick, dur * 1000);
      }
    };
    tick();
  }

  playMusicBoxNote(freq, dur = 0.6, vol = 0.16) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const over = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    over.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    over.frequency.setValueAtTime(freq * 2, now);
    const overG = ctx.createGain();
    overG.gain.value = 0.16;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    over.connect(overG);
    overG.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    over.start(now);
    osc.stop(now + dur + 0.05);
    over.stop(now + dur + 0.05);
  }

  playOrganChord(freqs, dur = 1.8) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      const peak = i === 0 ? 0.09 : 0.045;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now + i * 0.06);
      osc.stop(now + dur + 0.1);
    });
  }

  playGiftChime() {
    if (!this.ensure()) return;
    [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6].forEach((n, i) => {
      setTimeout(() => this.playMusicBoxNote(n, 0.7, 0.18), i * 85);
    });
  }

  playHeartPop() {
    if (!this.ensure()) return;
    [NOTE.G5, NOTE.B5, NOTE.D6].forEach((n, i) => {
      setTimeout(() => this.playMusicBoxNote(n, 0.35, 0.12), i * 55);
    });
  }

  playFireworkBurst() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 0.35;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100 + Math.random() * 600, now);
    filter.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    noise.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    noise.start(now);
    this.playMusicBoxNote(NOTE.E5 + Math.random() * 300, 0.4, 0.08);
  }

  playParadeFanfare() {
    if (!this.ensure()) return;
    const seq = [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.G5, NOTE.A5, NOTE.G5, NOTE.C6];
    const times = [0, 140, 280, 420, 600, 740, 900];
    seq.forEach((f, i) => {
      setTimeout(() => {
        const ctx = this.ensure();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.16, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now);
        osc.stop(now + 0.42);
      }, times[i]);
    });
  }

  playBellToll(count = 3) {
    if (!this.ensure()) return;
    const notes = [NOTE.G5, NOTE.E5, NOTE.C5, NOTE.D5, NOTE.G5];
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const f = notes[i % notes.length];
        this.playMusicBoxNote(f, 1.4, 0.2);
        this.playMusicBoxNote(f * 1.5, 1.0, 0.07);
      }, i * 360);
    }
  }

  playTeleportWhoosh() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.75);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.25);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 1.05);
    [NOTE.C5, NOTE.G5, NOTE.B5, NOTE.E6].forEach((n, i) => {
      setTimeout(() => this.playMusicBoxNote(n, 0.9, 0.14), 120 + i * 110);
    });
  }

  playWeddingCelebration() {
    if (!this.ensure()) return;
    this.playBellToll(5);
    [NOTE.C4, NOTE.E4, NOTE.G4, NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6].forEach((n, i) => {
      setTimeout(() => this.playMusicBoxNote(n, 1.2, 0.16), i * 95);
    });
    setTimeout(() => this.playOrganChord([NOTE.C3, NOTE.E4, NOTE.G4, NOTE.C5, NOTE.E5], 2.6), 450);
  }
}

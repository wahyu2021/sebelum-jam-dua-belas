// Sistem audio lengkap: ambience/SFX ElevenLabs + komposisi musik berlapis Web Audio API (JRPG hangat).

const AUDIO_FILES = {
  ambience: './assets/audio/ambience-night.mp3',
  sfxFirework: './assets/audio/sfx-firework.mp3',
  sfxFanEmber: './assets/audio/sfx-fan-ember.mp3',
};

const SPEAKER_PITCH = {
  Raka: 260,
  Violet: 395,
  Ibu: 370,
  'Pak RT': 210,
  'Bu Sari': 340,
  Dito: 460,
  'Kakek Wiryo': 185,
};

// Tabel frekuensi notasi (Hz) untuk menjaga melodi akurat dan mudah dirawat.
const N = {
  G2: 98.0,
  A2: 110.0,
  Bb2: 116.54,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  Fs3: 185.0,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  Fs5: 739.99,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
};

export class AudioSystem {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.musicBus = null;
    this.ambienceGain = null;
    this.sfxGain = null;

    this.buffers = new Map();
    this.loadedNames = [];
    this.loadingPromise = null;
    this.buffersLoaded = false;

    this.muted = false;
    this.musicMode = 'none';
    this.ambienceSource = null;
    this.noiseBuffer = null;

    this.seqTimer = null;
    this.seqStep = 0;
    this.cricketTimer = null;
  }

  isMuted() {
    return this.muted;
  }

  getLoadedAssets() {
    return [...this.loadedNames];
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.ambienceGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.gain.value = 0.36;
      this.ambienceGain.gain.value = 0.18;
      this.sfxGain.gain.value = 0.65;
      this.masterGain.gain.value = this.muted ? 0 : 0.9;

      // Bus musik hangat dengan gema ruang lembut (low-pass feedback delay).
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 1.0;

      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.34;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 1650;
      const delayFeedback = this.ctx.createGain();
      delayFeedback.gain.value = 0.28;
      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.26;

      this.musicBus.connect(this.musicGain); // dry
      this.musicBus.connect(delay);
      delay.connect(delayFilter);
      delayFilter.connect(delayFeedback);
      delayFeedback.connect(delay);
      delayFilter.connect(wetGain);
      wetGain.connect(this.musicGain); // wet

      this.musicGain.connect(this.masterGain);
      this.ambienceGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.noiseBuffer = this.createNoiseBuffer();
    }
    return this.ctx;
  }

  createNoiseBuffer() {
    if (!this.ctx) return null;
    const len = this.ctx.sampleRate * 1.2;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  async unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Abaikan jika browser masih memblokir autoplay sebelum gestur penuh.
      }
    }

    if (!this.loadingPromise) {
      this.loadingPromise = this.preloadBuffers();
    }
    await this.loadingPromise;

    const justLoaded = !this.buffersLoaded;
    this.buffersLoaded = true;

    const isLoopRunning = Boolean(
      this.seqTimer || this.ambienceSource || this.cricketTimer
    );

    if (this.musicMode !== 'none' && (justLoaded || !isLoopRunning)) {
      this.applyMusicMode();
    }
  }

  async preloadBuffers() {
    if (!this.ctx) return;
    const entries = Object.entries(AUDIO_FILES);
    await Promise.all(
      entries.map(async ([name, url]) => {
        try {
          const res = await fetch(url);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          const decoded = await this.ctx.decodeAudioData(arr);
          this.buffers.set(name, decoded);
          if (!this.loadedNames.includes(name)) {
            this.loadedNames.push(name);
          }
        } catch {
          // Fallback ke audio prosedural Web Audio bila file tidak tersedia/gagal didekode.
        }
      })
    );
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.9, now, 0.04);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  setMusicMode(mode) {
    if (this.musicMode === mode && (this.seqTimer || this.ambienceSource)) return;
    this.musicMode = mode;
    if (!this.ctx) return;
    this.applyMusicMode();
  }

  stopLoops() {
    if (this.ambienceSource) {
      try {
        this.ambienceSource.stop();
      } catch {
        // noop
      }
      this.ambienceSource.disconnect();
      this.ambienceSource = null;
    }
    if (this.seqTimer) {
      clearInterval(this.seqTimer);
      this.seqTimer = null;
    }
    if (this.cricketTimer) {
      clearInterval(this.cricketTimer);
      this.cricketTimer = null;
    }
  }

  applyMusicMode() {
    this.stopLoops();
    if (!this.ctx || this.musicMode === 'none') return;

    // 1. Ambience malam (jangkrik & angin dari ElevenLabs atau prosedural).
    const ambBuf = this.buffers.get('ambience');
    if (ambBuf) {
      const src = this.ctx.createBufferSource();
      src.buffer = ambBuf;
      src.loop = true;
      src.connect(this.ambienceGain);
      src.start();
      this.ambienceSource = src;
    } else {
      this.startProceduralCrickets();
    }

    // 2. Komposisi musik berlapis sesuai fase.
    if (this.musicMode === 'village') {
      this.startVillageSequencer();
    } else if (this.musicMode === 'ending') {
      this.startEndingSequencer();
    }
  }

  startProceduralCrickets() {
    this.cricketTimer = setInterval(() => {
      if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
      if (Math.random() > 0.55) return;
      const now = this.ctx.currentTime;
      for (let i = 0; i < 3; i++) {
        const t = now + i * 0.065;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(3850 + Math.random() * 250, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.015, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
        osc.connect(g);
        g.connect(this.ambienceGain);
        osc.start(t);
        osc.stop(t + 0.055);
      }
    }, 1150);
  }

  // --- Voice Instrumen Musik Hangat ---

  playRhodesChord(freqs, duration, volume = 0.085) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1450, now);
    filter.frequency.exponentialRampToValueAtTime(620, now + duration);
    filter.connect(this.musicBus);

    for (const freq of freqs) {
      const osc = this.ctx.createOscillator();
      const harm = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const hg = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      harm.type = 'triangle';
      harm.frequency.setValueAtTime(freq * 2, now);
      hg.gain.value = 0.14;

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(volume, now + 0.065);
      g.gain.exponentialRampToValueAtTime(volume * 0.55, now + duration * 0.45);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(g);
      harm.connect(hg);
      hg.connect(g);
      g.connect(filter);

      osc.start(now);
      harm.start(now);
      osc.stop(now + duration + 0.04);
      harm.stop(now + duration + 0.04);
    }
  }

  playPluck(freq, duration = 0.9, volume = 0.11) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + duration * 0.7);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(volume, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(g);
    g.connect(this.musicBus);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  playLeadNote(freq, duration = 1.0, volume = 0.14) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(980, now + duration);
    filter.connect(this.musicBus);

    const oscA = this.ctx.createOscillator();
    const oscB = this.ctx.createOscillator();
    const g = this.ctx.createGain();

    oscA.type = 'triangle';
    oscA.frequency.setValueAtTime(freq, now);
    oscB.type = 'sine';
    oscB.frequency.setValueAtTime(freq, now);
    oscB.detune.value = 3.5;

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(volume, now + 0.035);
    g.gain.exponentialRampToValueAtTime(volume * 0.65, now + duration * 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    oscA.connect(g);
    oscB.connect(g);
    g.connect(filter);
    oscA.start(now);
    oscB.start(now);
    oscA.stop(now + duration + 0.04);
    oscB.stop(now + duration + 0.04);
  }

  playWarmBass(freq, duration = 1.6, volume = 0.16) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    filter.type = 'lowpass';
    filter.frequency.value = 320;

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(volume, now + 0.045);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(g);
    g.connect(this.musicBus);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  // --- Komposisi BGM Malam Kampung (F Mayor Nostalgia, 8 Bar / 64 Ketukan 1/8) ---

  startVillageSequencer() {
    const stepMs = 385; // ~78 BPM santai
    const chords = [
      { bass: N.F3 / 2, pad: [N.F3, N.A3, N.C4, N.E4], arp: [N.C4, N.E4, N.A4, N.G4] }, // Fmaj7
      { bass: N.E3 / 2, pad: [N.E3, N.G3, N.B3, N.D4], arp: [N.B3, N.D4, N.G4, N.E4] }, // Em7
      { bass: N.D3 / 2, pad: [N.D3, N.F3, N.A3, N.C4, N.E4], arp: [N.A3, N.C4, N.F4, N.E4] }, // Dm9
      { bass: N.C3, pad: [N.C3, N.E3, N.G3, N.B3], arp: [N.G3, N.B3, N.E4, N.D4] }, // Cmaj7
      { bass: N.Bb2, pad: [N.Bb2, N.D3, N.F3, N.A3], arp: [N.F3, N.A3, N.D4, N.C4] }, // Bbmaj7
      { bass: N.A2, pad: [N.A2, N.C3, N.E3, N.G3], arp: [N.E3, N.G3, N.C4, N.B3] }, // Am7
      { bass: N.G2, pad: [N.G3, N.Bb3, N.D4, N.F4], arp: [N.D4, N.F4, N.A4, N.G4] }, // Gm9
      { bass: N.C3, pad: [N.C3, N.F3, N.G3, N.Bb3], arp: [N.G3, N.Bb3, N.E4, N.C4] }, // C9sus4/C7
    ];

    // Melodi utama 64 langkah yang bernyanyi, mengalir, dan punya ruang napas.
    const melody = [
      // Bar 1 (Fmaj7)
      N.A4, 0, N.C5, 0, N.E5, 0, N.D5, N.C5,
      // Bar 2 (Em7)
      N.B4, 0, 0, N.G4, N.A4, 0, N.G4, 0,
      // Bar 3 (Dm9)
      N.F4, 0, N.A4, 0, N.C5, 0, N.D5, N.E5,
      // Bar 4 (Cmaj7)
      N.E5, 0, 0, N.D5, N.C5, 0, 0, 0,
      // Bar 5 (Bbmaj7) — puncak hangat
      N.D5, 0, N.F5, 0, N.A5, 0, N.G5, N.F5,
      // Bar 6 (Am7)
      N.E5, 0, 0, N.C5, N.D5, 0, N.C5, 0,
      // Bar 7 (Gm9)
      N.Bb4, 0, N.D5, 0, N.F5, 0, N.E5, N.D5,
      // Bar 8 (C9sus4 → resolution)
      N.C5, 0, 0, N.Bb4, N.A4, 0, N.G4, 0,
    ];

    this.seqStep = 0;
    this.seqTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const step = this.seqStep % 64;
      const bar = Math.floor(step / 8);
      const beat = step % 8;
      const ch = chords[bar];

      if (beat === 0) {
        this.playRhodesChord(ch.pad, 3.15, 0.068);
        this.playWarmBass(ch.bass, 1.9, 0.14);
      } else if (beat === 4) {
        this.playWarmBass(ch.bass * 1.0, 1.4, 0.11);
      }

      // Arpeggio gitar akustik lembut di sela ketukan.
      if (beat % 2 === 1) {
        const arpFreq = ch.arp[Math.floor(beat / 2) % ch.arp.length];
        this.playPluck(arpFreq, 1.05, 0.072);
      }

      const note = melody[step];
      if (note) {
        const isLong = melody[(step + 1) % 64] === 0;
        this.playLeadNote(note, isLong ? 1.25 : 0.65, 0.13);
      }

      this.seqStep += 1;
    }, stepMs);
  }

  // --- Komposisi BGM Ending Tahun Baru (G Mayor Hangat Ceria, 8 Bar / 64 Ketukan 1/8) ---

  startEndingSequencer() {
    const stepMs = 320; // ~94 BPM hangat meriah
    const chords = [
      { bass: N.G2, pad: [N.G3, N.B3, N.D4, N.Fs4], arp: [N.B3, N.D4, N.Fs4, N.B4] }, // Gmaj7
      { bass: N.Fs3 / 2, pad: [N.Fs3, N.A3, N.D4], arp: [N.A3, N.D4, N.Fs4, N.A4] }, // D/F#
      { bass: N.E3 / 2, pad: [N.E3, N.G3, N.B3, N.D4], arp: [N.G3, N.B3, N.D4, N.G4] }, // Em7
      { bass: N.B2, pad: [N.B3, N.D4, N.Fs4, N.A4], arp: [N.D4, N.Fs4, N.A4, N.B4] }, // Bm7
      { bass: N.C3, pad: [N.C3, N.E3, N.G3, N.B3], arp: [N.E3, N.G3, N.B3, N.E4] }, // Cmaj7
      { bass: N.B2, pad: [N.G3, N.B3, N.D4], arp: [N.B3, N.D4, N.G4, N.B4] }, // G/B
      { bass: N.A2, pad: [N.A3, N.C4, N.E4, N.G4], arp: [N.C4, N.E4, N.G4, N.B4] }, // Am9
      { bass: N.D3, pad: [N.D3, N.G3, N.A3, N.C4], arp: [N.G3, N.A3, N.D4, N.Fs4] }, // D9sus4
    ];

    const melody = [
      N.B4, 0, N.D5, 0, N.G5, 0, N.Fs5, N.D5,
      N.E5, 0, N.D5, 0, N.Fs5, 0, 0, 0,
      N.G5, 0, N.Fs5, 0, N.E5, 0, N.D5, N.B4,
      N.D5, 0, 0, N.E5, N.Fs5, 0, 0, 0,
      N.E5, 0, N.G5, 0, N.B5, 0, N.A5, N.G5,
      N.Fs5, 0, N.G5, 0, N.D5, 0, 0, 0,
      N.E5, 0, N.D5, 0, N.C5, 0, N.D5, N.E5,
      N.D5, 0, 0, N.B4, N.A4, 0, 0, 0,
    ];

    this.seqStep = 0;
    this.seqTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const step = this.seqStep % 64;
      const bar = Math.floor(step / 8);
      const beat = step % 8;
      const ch = chords[bar];

      if (beat === 0) {
        this.playRhodesChord(ch.pad, 2.7, 0.08);
        this.playWarmBass(ch.bass, 1.4, 0.16);
      } else if (beat === 4) {
        this.playWarmBass(ch.bass, 1.1, 0.12);
      }

      if (beat % 2 === 0 || beat === 7) {
        const arpFreq = ch.arp[beat % ch.arp.length] * (beat === 7 ? 2 : 1);
        this.playPluck(arpFreq, 0.78, 0.085);
      }

      const note = melody[step];
      if (note) {
        const isLong = melody[(step + 1) % 64] === 0;
        this.playLeadNote(note, isLong ? 1.1 : 0.55, 0.15);
      }

      this.seqStep += 1;
    }, stepMs);
  }

  // --- SFX Pendek Event-Driven ---

  playTone(freq, duration, { type = 'triangle', volume = 0.14, delay = 0, target = null } = {}) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volume, t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(g);
    g.connect(target || this.sfxGain);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  playFootstep() {
    if (!this.ctx || this.muted || this.ctx.state !== 'running' || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 340 + Math.random() * 140;
    filter.Q.value = 1.4;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.11, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(now, Math.random() * 0.4, 0.08);
  }

  playDialogueBlip(speaker) {
    if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
    const base = SPEAKER_PITCH[speaker] || 300;
    const jitter = (Math.random() - 0.5) * 28;
    this.playTone(base + jitter, 0.055, {
      type: 'triangle',
      volume: 0.065,
      target: this.sfxGain,
    });
  }

  playPickup() {
    if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
    this.playTone(587.33, 0.16, { type: 'triangle', volume: 0.18, delay: 0, target: this.sfxGain });
    this.playTone(880.0, 0.28, { type: 'triangle', volume: 0.2, delay: 0.09, target: this.sfxGain });
  }

  playQuestComplete() {
    if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.playTone(f, 0.36, {
        type: 'triangle',
        volume: 0.18,
        delay: idx * 0.09,
        target: this.sfxGain,
      });
    });
  }

  playFanEmber() {
    if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
    const buf = this.buffers.get('sfxFanEmber');
    if (buf) {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = 0.94 + Math.random() * 0.16;
      const g = this.ctx.createGain();
      g.gain.value = 0.65;
      src.connect(g);
      g.connect(this.sfxGain);
      src.start();
      return;
    }

    if (!this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + 0.12);
    filter.Q.value = 0.9;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.24, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(now, Math.random() * 0.3, 0.24);
  }

  playCountdownTick(isFinal = false) {
    if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
    if (isFinal) {
      this.playTone(880.0, 0.55, { type: 'sine', volume: 0.24, target: this.sfxGain });
      this.playTone(1318.5, 0.45, { type: 'triangle', volume: 0.14, delay: 0.04, target: this.sfxGain });
    } else {
      this.playTone(523.25, 0.14, { type: 'sine', volume: 0.18, target: this.sfxGain });
    }
  }

  playFirework(isBig = false) {
    if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
    const buf = this.buffers.get('sfxFirework');
    if (buf) {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = isBig ? 0.88 : 0.95 + Math.random() * 0.18;
      const g = this.ctx.createGain();
      g.gain.value = isBig ? 0.95 : 0.62;
      src.connect(g);
      g.connect(this.sfxGain);
      src.start();
      return;
    }

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isBig ? 140 : 180, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + (isBig ? 0.42 : 0.28));
    og.gain.setValueAtTime(isBig ? 0.35 : 0.22, now);
    og.gain.exponentialRampToValueAtTime(0.0001, now + (isBig ? 0.45 : 0.3));
    osc.connect(og);
    og.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.48);

    if (this.noiseBuffer) {
      const nsrc = this.ctx.createBufferSource();
      nsrc.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 1800;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.0001, now + 0.05);
      ng.gain.exponentialRampToValueAtTime(isBig ? 0.18 : 0.11, now + 0.09);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + (isBig ? 0.85 : 0.55));
      nsrc.connect(filter);
      filter.connect(ng);
      ng.connect(this.sfxGain);
      nsrc.start(now + 0.05, Math.random() * 0.2, 0.9);
    }
  }

  playUiClick() {
    if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
    this.playTone(620, 0.07, { type: 'sine', volume: 0.1, target: this.sfxGain });
  }

  dispose() {
    this.stopLoops();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

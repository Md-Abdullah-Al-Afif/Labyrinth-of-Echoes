export interface AmbientTrack {
  id: string;
  title: string;
  subtitle: string;
  bpm: number;
  baseMidiNotes: number[];
  waveform: OscillatorType;
  filterCutoff: number;
  chimeAccent: boolean;
}

export const AMBIENT_TRACKS: AmbientTrack[] = [
  {
    id: 'courtyard-rhodes',
    title: 'প্রাঙ্গণ বৃষ্টি ও রোডস (Courtyard Rain)',
    subtitle: 'শান্ত ইলেকট্রিক পিয়ানো ও মৃদু বাতাসের সুর',
    bpm: 64,
    baseMidiNotes: [60, 64, 67, 71, 69, 64, 62, 67], // Cmaj7 -> Am7 -> Dm7
    waveform: 'triangle',
    filterCutoff: 950,
    chimeAccent: false,
  },
  {
    id: 'archive-drift',
    title: 'পাথুরে আর্কাইভের সুর (Archive Drift)',
    subtitle: 'উষ্ণ সিন্থ প্যাড ও মৃদু ঘণ্টার ধ্বনি',
    bpm: 56,
    baseMidiNotes: [57, 60, 64, 67, 65, 60, 62, 69],
    waveform: 'sine',
    filterCutoff: 780,
    chimeAccent: true,
  },
  {
    id: 'twilight-kalimba',
    title: 'গোধূলি কালিম্বা (Twilight Kalimba)',
    subtitle: 'সন্ধ্যার উদ্যানের পেন্টাটোনিক ঝংকার',
    bpm: 72,
    baseMidiNotes: [62, 66, 69, 73, 71, 66, 64, 69],
    waveform: 'triangle',
    filterCutoff: 1150,
    chimeAccent: true,
  },
  {
    id: 'gallery-horizon',
    title: 'দিগন্তের প্রতিধ্বনি (Gallery Horizon)',
    subtitle: 'শান্ত ডোরিয়ান সুরে প্রশান্ত আবহ',
    bpm: 52,
    baseMidiNotes: [60, 63, 67, 70, 65, 67, 62, 67],
    waveform: 'sine',
    filterCutoff: 860,
    chimeAccent: false,
  },
];

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambientNoiseSource: AudioBufferSourceNode | null = null;
  private ambientNoiseGain: GainNode | null = null;

  private isPlaying = false;
  private isMuted = false;
  private volume = 0.48;
  private trackIndex = 0;
  private stepIndex = 0;
  private schedulerTimer: number | null = null;
  private listeners = new Set<() => void>();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.55;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.7;
      this.sfxGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }

  public getState() {
    return {
      isPlaying: this.isPlaying,
      isMuted: this.isMuted,
      volume: this.volume,
      trackIndex: this.trackIndex,
      currentTrack: AMBIENT_TRACKS[this.trackIndex],
    };
  }

  private startSoftNoiseBed(ctx: AudioContext): void {
    if (this.ambientNoiseSource || !this.musicGain) return;
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Soft pink/brownian breeze
      lastOut = (lastOut + 0.03 * white) / 1.03;
      data[i] = lastOut * 2.5;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;

    const gain = ctx.createGain();
    gain.gain.value = 0.04;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    source.start();

    this.ambientNoiseSource = source;
    this.ambientNoiseGain = gain;
  }

  private stopSoftNoiseBed(): void {
    if (this.ambientNoiseSource) {
      try {
        this.ambientNoiseSource.stop();
        this.ambientNoiseSource.disconnect();
      } catch {
        // Ignore if already stopped
      }
      this.ambientNoiseSource = null;
    }
    if (this.ambientNoiseGain) {
      this.ambientNoiseGain.disconnect();
      this.ambientNoiseGain = null;
    }
  }

  private scheduleNote(): void {
    if (!this.isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;

    const track = AMBIENT_TRACKS[this.trackIndex];
    const now = ctx.currentTime;
    const step = this.stepIndex % track.baseMidiNotes.length;
    const rootMidi = track.baseMidiNotes[step];

    // Warm Rhodes/Pad voice
    const osc = ctx.createOscillator();
    const subOsc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = track.waveform;
    osc.frequency.setValueAtTime(midiToFreq(rootMidi), now);

    // Subtle fifth or octave layer on even steps
    subOsc.type = 'sine';
    const harmonyOffset = step % 2 === 0 ? -12 : 7;
    subOsc.frequency.setValueAtTime(midiToFreq(rootMidi + harmonyOffset), now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(track.filterCutoff, now);
    filter.Q.value = 0.8;

    const noteDuration = 60 / track.bpm * 1.85;
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.11, now + 0.14);
    env.gain.exponentialRampToValueAtTime(0.0008, now + noteDuration);

    osc.connect(filter);
    subOsc.connect(filter);
    filter.connect(env);
    env.connect(this.musicGain);

    osc.start(now);
    subOsc.start(now);
    osc.stop(now + noteDuration + 0.05);
    subOsc.stop(now + noteDuration + 0.05);

    // Optional delicate bell chime on every 4th step
    if (track.chimeAccent && step % 3 === 0) {
      const bellOsc = ctx.createOscillator();
      const bellEnv = ctx.createGain();
      bellOsc.type = 'sine';
      bellOsc.frequency.setValueAtTime(midiToFreq(rootMidi + 12), now + 0.18);
      bellEnv.gain.setValueAtTime(0.0001, now + 0.18);
      bellEnv.gain.linearRampToValueAtTime(0.045, now + 0.22);
      bellEnv.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
      bellOsc.connect(bellEnv);
      bellEnv.connect(this.musicGain);
      bellOsc.start(now + 0.18);
      bellOsc.stop(now + 1.45);
    }

    this.stepIndex += 1;
  }

  public play(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.isPlaying) return;

    this.isPlaying = true;
    this.startSoftNoiseBed(ctx);
    this.scheduleNote();

    const intervalMs = Math.round((60 / AMBIENT_TRACKS[this.trackIndex].bpm) * 1000);
    this.schedulerTimer = window.setInterval(() => {
      this.scheduleNote();
    }, intervalMs);

    this.emit();
  }

  public pause(): void {
    this.isPlaying = false;
    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.stopSoftNoiseBed();
    this.emit();
  }

  public togglePlay(): void {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  public setTrack(index: number): void {
    const len = AMBIENT_TRACKS.length;
    this.trackIndex = ((index % len) + len) % len;
    this.stepIndex = 0;

    if (this.isPlaying) {
      if (this.schedulerTimer !== null) {
        clearInterval(this.schedulerTimer);
        this.schedulerTimer = null;
      }
      this.scheduleNote();
      const intervalMs = Math.round((60 / AMBIENT_TRACKS[this.trackIndex].bpm) * 1000);
      this.schedulerTimer = window.setInterval(() => {
        this.scheduleNote();
      }, intervalMs);
    }
    this.emit();
  }

  public nextTrack(): void {
    this.setTrack(this.trackIndex + 1);
  }

  public prevTrack(): void {
    this.setTrack(this.trackIndex - 1);
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.isMuted ? 0 : this.volume,
        this.ctx.currentTime,
        0.04
      );
    }
    this.emit();
  }

  public toggleMute(): void {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.isMuted ? 0 : this.volume,
        this.ctx.currentTime,
        0.04
      );
    }
    this.emit();
  }

  // Gentle synthesized UI & game feedback tones
  public playClueChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.isMuted) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      gain.gain.setValueAtTime(0.001, now + idx * 0.06);
      gain.gain.linearRampToValueAtTime(0.08, now + idx * 0.06 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + idx * 0.06 + 0.55);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.6);
    });
  }

  public playPortalUnlock(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.isMuted) return;
    const now = ctx.currentTime;
    [392.0, 493.88, 587.33, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.075);
      gain.gain.setValueAtTime(0.001, now + idx * 0.075);
      gain.gain.linearRampToValueAtTime(0.1, now + idx * 0.075 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + idx * 0.075 + 0.9);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + idx * 0.075);
      osc.stop(now + idx * 0.075 + 0.95);
    });
  }

  public playSoftError(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.isMuted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(155, now + 0.16);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.18);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playJump(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.isMuted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(170, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.12);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.13);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }
}

export const soundEngine = new SoundEngine();

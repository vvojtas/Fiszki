/**
 * Plays recordings and game sounds with the Web Audio API.
 * A new sound stops the one still playing, so quick flips never overlap.
 */
export class AudioEngine {
  private ctx: AudioContext | undefined;
  private buffers = new Map<string, Promise<AudioBuffer | undefined>>();
  private playing: AudioScheduledSourceNode[] = [];
  private token = 0;

  /** Must be called from a tap (the Start button): browsers allow sound only after one. */
  unlock(): void {
    if (!this.ctx) this.ctx = new AudioContext();
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }

  private get context(): AudioContext {
    this.unlock();
    return this.ctx!;
  }

  load(url: string): Promise<AudioBuffer | undefined> {
    let buffer = this.buffers.get(url);
    if (!buffer) {
      buffer = fetch(url)
        .then((r) => {
          if (!r.ok) throw new Error(`${r.status} ${url}`);
          return r.arrayBuffer();
        })
        .then((data) => this.context.decodeAudioData(data))
        .catch((err) => {
          console.warn("Could not load sound", url, err);
          return undefined;
        });
      this.buffers.set(url, buffer);
    }
    return buffer;
  }

  stop(): void {
    this.token++;
    for (const node of this.playing) {
      try {
        node.stop();
      } catch {
        /* already stopped */
      }
    }
    this.playing = [];
  }

  /** Plays one recording; resolves when it ends or is cut off. */
  async play(url: string): Promise<void> {
    await this.sequence([url]);
  }

  /** Plays recordings one after another with no gap; resolves when all have played or a new sound stopped them. */
  async sequence(urls: string[], gapSeconds = 0.12): Promise<void> {
    this.stop();
    const token = this.token;
    const buffers = await Promise.all(urls.map((u) => this.load(u)));
    if (token !== this.token) return;
    const ctx = this.context;
    let at = ctx.currentTime + 0.02;
    let last: AudioBufferSourceNode | undefined;
    for (const buffer of buffers) {
      if (!buffer) continue;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(ctx.destination);
      src.start(at);
      at += buffer.duration + gapSeconds;
      this.playing.push(src);
      last = src;
    }
    if (last) await ended(last);
  }

  /** Short rising fanfare for "Dobrze". */
  triumph(): Promise<void> {
    return this.tones([
      { freq: 523.25, start: 0, dur: 0.12 },
      { freq: 659.25, start: 0.1, dur: 0.12 },
      { freq: 783.99, start: 0.2, dur: 0.12 },
      { freq: 1046.5, start: 0.3, dur: 0.38 },
      { freq: 1318.5, start: 0.3, dur: 0.38, gain: 0.08 },
    ], "triangle");
  }

  /** Short low "bzzt" for "Jeszcze nie". */
  wrong(): Promise<void> {
    return this.tones([
      { freq: 220, start: 0, dur: 0.16, slideTo: 196 },
      { freq: 174.6, start: 0.17, dur: 0.28, slideTo: 146.8 },
    ], "square", 0.07);
  }

  private async tones(
    notes: { freq: number; start: number; dur: number; gain?: number; slideTo?: number }[],
    type: OscillatorType,
    volume = 0.16,
  ): Promise<void> {
    this.stop();
    const ctx = this.context;
    const t0 = ctx.currentTime + 0.02;
    let last: OscillatorNode | undefined;
    let lastEnd = 0;
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(n.freq, t0 + n.start);
      if (n.slideTo) osc.frequency.linearRampToValueAtTime(n.slideTo, t0 + n.start + n.dur);
      const peak = n.gain ?? volume;
      gain.gain.setValueAtTime(0.0001, t0 + n.start);
      gain.gain.exponentialRampToValueAtTime(peak, t0 + n.start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + n.start + n.dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0 + n.start);
      osc.stop(t0 + n.start + n.dur + 0.02);
      this.playing.push(osc);
      if (n.start + n.dur >= lastEnd) {
        lastEnd = n.start + n.dur;
        last = osc;
      }
    }
    if (last) await ended(last);
  }
}

function ended(node: AudioScheduledSourceNode): Promise<void> {
  return new Promise((resolve) => {
    node.addEventListener("ended", () => resolve(), { once: true });
  });
}

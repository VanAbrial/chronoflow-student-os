export type AmbientTrackId = "rain" | "brownNoise" | "cafeHum";

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private nodes: Map<AmbientTrackId, { gain: GainNode; stop: () => void }> =
    new Map();

  private ensureContext() {
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.7;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx && this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
  }

  private createNoiseBuffer(type: "white" | "brown"): AudioBuffer {
    if (!this.ctx) throw new Error("AudioContext not initialized");
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    if (type === "white") {
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    } else {
      let lastOut = 0.0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 3.5;
      }
    }
    return buffer;
  }

  public setTrackVolume(track: AmbientTrackId, volume: number) {
    if (volume <= 0.01) {
      this.stopTrack(track);
      return;
    }

    this.ensureContext();
    if (!this.ctx || !this.masterGain) return;

    const existing = this.nodes.get(track);
    if (existing) {
      existing.gain.gain.setTargetAtTime(volume * 0.35, this.ctx.currentTime, 0.05);
      return;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = this.createNoiseBuffer(
      track === "brownNoise" ? "brown" : "white"
    );
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    if (track === "rain") {
      filter.type = "bandpass";
      filter.frequency.value = 950;
      filter.Q.value = 0.6;
    } else if (track === "cafeHum") {
      filter.type = "lowpass";
      filter.frequency.value = 340;
    } else {
      filter.type = "lowpass";
      filter.frequency.value = 500;
    }

    const trackGain = this.ctx.createGain();
    trackGain.gain.value = volume * 0.35;

    source.connect(filter);
    filter.connect(trackGain);
    trackGain.connect(this.masterGain);
    source.start();

    this.nodes.set(track, {
      gain: trackGain,
      stop: () => {
        try {
          source.stop();
          source.disconnect();
        } catch {
          // ignore already stopped
        }
      },
    });
  }

  public stopTrack(track: AmbientTrackId) {
    const existing = this.nodes.get(track);
    if (existing) {
      existing.stop();
      this.nodes.delete(track);
    }
  }

  public stopAll() {
    for (const key of Array.from(this.nodes.keys())) {
      this.stopTrack(key);
    }
  }
}

export const ambientEngine = new AmbientAudioEngine();
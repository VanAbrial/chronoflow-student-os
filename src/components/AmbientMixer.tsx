"use client";

import React, { useEffect, useState } from "react";
import { CloudRain, Coffee, Volume2, VolumeX, Waves } from "lucide-react";
import { ambientEngine, AmbientTrackId } from "@/lib/ambient-audio";

const TRACKS: Array<{
  id: AmbientTrackId;
  label: string;
  subtitle: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: "rain",
    label: "Rainfall",
    subtitle: "Bandpass synthesized rain",
    Icon: CloudRain,
  },
  {
    id: "brownNoise",
    label: "Deep Focus Noise",
    subtitle: "Warm low-frequency brown noise",
    Icon: Waves,
  },
  {
    id: "cafeHum",
    label: "Study Room Hum",
    subtitle: "Soft filtered room ambience",
    Icon: Coffee,
  },
];

export function AmbientMixer() {
  const [volumes, setVolumes] = useState<Record<AmbientTrackId, number>>({
    rain: 0,
    brownNoise: 0,
    cafeHum: 0,
  });

  useEffect(() => {
    return () => {
      ambientEngine.stopAll();
    };
  }, []);

  const updateVolume = (id: AmbientTrackId, value: number) => {
    setVolumes((prev) => ({ ...prev, [id]: value }));
    ambientEngine.setTrackVolume(id, value);
  };

  const anyActive = Object.values(volumes).some((v) => v > 0);

  return (
    <div className="border border-line bg-panel p-6">
      <div className="flex items-center justify-between border-b border-line pb-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-accent">
            Web Audio Synthesizer
          </span>
          <h3 className="mt-1 text-base font-semibold text-ink">
            Ambient Sound Mixer
          </h3>
        </div>

        {anyActive ? (
          <button
            type="button"
            onClick={() => {
              ambientEngine.stopAll();
              setVolumes({ rain: 0, brownNoise: 0, cafeHum: 0 });
            }}
            className="inline-flex items-center gap-1.5 border border-line bg-surface px-2.5 py-1.5 font-mono text-xs text-muted hover:text-ink"
          >
            <VolumeX className="h-3.5 w-3.5 text-amber" />
            <span>Mute All</span>
          </button>
        ) : (
          <Volume2 className="h-4 w-4 text-muted" />
        )}
      </div>

      <div className="mt-5 space-y-4">
        {TRACKS.map(({ id, label, subtitle, Icon }) => {
          const vol = volumes[id];
          return (
            <div key={id} className="border border-line bg-bg p-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 ${vol > 0 ? "text-accent" : "text-muted"}`}
                  />
                  <div>
                    <p className="text-xs font-medium text-ink">{label}</p>
                    <p className="text-[11px] text-muted">{subtitle}</p>
                  </div>
                </div>
                <span className="font-mono text-xs text-muted">
                  {Math.round(vol * 100)}%
                </span>
              </div>

              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={vol}
                onChange={(e) => updateVolume(id, Number(e.target.value))}
                aria-label={`${label} volume`}
                className="mt-3 h-1.5 w-full cursor-pointer appearance-none bg-surface accent-[#38BDF8]"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
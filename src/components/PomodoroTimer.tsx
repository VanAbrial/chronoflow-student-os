"use client";

import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2, Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import { TimerMode } from "@/types/chronoflow";

const MODE_CONFIG: Record<TimerMode, { label: string; minutes: number }> = {
  focus: { label: "Deep Focus", minutes: 25 },
  shortBreak: { label: "Short Break", minutes: 5 },
  longBreak: { label: "Long Break", minutes: 15 },
};

const SUBJECT_PRESETS = [
  "Mathematics",
  "Computer Science",
  "Physics",
  "English",
  "Web Development",
  "Python Scripting",
];

interface PomodoroTimerProps {
  onSessionComplete: (subject: string, durationMinutes: number, notes: string) => Promise<void>;
}

export function PomodoroTimer({ onSessionComplete }: PomodoroTimerProps) {
  const [mode, setMode] = useState<TimerMode>("focus");
  const [customMinutes, setCustomMinutes] = useState<number>(25);
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [running, setRunning] = useState<boolean>(false);
  const [subject, setSubject] = useState<string>("Computer Science");
  const [notes, setNotes] = useState<string>("");
  const [saving, setSaving] = useState<boolean>(false);
  const [justLogged, setJustLogged] = useState<string | null>(null);

  const completedRef = useRef(false);

  const switchMode = (nextMode: TimerMode) => {
    setRunning(false);
    setMode(nextMode);
    const mins = MODE_CONFIG[nextMode].minutes;
    setCustomMinutes(mins);
    setSecondsLeft(mins * 60);
    completedRef.current = false;
  };

  const handleMinutesChange = (mins: number) => {
    const clamped = Math.max(1, Math.min(120, mins));
    setRunning(false);
    setCustomMinutes(clamped);
    setSecondsLeft(clamped * 60);
    completedRef.current = false;
  };

  useEffect(() => {
    if (!running) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (secondsLeft === 0 && !completedRef.current) {
      completedRef.current = true;
      if (mode === "focus") {
        void handleRecordSession(customMinutes);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, mode]);

  const handleRecordSession = async (minutesToLog: number) => {
    setSaving(true);
    try {
      await onSessionComplete(subject || "General Study", minutesToLog, notes);
      setJustLogged(`+${minutesToLog}m logged for ${subject}`);
      setNotes("");
      setTimeout(() => setJustLogged(null), 4000);
    } finally {
      setSaving(false);
    }
  };

  const totalSeconds = customMinutes * 60;
  const progress = Math.max(0, Math.min(100, ((totalSeconds - secondsLeft) / totalSeconds) * 100));
  const minsFormatted = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secsFormatted = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="border border-line bg-panel p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
        <span className="font-mono text-xs uppercase tracking-widest text-accent">
          Focus Engine
        </span>
        <div className="flex gap-1.5">
          {(Object.keys(MODE_CONFIG) as TimerMode[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => switchMode(key)}
              className={`px-2.5 py-1 text-xs font-medium transition-colors ${
                mode === key
                  ? "bg-accent text-bg"
                  : "border border-line bg-surface text-muted hover:text-ink"
              }`}
            >
              {MODE_CONFIG[key].label}
            </button>
          ))}
        </div>
      </div>

      {/* Timer Display */}
      <div className="my-7 text-center">
        <div className="font-mono text-6xl font-bold tracking-tight text-ink sm:text-7xl">
          {minsFormatted}:{secsFormatted}
        </div>
        <div className="mx-auto mt-4 h-1.5 w-full max-w-sm overflow-hidden bg-surface">
          <div
            className="h-full bg-accent transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Subject & Duration Controls */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label className="block font-mono text-[10px] uppercase tracking-wider text-muted">
            Active Subject
          </label>
          <input
            type="text"
            list="subject-presets"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Computer Science"
            className="mt-1 h-10 w-full border border-line bg-bg px-3 text-sm text-ink focus:border-accent focus:outline-none"
          />
          <datalist id="subject-presets">
            {SUBJECT_PRESETS.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </div>

        <div>
          <label className="block font-mono text-[10px] uppercase tracking-wider text-muted">
            Minutes
          </label>
          <input
            type="number"
            min={1}
            max={120}
            value={customMinutes}
            onChange={(e) => handleMinutesChange(Number(e.target.value))}
            className="mt-1 h-10 w-full border border-line bg-bg px-3 font-mono text-sm text-ink focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-3">
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Optional session note (e.g. Chapter 4 Algebra exercises)"
          className="h-9 w-full border border-line bg-bg px-3 text-xs text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none"
        />
      </div>

      {/* Action Buttons */}
      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            if (secondsLeft === 0) {
              setSecondsLeft(customMinutes * 60);
              completedRef.current = false;
            }
            setRunning((r) => !r);
          }}
          className="flex h-11 flex-1 items-center justify-center gap-2 bg-accent px-5 text-sm font-semibold text-bg transition-opacity hover:opacity-90"
        >
          {running ? (
            <>
              <Pause className="h-4 w-4" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              <span>Start Session</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setSecondsLeft(customMinutes * 60);
            completedRef.current = false;
          }}
          className="flex h-11 w-11 items-center justify-center border border-line bg-surface text-muted hover:text-ink"
          aria-label="Reset Timer"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={() => void handleRecordSession(customMinutes)}
          className="flex h-11 items-center gap-1.5 border border-emerald/40 bg-surface px-3.5 text-xs font-medium text-emerald transition-colors hover:bg-emerald hover:text-bg disabled:opacity-50"
          title="Instantly log this session to database"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{saving ? "Saving..." : "Log Now"}</span>
        </button>
      </div>

      {justLogged && (
        <div className="mt-4 flex items-center gap-2 border border-emerald/40 bg-bg px-3 py-2 text-xs text-emerald">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{justLogged}</span>
        </div>
      )}
    </div>
  );
}
"use client";

import React, { useMemo } from "react";
import { FocusSession } from "@/types/chronoflow";

interface StudyHeatmapProps {
  sessions: FocusSession[];
}

export function StudyHeatmap({ sessions }: StudyHeatmapProps) {
  const { weeks, totalMinutes, activeDays } = useMemo(() => {
    const minutesByDay = new Map<string, number>();
    let total = 0;

    for (const s of sessions) {
      const dateKey = s.completed_at.slice(0, 10);
      minutesByDay.set(dateKey, (minutesByDay.get(dateKey) ?? 0) + s.duration_minutes);
      total += s.duration_minutes;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const totalDays = 24 * 7;
    const start = new Date(today);
    start.setDate(today.getDate() - (totalDays - 1));

    const weekColumns: Array<Array<{ date: string; minutes: number }>> = [];
    let currentWeek: Array<{ date: string; minutes: number }> = [];

    for (let i = 0; i < totalDays; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const iso = d.toISOString().slice(0, 10);
      currentWeek.push({
        date: iso,
        minutes: minutesByDay.get(iso) ?? 0,
      });

      if (currentWeek.length === 7) {
        weekColumns.push(currentWeek);
        currentWeek = [];
      }
    }

    return {
      weeks: weekColumns,
      totalMinutes: total,
      activeDays: minutesByDay.size,
    };
  }, [sessions]);

  const getCellColor = (minutes: number) => {
    if (minutes === 0) return "bg-surface border-line";
    if (minutes < 30) return "bg-emerald/30 border-emerald/40";
    if (minutes < 60) return "bg-emerald/55 border-emerald/60";
    if (minutes < 120) return "bg-emerald/80 border-emerald";
    return "bg-emerald border-emerald";
  };

  return (
    <div className="border border-line bg-panel p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-emerald">
            Telemetry Matrix
          </span>
          <h3 className="mt-1 text-base font-semibold text-ink">
            Study Consistency Heatmap (24 Weeks)
          </h3>
        </div>

        <div className="flex items-center gap-4 font-mono text-xs text-muted">
          <span>
            <strong className="text-ink">{totalMinutes}</strong> mins total
          </span>
          <span>
            <strong className="text-emerald">{activeDays}</strong> active days
          </span>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto pb-2">
        <div className="inline-flex gap-1.5">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1.5">
              {week.map((day) => (
                <div
                  key={day.date}
                  title={`${day.date}: ${day.minutes} minutes studied`}
                  className={`h-3.5 w-3.5 border transition-transform hover:scale-125 ${getCellColor(
                    day.minutes
                  )}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-[11px] text-muted">
        <span>Hover any cell to inspect daily focus minutes</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <span className="h-3 w-3 border border-line bg-surface" />
          <span className="h-3 w-3 border border-emerald/40 bg-emerald/30" />
          <span className="h-3 w-3 border border-emerald/60 bg-emerald/55" />
          <span className="h-3 w-3 border border-emerald bg-emerald" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
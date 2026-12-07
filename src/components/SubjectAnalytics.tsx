"use client";

import React, { useMemo } from "react";
import { Clock } from "lucide-react";
import { FocusSession } from "@/types/chronoflow";

interface SubjectAnalyticsProps {
  sessions: FocusSession[];
}

export function SubjectAnalytics({ sessions }: SubjectAnalyticsProps) {
  const { breakdown, maxMinutes } = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of sessions) {
      map.set(s.subject, (map.get(s.subject) ?? 0) + s.duration_minutes);
    }

    const sorted = Array.from(map.entries())
      .map(([subject, minutes]) => ({ subject, minutes }))
      .sort((a, b) => b.minutes - a.minutes)
      .slice(0, 6);

    return {
      breakdown: sorted,
      maxMinutes: sorted[0]?.minutes ?? 1,
    };
  }, [sessions]);

  return (
    <div className="border border-line bg-panel p-6">
      <div className="flex items-center justify-between border-b border-line pb-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-accent">
            Subject Distribution
          </span>
          <h3 className="mt-1 text-base font-semibold text-ink">
            Focus Time by Subject
          </h3>
        </div>
        <Clock className="h-4 w-4 text-muted" />
      </div>

      {breakdown.length === 0 ? (
        <p className="py-8 text-center text-xs text-muted">
          Complete or log a focus session to see subject telemetry here.
        </p>
      ) : (
        <div className="mt-5 space-y-4">
          {breakdown.map((item) => {
            const pct = Math.round((item.minutes / maxMinutes) * 100);
            return (
              <div key={item.subject}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink">{item.subject}</span>
                  <span className="font-mono text-muted">
                    {item.minutes} min ({Math.round((item.minutes / 60) * 10) / 10}h)
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full bg-surface">
                  <div
                    className="h-full bg-accent transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
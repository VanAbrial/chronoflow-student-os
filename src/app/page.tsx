"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Activity, Database, HardDrive, RefreshCw } from "lucide-react";
import { AmbientMixer } from "@/components/AmbientMixer";
import { PomodoroTimer } from "@/components/PomodoroTimer";
import { StudyHeatmap } from "@/components/StudyHeatmap";
import { SubjectAnalytics } from "@/components/SubjectAnalytics";
import { TaskPlanner } from "@/components/TaskPlanner";
import {
  FocusSession,
  StorageMode,
  StudyTask,
  TaskPriority,
} from "@/types/chronoflow";

const LOCAL_SESSIONS_KEY = "chronoflow_sessions_v1";
const LOCAL_TASKS_KEY = "chronoflow_tasks_v1";

export default function ChronoFlowDashboard() {
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [storageMode, setStorageMode] = useState<StorageMode>("local");
  const [loading, setLoading] = useState<boolean>(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [sessionsRes, tasksRes] = await Promise.all([
        fetch("/api/sessions"),
        fetch("/api/tasks"),
      ]);

      const sessionsJson = (await sessionsRes.json()) as {
        mode: StorageMode;
        sessions: FocusSession[];
      };
      const tasksJson = (await tasksRes.json()) as {
        mode: StorageMode;
        tasks: StudyTask[];
      };

      const activeMode =
        sessionsJson.mode === "postgresql" || tasksJson.mode === "postgresql"
          ? "postgresql"
          : "local";
      setStorageMode(activeMode);

      if (activeMode === "postgresql") {
        setSessions(sessionsJson.sessions ?? []);
        setTasks(tasksJson.tasks ?? []);
      } else {
        const savedSessions = localStorage.getItem(LOCAL_SESSIONS_KEY);
        const savedTasks = localStorage.getItem(LOCAL_TASKS_KEY);
        setSessions(savedSessions ? (JSON.parse(savedSessions) as FocusSession[]) : []);
        setTasks(savedTasks ? (JSON.parse(savedTasks) as StudyTask[]) : []);
      }
    } catch {
      const savedSessions = localStorage.getItem(LOCAL_SESSIONS_KEY);
      const savedTasks = localStorage.getItem(LOCAL_TASKS_KEY);
      setSessions(savedSessions ? (JSON.parse(savedSessions) as FocusSession[]) : []);
      setTasks(savedTasks ? (JSON.parse(savedTasks) as StudyTask[]) : []);
      setStorageMode("local");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSessionComplete = async (
    subject: string,
    durationMinutes: number,
    notes: string
  ) => {
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject,
        duration_minutes: durationMinutes,
        notes,
      }),
    });

    const data = (await res.json()) as {
      mode: StorageMode;
      session?: FocusSession;
    };

    if (data.session) {
      setSessions((prev) => {
        const updated = [data.session!, ...prev];
        if (data.mode === "local") {
          localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(updated));
        }
        return updated;
      });
    }
  };

  const handleAddTask = async (
    title: string,
    subject: string,
    priority: TaskPriority,
    dueDate: string
  ) => {
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        subject,
        priority,
        due_date: dueDate || null,
      }),
    });

    const data = (await res.json()) as {
      mode: StorageMode;
      task?: StudyTask;
    };

    if (data.task) {
      setTasks((prev) => {
        const updated = [data.task!, ...prev];
        if (data.mode === "local") {
          localStorage.setItem(LOCAL_TASKS_KEY, JSON.stringify(updated));
        }
        return updated;
      });
    }
  };

  const handleToggleTask = async (id: string, completed: boolean) => {
    setTasks((prev) => {
      const updated = prev.map((t) => (t.id === id ? { ...t, completed } : t));
      if (storageMode === "local") {
        localStorage.setItem(LOCAL_TASKS_KEY, JSON.stringify(updated));
      }
      return updated;
    });

    await fetch("/api/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, completed }),
    });
  };

  const handleDeleteTask = async (id: string) => {
    setTasks((prev) => {
      const updated = prev.filter((t) => t.id !== id);
      if (storageMode === "local") {
        localStorage.setItem(LOCAL_TASKS_KEY, JSON.stringify(updated));
      }
      return updated;
    });

    await fetch(`/api/tasks?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  };

  const todayIso = new Date().toISOString().slice(0, 10);
  const todayMinutes = sessions
    .filter((s) => s.completed_at.startsWith(todayIso))
    .reduce((sum, s) => sum + s.duration_minutes, 0);

  return (
    <div className="min-h-screen bg-bg text-ink">
      {/* Top Telemetry Bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-bg/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center border border-accent bg-panel font-mono text-xs font-bold text-accent">
              CF
            </span>
            <div>
              <h1 className="font-mono text-sm font-bold tracking-wider text-ink">
                CHRONOFLOW
              </h1>
              <p className="text-[11px] text-muted">
                Smart Student OS & Focus Telemetry
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Database Connection Status Badge */}
            <div className="flex items-center gap-2 border border-line bg-panel px-3 py-1.5 font-mono text-xs">
              {storageMode === "postgresql" ? (
                <>
                  <Database className="h-3.5 w-3.5 text-emerald" />
                  <span className="text-emerald">PostgreSQL Synced</span>
                </>
              ) : (
                <>
                  <HardDrive className="h-3.5 w-3.5 text-amber" />
                  <span className="text-amber">Local Storage Mode</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              className="flex h-8 w-8 items-center justify-center border border-line bg-panel text-muted hover:text-ink"
              title="Refresh telemetry"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard Grid */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Quick Telemetry Strip */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="border border-line bg-panel p-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
              Today&apos;s Focus
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-accent">
              {todayMinutes} <span className="text-xs font-normal text-muted">mins</span>
            </p>
          </div>

          <div className="border border-line bg-panel p-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
              Completed Sessions
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-ink">
              {sessions.length}
            </p>
          </div>

          <div className="border border-line bg-panel p-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
              Active Tasks
            </p>
            <div className="mt-1 flex items-center justify-between">
              <p className="font-mono text-2xl font-bold text-emerald">
                {tasks.filter((t) => !t.completed).length}
              </p>
              <Activity className="h-4 w-4 text-emerald" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Timer + Ambient Sound Synthesizer */}
          <div className="space-y-8 lg:col-span-5">
            <PomodoroTimer onSessionComplete={handleSessionComplete} />
            <AmbientMixer />
          </div>

          {/* Right Column: Heatmap + Subject Analytics + Task Planner */}
          <div className="space-y-8 lg:col-span-7">
            <StudyHeatmap sessions={sessions} />
            <SubjectAnalytics sessions={sessions} />
            <TaskPlanner
              tasks={tasks}
              onAddTask={handleAddTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
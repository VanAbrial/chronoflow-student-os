"use client";

import React, { useState } from "react";
import { CheckSquare, Plus, Square, Trash2 } from "lucide-react";
import { StudyTask, TaskPriority } from "@/types/chronoflow";

interface TaskPlannerProps {
  tasks: StudyTask[];
  onAddTask: (
    title: string,
    subject: string,
    priority: TaskPriority,
    dueDate: string
  ) => Promise<void>;
  onToggleTask: (id: string, completed: boolean) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
}

const PRIORITY_BADGE: Record<TaskPriority, string> = {
  high: "border-amber/50 text-amber",
  medium: "border-accent/50 text-accent",
  low: "border-line text-muted",
};

export function TaskPlanner({
  tasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}: TaskPlannerProps) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Mathematics");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [adding, setAdding] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2) return;
    setAdding(true);
    try {
      await onAddTask(title.trim(), subject.trim() || "General", priority, dueDate);
      setTitle("");
      setDueDate("");
    } finally {
      setAdding(false);
    }
  };

  const pendingCount = tasks.filter((t) => !t.completed).length;

  return (
    <div className="border border-line bg-panel p-6">
      <div className="flex items-center justify-between border-b border-line pb-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-accent">
            Action Queue
          </span>
          <h3 className="mt-1 text-base font-semibold text-ink">
            Study Tasks & Exam Targets
          </h3>
        </div>
        <span className="border border-line bg-surface px-2.5 py-1 font-mono text-xs text-muted">
          {pendingCount} pending
        </span>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add homework, coding milestone, or exam topic..."
          className="h-10 w-full border border-line bg-bg px-3 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none"
        />

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            className="h-9 border border-line bg-bg px-3 text-xs text-ink focus:border-accent focus:outline-none"
          />

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className="h-9 border border-line bg-bg px-2.5 text-xs text-ink focus:border-accent focus:outline-none"
          >
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>

          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="h-9 border border-line bg-bg px-2.5 font-mono text-xs text-ink focus:border-accent focus:outline-none"
          />

          <button
            type="submit"
            disabled={adding || title.trim().length < 2}
            className="flex h-9 items-center justify-center gap-1.5 bg-accent px-4 text-xs font-semibold text-bg transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Task</span>
          </button>
        </div>
      </form>

      <div className="mt-6 space-y-2">
        {tasks.length === 0 ? (
          <p className="border border-dashed border-line py-8 text-center text-xs text-muted">
            No study tasks yet. Add your first task above to sync with PostgreSQL.
          </p>
        ) : (
          tasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center justify-between gap-3 border border-line bg-bg p-3 transition-colors hover:border-ink/30"
            >
              <button
                type="button"
                onClick={() => void onToggleTask(task.id, !task.completed)}
                className="flex min-w-0 flex-1 items-start gap-3 text-left"
              >
                {task.completed ? (
                  <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald" />
                ) : (
                  <Square className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
                )}
                <div className="min-w-0">
                  <p
                    className={`truncate text-sm font-medium ${
                      task.completed ? "text-muted line-through" : "text-ink"
                    }`}
                  >
                    {task.title}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[10px]">
                    <span className="text-muted">{task.subject}</span>
                    <span
                      className={`border px-1.5 py-0.5 uppercase ${
                        PRIORITY_BADGE[task.priority]
                      }`}
                    >
                      {task.priority}
                    </span>
                    {task.due_date && (
                      <span className="text-muted">Due {task.due_date}</span>
                    )}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => void onDeleteTask(task.id)}
                className="p-1.5 text-muted transition-colors hover:text-amber"
                aria-label="Delete task"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
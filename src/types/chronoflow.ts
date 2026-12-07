export type TimerMode = "focus" | "shortBreak" | "longBreak";

export type TaskPriority = "low" | "medium" | "high";

export interface FocusSession {
  id: string;
  subject: string;
  duration_minutes: number;
  notes?: string | null;
  completed_at: string;
}

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  priority: TaskPriority;
  due_date?: string | null;
  completed: boolean;
  created_at: string;
}

export type StorageMode = "postgresql" | "local";
import { NextRequest, NextResponse } from "next/server";
import { isPostgresConfigured, supabaseFetch } from "@/lib/supabase-rest";
import { StudyTask, TaskPriority } from "@/types/chronoflow";

export const runtime = "nodejs";

export async function GET() {
  if (!isPostgresConfigured()) {
    return NextResponse.json({ mode: "local", tasks: [] });
  }

  try {
    const tasks = await supabaseFetch<StudyTask[]>(
      "study_tasks?select=*&order=created_at.desc&limit=200"
    );
    return NextResponse.json({
      mode: "postgresql",
      tasks: tasks ?? [],
    });
  } catch (err) {
    return NextResponse.json(
      {
        mode: "local",
        error: err instanceof Error ? err.message : "Failed to load tasks",
        tasks: [],
      },
      { status: 502 }
    );
  }
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const subject = typeof body.subject === "string" ? body.subject.trim() : "General";
  const priority = (
    ["low", "medium", "high"].includes(String(body.priority))
      ? body.priority
      : "medium"
  ) as TaskPriority;
  const dueDate =
    typeof body.due_date === "string" && body.due_date.trim()
      ? body.due_date.trim()
      : null;

  if (title.length < 2) {
    return NextResponse.json(
      { error: "Task title must be at least 2 characters." },
      { status: 400 }
    );
  }

  if (!isPostgresConfigured()) {
    const localTask: StudyTask = {
      id: crypto.randomUUID(),
      title,
      subject,
      priority,
      due_date: dueDate,
      completed: false,
      created_at: new Date().toISOString(),
    };
    return NextResponse.json({ mode: "local", task: localTask });
  }

  try {
    const inserted = await supabaseFetch<StudyTask[]>("study_tasks", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        title,
        subject,
        priority,
        due_date: dueDate,
      }),
    });

    return NextResponse.json({
      mode: "postgresql",
      task: inserted[0],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create task" },
      { status: 502 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id : "";
  const completed = Boolean(body.completed);

  if (!id) {
    return NextResponse.json({ error: "Task ID is required" }, { status: 400 });
  }

  if (!isPostgresConfigured()) {
    return NextResponse.json({ mode: "local", updated: true });
  }

  try {
    await supabaseFetch(`study_tasks?id=eq.${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ completed }),
    });
    return NextResponse.json({ mode: "postgresql", updated: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update task" },
      { status: 502 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") ?? "";
  if (!id) {
    return NextResponse.json({ error: "Task ID is required" }, { status: 400 });
  }

  if (!isPostgresConfigured()) {
    return NextResponse.json({ mode: "local", deleted: true });
  }

  try {
    await supabaseFetch(`study_tasks?id=eq.${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    return NextResponse.json({ mode: "postgresql", deleted: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete task" },
      { status: 502 }
    );
  }
}
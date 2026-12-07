import { NextRequest, NextResponse } from "next/server";
import { isPostgresConfigured, supabaseFetch } from "@/lib/supabase-rest";
import { FocusSession } from "@/types/chronoflow";

export const runtime = "nodejs";

export async function GET() {
  if (!isPostgresConfigured()) {
    return NextResponse.json({
      mode: "local",
      sessions: [],
    });
  }

  try {
    const sessions = await supabaseFetch<FocusSession[]>(
      "focus_sessions?select=*&order=completed_at.desc&limit=300"
    );
    return NextResponse.json({
      mode: "postgresql",
      sessions: sessions ?? [],
    });
  } catch (err) {
    return NextResponse.json(
      {
        mode: "local",
        error: err instanceof Error ? err.message : "Failed to fetch sessions",
        sessions: [],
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

  const subject = typeof body.subject === "string" ? body.subject.trim() : "General Study";
  const durationMinutes = Number(body.duration_minutes);
  const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 300) : null;

  if (!subject || !Number.isFinite(durationMinutes) || durationMinutes <= 0) {
    return NextResponse.json(
      { error: "Subject and positive duration_minutes are required." },
      { status: 400 }
    );
  }

  if (!isPostgresConfigured()) {
    const fallbackSession: FocusSession = {
      id: crypto.randomUUID(),
      subject,
      duration_minutes: Math.round(durationMinutes),
      notes,
      completed_at: new Date().toISOString(),
    };
    return NextResponse.json({ mode: "local", session: fallbackSession });
  }

  try {
    const inserted = await supabaseFetch<FocusSession[]>("focus_sessions", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        subject,
        duration_minutes: Math.round(durationMinutes),
        notes,
      }),
    });

    return NextResponse.json({
      mode: "postgresql",
      session: inserted[0],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save session" },
      { status: 502 }
    );
  }
}
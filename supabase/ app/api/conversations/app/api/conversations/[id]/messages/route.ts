import { NextRequest, NextResponse } from "next/server";
import {
  verifyUser,
  createUserClient,
} from "@/lib/supabase-server";

export const runtime = "nodejs";

type Context = {
  params: Promise<{ id: string }>;
};

async function authenticate(request: NextRequest) {
  const authorization = request.headers.get("authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice(7)
    : "";

  if (!token) return null;

  const user = await verifyUser(token);

  if (!user) return null;

  return {
    user,
    supabase: createUserClient(token),
  };
}

export async function GET(
  request: NextRequest,
  context: Context
) {
  try {
    const auth = await authenticate(request);

    if (!auth) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const { data, error } = await auth.supabase
      .from("messages")
      .select("id, role, content, created_at")
      .eq("conversation_id", id)
      .eq("user_id", auth.user.id)
      .order("created_at", { ascending: true })
      .limit(200);

    if (error) {
      return NextResponse.json(
        { error: "Unable to load messages." },
        { status: 500 }
      );
    }

    return NextResponse.json({ messages: data || [] });
  } catch {
    return NextResponse.json(
      { error: "Message service failed." },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  context: Context
) {
  try {
    const auth = await authenticate(request);

    if (!auth) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();

    const role = body.role;
    const content =
      typeof body.content === "string"
        ? body.content.trim()
        : "";

    if (
      !["user", "assistant"].includes(role) ||
      !content ||
      content.length > 12000
    ) {
      return NextResponse.json(
        { error: "Invalid message." },
        { status: 400 }
      );
    }

    const { data: conversation, error: checkError } =
      await auth.supabase
        .from("conversations")
        .select("id")
        .eq("id", id)
        .eq("user_id", auth.user.id)
        .maybeSingle();

    if (checkError || !conversation) {
      return NextResponse.json(
        { error: "Conversation not found." },
        { status: 404 }
      );
    }

    const { data, error } = await auth.supabase
      .from("messages")
      .insert({
        conversation_id: id,
        user_id: auth.user.id,
        role,
        content,
      })
      .select("id, role, content, created_at")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Unable to save message." },
        { status: 500 }
      );
    }

    await auth.supabase
      .from("conversations")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("user_id", auth.user.id);

    return NextResponse.json({ message: data }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Message service failed." },
      { status: 500 }
    );
  }
    }

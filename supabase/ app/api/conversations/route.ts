import { NextRequest, NextResponse } from "next/server";
import {
  verifyUser,
  createUserClient,
} from "@/lib/supabase-server";

export const runtime = "nodejs";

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

export async function GET(request: NextRequest) {
  try {
    const auth = await authenticate(request);

    if (!auth) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const { data, error } = await auth.supabase
      .from("conversations")
      .select("id, title, created_at, updated_at")
      .eq("user_id", auth.user.id)
      .order("updated_at", { ascending: false })
      .limit(50);

    if (error) {
      return NextResponse.json(
        { error: "Unable to load conversations." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      conversations: data || [],
    });
  } catch {
    return NextResponse.json(
      { error: "Conversation service failed." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await authenticate(request);

    if (!auth) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const title =
      typeof body.title === "string"
        ? body.title.trim().slice(0, 120)
        : "New Conversation";

    const { data, error } = await auth.supabase
      .from("conversations")
      .insert({
        user_id: auth.user.id,
        title: title || "New Conversation",
      })
      .select("id, title, created_at, updated_at")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Unable to create conversation." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { conversation: data },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Conversation service failed." },
      { status: 500 }
    );
  }
    }

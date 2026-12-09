import { NextRequest, NextResponse } from "next/server";
import {
  verifyUser,
  createUserClient,
} from "@/lib/supabase-server";

export const runtime = "nodejs";

async function getAuthenticatedClient(request: NextRequest) {
  const authorization = request.headers.get("authorization");

  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice(7)
    : "";

  const user = await verifyUser(token);

  if (!user || !token) return null;

  return {
    user,
    supabase: createUserClient(token),
  };
}

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthenticatedClient(request);

    if (!auth) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const { data, error } = await auth.supabase
      .from("memories")
      .select("id, content, created_at")
      .eq("user_id", auth.user.id)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: "Unable to load memories." },
        { status: 500 }
      );
    }

    return NextResponse.json({ memories: data || [] });
  } catch {
    return NextResponse.json(
      { error: "Memory service failed." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthenticatedClient(request);

    if (!auth) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const content =
      typeof body.content === "string"
        ? body.content.trim()
        : "";

    if (!content || content.length > 2000) {
      return NextResponse.json(
        { error: "Memory must contain 1–2000 characters." },
        { status: 400 }
      );
    }

    const { data, error } = await auth.supabase
      .from("memories")
      .insert({
        user_id: auth.user.id,
        content,
      })
      .select("id, content, created_at")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Unable to save memory." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { memory: data },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Memory service failed." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const auth = await getAuthenticatedClient(request);

    if (!auth) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const id = request.nextUrl.searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Memory ID is required." },
        { status: 400 }
      );
    }

    const { error } = await auth.supabase
      .from("memories")
      .delete()
      .eq("id", id)
      .eq("user_id", auth.user.id);

    if (error) {
      return NextResponse.json(
        { error: "Unable to delete memory." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Memory service failed." },
      { status: 500 }
    );
  }
      }

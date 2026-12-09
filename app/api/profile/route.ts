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
      .from("profiles")
      .select("id, display_name, created_at")
      .eq("id", auth.user.id)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: "Unable to load profile." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      profile: {
        id: auth.user.id,
        email: auth.user.email,
        displayName: data?.display_name || "",
        createdAt: data?.created_at || auth.user.created_at,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Profile service failed." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const auth = await authenticate(request);

    if (!auth) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const displayName =
      typeof body.displayName === "string"
        ? body.displayName.trim()
        : "";

    if (!displayName || displayName.length > 80) {
      return NextResponse.json(
        { error: "Name must contain 1–80 characters." },
        { status: 400 }
      );
    }

    const { data, error } = await auth.supabase
      .from("profiles")
      .upsert({
        id: auth.user.id,
        display_name: displayName,
      })
      .select("id, display_name, created_at")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Unable to update profile." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      profile: data,
    });
  } catch {
    return NextResponse.json(
      { error: "Profile service failed." },
      { status: 500 }
    );
  }
      }

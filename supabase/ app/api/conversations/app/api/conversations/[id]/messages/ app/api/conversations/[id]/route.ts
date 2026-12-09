import { NextRequest, NextResponse } from "next/server";
import {
  verifyUser,
  createUserClient,
} from "@/lib/supabase-server";

export const runtime = "nodejs";

type Context = {
  params: Promise<{ id: string }>;
};

export async function DELETE(
  request: NextRequest,
  context: Context
) {
  try {
    const authorization = request.headers.get("authorization");
    const token = authorization?.startsWith("Bearer ")
      ? authorization.slice(7)
      : "";

    if (!token) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const user = await verifyUser(token);

    if (!user) {
      return NextResponse.json(
        { error: "Invalid session." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const supabase = createUserClient(token);

    const { data, error } = await supabase
      .from("conversations")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: "Unable to delete conversation." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Conversation not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      deletedId: data.id,
    });
  } catch {
    return NextResponse.json(
      { error: "Conversation service failed." },
      { status: 500 }
    );
  }
        }

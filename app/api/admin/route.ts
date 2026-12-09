import { NextRequest, NextResponse } from "next/server";
import { verifyUser } from "@/lib/supabase-server";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization");

    const accessToken = authorization?.startsWith("Bearer ")
      ? authorization.slice(7)
      : "";

    const user = await verifyUser(accessToken);

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const adminEmails = (process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean);

    if (
      !user.email ||
      !adminEmails.includes(user.email.toLowerCase())
    ) {
      return NextResponse.json(
        { error: "Admin access denied." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      status: "authorized",
      admin: {
        email: user.email,
      },
      services: {
        aiConfigured: Boolean(process.env.OPENROUTER_API_KEY),
        databaseConfigured: Boolean(
          process.env.NEXT_PUBLIC_SUPABASE_URL &&
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
        ),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to verify admin access." },
      { status: 500 }
    );
  }
      }

import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    app: "JARVIS AI Assistant",
    status: "online",
    services: {
      ai: Boolean(process.env.OPENROUTER_API_KEY),
      database: Boolean(
        process.env.NEXT_PUBLIC_SUPABASE_URL &&
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      ),
    },
    timestamp: new Date().toISOString(),
  });
        }

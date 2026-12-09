import { NextRequest, NextResponse } from "next/server";
import { verifyUser } from "@/lib/supabase-server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "AI service is not configured." },
        { status: 503 }
      );
    }

    const authorization = request.headers.get("authorization");
    const accessToken = authorization?.startsWith("Bearer ")
      ? authorization.slice(7)
      : "";

    const user = await verifyUser(accessToken);

    if (!user) {
      return NextResponse.json(
        { error: "Please log in to use JARVIS." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const message =
      typeof body.message === "string" ? body.message.trim() : "";

    if (!message || message.length > 10000) {
      return NextResponse.json(
        { error: "Invalid message." },
        { status: 400 }
      );
    }

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "X-Title": "JARVIS AI Assistant",
        },
        body: JSON.stringify({
          model:
            process.env.OPENROUTER_MODEL ||
            "openai/gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are JARVIS, a helpful personal AI assistant. Give accurate and clear answers.",
            },
            {
              role: "user",
              content: message,
            },
          ],
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: "AI service request failed." },
        { status: 502 }
      );
    }

    const reply = data.choices?.[0]?.message?.content;

    if (typeof reply !== "string" || !reply.trim()) {
      return NextResponse.json(
        { error: "Empty AI response." },
        { status: 502 }
      );
    }

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("JARVIS chat error:", error);

    return NextResponse.json(
      { error: "Server error occurred." },
      { status: 500 }
    );
  }
      }

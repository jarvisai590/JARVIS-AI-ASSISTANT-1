
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      return errorResponse("Supabase environment variables are missing.", 500);
    }

    if (!apiKey) {
      return errorResponse("OPENROUTER_API_KEY is missing in Vercel.", 500);
    }

    const authorization = request.headers.get("authorization") || "";
    const token = authorization.startsWith("Bearer ")
      ? authorization.slice(7).trim()
      : "";

    if (!token) {
      return errorResponse("Please log in again.", 401);
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      return errorResponse("Your login session is invalid. Please log in again.", 401);
    }

    let body: { message?: unknown };

    try {
      body = await request.json();
    } catch {
      return errorResponse("Invalid JSON request.", 400);
    }

    const message =
      typeof body.message === "string" ? body.message.trim() : "";

    if (!message) {
      return errorResponse("Please enter a message.", 400);
    }

    if (message.length > 10000) {
      return errorResponse("Message is too long.", 400);
    }

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://jarvis-ai-assistant.vercel.app",
          "X-Title": "JARVIS AI Assistant",
        },
        body: JSON.stringify({
          model: "openrouter/free",
          messages: [
            {
              role: "system",
              content:
                "You are JARVIS, a helpful AI assistant. Reply in the same language as the user. Be clear, accurate, and friendly.",
            },
            {
              role: "user",
              content: message,
            },
          ],
        }),
        cache: "no-store",
      }
    );

    const result = await response.json().catch(() => null);

    if (!response.ok) {
      const providerError =
        result?.error?.message || "OpenRouter API request failed.";
      return errorResponse(providerError, response.status);
    }

    const reply = result?.choices?.[0]?.message?.content;

    if (typeof reply !== "string" || !reply.trim()) {
      return errorResponse("JARVIS did not receive a response. Try again.", 502);
    }

    return NextResponse.json({ reply: reply.trim() });
  } catch (error) {
    console.error("JARVIS API error:", error);
    return errorResponse("Internal chat server error.", 500);
  }
}

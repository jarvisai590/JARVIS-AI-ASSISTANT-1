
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
    const geminiApiKey = process.env.GEMINI_API_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      return errorResponse("Supabase environment variables are missing.", 500);
    }

    if (!geminiApiKey) {
      return errorResponse("GEMINI_API_KEY is missing in Vercel.", 500);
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
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": geminiApiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "You are JARVIS, a helpful AI assistant. Reply in the same language as the user. Be clear, accurate, and friendly."
            }]
          },
          contents: [{
            role: "user",
            parts: [{ text: message }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048
          }
        }),
        cache: "no-store"
      }
    );

    const result = await response.json().catch(() => null);

    if (!response.ok) {
      const providerError =
        result?.error?.message || "Gemini API request failed.";
      return errorResponse(providerError, response.status);
    }

    const reply = result?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || "")
      .join("")
      .trim();

    if (!reply) {
      return errorResponse("JARVIS did not receive a response. Try again.", 502);
    }

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("JARVIS API error:", error);
    return errorResponse("Internal chat server error.", 500);
  }
}

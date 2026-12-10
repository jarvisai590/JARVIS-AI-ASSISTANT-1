import { NextRequest, NextResponse } from "next/server";
import { verifyUser } from "@/lib/supabase-server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization") || "";
    const token = authorization.startsWith("Bearer ")
      ? authorization.slice(7)
      : "";

    const user = await verifyUser(token);
    if (!user) {
      return NextResponse.json({ error: "Please log in again." }, { status: 401 });
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    const model =
      process.env.OPENROUTER_VISION_MODEL ||
      process.env.OPENROUTER_MODEL;

    if (!apiKey || !model) {
      return NextResponse.json(
        { error: "OpenRouter API settings are missing." },
        { status: 500 }
      );
    }

    const form = await request.formData();
    const image = form.get("image");

    if (!(image instanceof File)) {
      return NextResponse.json({ error: "Please select an image." }, { status: 400 });
    }

    if (!image.type.startsWith("image/")) {
      return NextResponse.json({ error: "Invalid image file." }, { status: 400 });
    }

    if (image.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Image must be under 5 MB." }, { status: 400 });
    }

    const base64 = Buffer.from(await image.arrayBuffer()).toString("base64");
    const imageUrl = `data:${image.type};base64,${base64}`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "https://vercel.app",
        "X-Title": "JARVIS AI Assistant",
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Describe this image clearly. Identify visible objects, text, and useful details. Do not guess details that cannot be seen.",
              },
              {
                type: "image_url",
                image_url: { url: imageUrl },
              },
            ],
          },
        ],
        max_tokens: 700,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: result.error?.message || "The selected model may not support image analysis." },
        { status: response.status }
      );
    }

    const answer = result.choices?.[0]?.message?.content;
    const description =
      typeof answer === "string"
        ? answer
        : Array.isArray(answer)
          ? answer.map((part: { text?: string }) => part.text || "").join("\n")
          : "";

    if (!description) {
      return NextResponse.json({ error: "No scan result was returned." }, { status: 502 });
    }

    return NextResponse.json({ result: description });
  } catch {
    return NextResponse.json(
      { error: "Image scan failed. Please try again." },
      { status: 500 }
    );
  }
}

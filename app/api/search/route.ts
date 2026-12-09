import { NextRequest, NextResponse } from "next/server";
import { verifyUser } from "@/lib/supabase-server";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization");
    const token = authorization?.startsWith("Bearer ")
      ? authorization.slice(7)
      : "";

    const user = await verifyUser(token);

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const query = request.nextUrl.searchParams.get("q")?.trim();

    if (!query || query.length > 300) {
      return NextResponse.json(
        { error: "Enter a valid search query." },
        { status: 400 }
      );
    }

    const url = new URL(
      "https://api.duckduckgo.com/"
    );

    url.searchParams.set("q", query);
    url.searchParams.set("format", "json");
    url.searchParams.set("no_html", "1");
    url.searchParams.set("skip_disambig", "1");

    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(10000),
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Search service unavailable." },
        { status: 502 }
      );
    }

    const result = await response.json();

    return NextResponse.json({
      query,
      answer: result.AbstractText || "",
      source: result.AbstractURL || "",
      heading: result.Heading || "",
      relatedTopics: (result.RelatedTopics || [])
        .filter(
          (item: any) =>
            item.Text && item.FirstURL
        )
        .slice(0, 8)
        .map((item: any) => ({
          text: item.Text,
          url: item.FirstURL,
        })),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to complete search." },
      { status: 500 }
    );
  }
      }

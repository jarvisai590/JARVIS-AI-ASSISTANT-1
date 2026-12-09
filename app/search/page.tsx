
"use client";

import { useState, FormEvent } from "react";
import { Search, ExternalLink, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

type SearchResult = {
  query: string;
  answer: string;
  source: string;
  heading: string;
  relatedTopics: {
    text: string;
    url: string;
  }[];
};

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const value = query.trim();

    if (!value || loading || !supabase) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const { data, error: authError } =
        await supabase.auth.getSession();

      if (authError || !data.session) {
        throw new Error("Please login first.");
      }

      const response = await fetch(
        `/api/search?q=${encodeURIComponent(value)}`,
        {
          headers: {
            Authorization: `Bearer ${data.session.access_token}`,
          },
          cache: "no-store",
        }
      );

      const dataResult = await response.json();

      if (!response.ok) {
        throw new Error(
          dataResult.error || "Search failed."
        );
      }

      setResult(dataResult);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="main">
      <section className="hero">
        <h1>JARVIS Web Search</h1>
        <p>Search the web using JARVIS.</p>
      </section>

      <section className="chat-card">
        <form
          onSubmit={handleSearch}
          className="chat-form"
        >
          <input
            value={query}
            onChange={(event) =>
              setQuery(event.target.value)
            }
            placeholder="What do you want to search?"
            aria-label="Search query"
            maxLength={300}
          />

          <button
            type="submit"
            disabled={loading || !query.trim()}
          >
            {loading ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Search />
            )}
            Search
          </button>
        </form>

        {error && (
          <p className="error">{error}</p>
        )}

        {result && (
          <div className="messages">
            <h2>
              {result.heading || result.query}
            </h2>

            {result.answer ? (
              <p>{result.answer}</p>
            ) : (
              <p>
                No instant answer found.
                Try another search.
              </p>
            )}

            {result.source && (
              <p>
                <a
                  href={result.source}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View source <ExternalLink size={14} />
                </a>
              </p>
            )}

            {result.relatedTopics.length > 0 && (
              <>
                <h3>Related results</h3>

                {result.relatedTopics.map(
                  (item, index) => (
                    <article
                      key={`${item.url}-${index}`}
                      className="message assistant"
                    >
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {item.text}
                        <ExternalLink size={14} />
                      </a>
                    </article>
                  )
                )}
              </>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

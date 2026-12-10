"use client";

import { useEffect, useState, FormEvent } from "react";
import { Trash2, Plus, Brain } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Memory = {
  id: string;
  content: string;
  created_at: string;
};

export default function MemoriesPage() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function request(path: string, method = "GET", body?: object) {
    if (!supabase) throw new Error("Supabase is not configured.");
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw new Error("Please login first.");

    const response = await fetch(path, {
      method,
      headers: {
        Authorization: `Bearer ${data.session.access_token}`,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Request failed.");
    return result;
  }

  async function loadMemories() {
    setLoading(true);
    setError("");
    try {
      const result = await request("/api/memory");
      setMemories(result.memories || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load memories.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMemories();
  }, []);

  async function addMemory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!content.trim() || saving) return;
    setSaving(true);
    setError("");
    try {
      const result = await request("/api/memory", "POST", { content });
      setMemories((current) => [result.memory, ...current]);
      setContent("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save memory.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteMemory(id: string) {
    if (!window.confirm("Delete this memory?")) return;
    try {
      await request(`/api/memory?id=${encodeURIComponent(id)}`, "DELETE");
      setMemories((current) => current.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete memory.");
    }
  }

  return (
    <main className="main">
      <section className="hero">
        <Brain size={34} />
        <h1>JARVIS Memories</h1>
        <p>Save information you want JARVIS to keep.</p>
      </section>

      <section className="chat-card">
        <form onSubmit={addMemory} className="chat-form">
          <input
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Write a memory..."
            maxLength={2000}
            aria-label="New memory"
          />
          <button type="submit" disabled={saving || !content.trim()}>
            <Plus size={18} /> {saving ? "Saving..." : "Save"}
          </button>
        </form>

        {error && <p className="error">{error}</p>}
        {loading ? (
          <p>Loading memories...</p>
        ) : memories.length === 0 ? (
          <p>No memories saved yet.</p>
        ) : (
          <div className="messages">
            {memories.map((memory) => (
              <article className="message assistant" key={memory.id}>
                <p>{memory.content}</p>
                <small>{new Date(memory.created_at).toLocaleString()}</small>
                <button
                  type="button"
                  className="settings-reset"
                  onClick={() => deleteMemory(memory.id)}
                  aria-label="Delete memory"
                >
                  <Trash2 size={16} /> Delete
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

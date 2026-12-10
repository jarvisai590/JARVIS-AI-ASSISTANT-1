"use client";

import { useEffect, useState, FormEvent } from "react";
import { BookOpen, Trash2 } from "lucide-react";

type Entry = { id: string; text: string; date: string };

export default function JournalPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [text, setText] = useState("");

  useEffect(() => {
    try {
      setEntries(JSON.parse(localStorage.getItem("jarvis_journal") || "[]"));
    } catch {
      setEntries([]);
    }
  }, []);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!text.trim()) return;
    const updated = [
      { id: crypto.randomUUID(), text: text.trim(), date: new Date().toISOString() },
      ...entries,
    ];
    setEntries(updated);
    localStorage.setItem("jarvis_journal", JSON.stringify(updated));
    setText("");
  }

  function remove(id: string) {
    const updated = entries.filter((entry) => entry.id !== id);
    setEntries(updated);
    localStorage.setItem("jarvis_journal", JSON.stringify(updated));
  }

  return (
    <main className="main">
      <section className="hero">
        <BookOpen size={34} />
        <h1>My Journal</h1>
        <p>Write down your thoughts and daily experiences.</p>
      </section>
      <section className="chat-card">
        <form onSubmit={save} className="chat-form">
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Write your journal entry..."
            rows={5}
            maxLength={5000}
            required
          />
          <button type="submit" disabled={!text.trim()}>Save Entry</button>
        </form>
        <div className="messages">
          {entries.map((entry) => (
            <article className="message assistant" key={entry.id}>
              <p>{entry.text}</p>
              <small>{new Date(entry.date).toLocaleString()}</small>
              <button className="settings-reset" onClick={() => remove(entry.id)}>
                <Trash2 size={16} /> Delete
              </button>
            </article>
          ))}
          {entries.length === 0 && <p>Your journal is empty.</p>}
        </div>
      </section>
    </main>
  );
}

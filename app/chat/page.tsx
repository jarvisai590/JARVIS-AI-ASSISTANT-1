"use client";

import { useState, FormEvent } from "react";
import { Send, Bot, User } from "lucide-react";
import { supabase } from "../../lib/supabase";

type Message = { role: "user" | "assistant"; content: string };

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hello! I am JARVIS. How can I help you today?" }
  ]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = text.trim();
    if (!message || loading) return;

    setMessages((old) => [...old, { role: "user", content: message }]);
    setText("");
    setError("");
    setLoading(true);

    try {
      const { data } = await supabase!.auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error("Please log in again.");

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Chat request failed.");

      setMessages((old) => [
        ...old,
        { role: "assistant", content: result.reply || "I could not generate a reply." }
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="main">
      <section className="hero">
        <Bot size={34} />
        <h1>JARVIS Chat</h1>
        <p>Talk with your AI assistant.</p>
      </section>

      <section className="chat-card">
        <div className="messages">
          {messages.map((message, index) => (
            <article className={`message ${message.role}`} key={index}>
              {message.role === "assistant" ? <Bot size={18} /> : <User size={18} />}
              <p>{message.content}</p>
            </article>
          ))}
          {loading && <p>JARVIS is thinking...</p>}
          {error && <p className="error">{error}</p>}
        </div>

        <form onSubmit={sendMessage} className="chat-form">
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Message JARVIS..."
            maxLength={4000}
            disabled={loading}
          />
          <button type="submit" disabled={loading || !text.trim()}>
            <Send size={18} /> Send
          </button>
        </form>
      </section>
    </main>
  );
}

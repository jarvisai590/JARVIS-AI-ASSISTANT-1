
"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Send, Bot, User, Mic, Volume2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import AssistantAvatar from "./components/assistant-avatar";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function Home() {
  const router = useRouter();

  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! I am JARVIS. How can I help you today?",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!supabase) {
      setError("Supabase is not configured yet.");
      setCheckingAuth(false);
      return;
    }

    let active = true;

    async function checkSession() {
      const { data } = await supabase!.auth.getSession();

      if (!active) return;

      if (!data.session) {
        router.replace("/login");
      } else {
        setCheckingAuth(false);
      }
    }

    checkSession();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!session) {
          router.replace("/login");
        }
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [router]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const message = input.trim();

    if (!message || loading || !supabase) return;

    setInput("");
    setError("");

    setMessages((current) => [
      ...current,
      { role: "user", content: message },
    ]);

    setLoading(true);

    try {
      const { data, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !data.session) {
        router.replace("/login");
        return;
      }

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session.access_token}`,
        },
        body: JSON.stringify({ message }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "AI request failed.");
      }

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: result.reply,
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  function startVoiceInput() {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Voice input is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";

    recognition.onresult = (event: any) => {
      setInput(event.results[0][0].transcript);
    };

    recognition.onerror = () => {
      setError("Voice input could not be started.");
    };

    recognition.start();
  }

  function speakLastReply() {
    const lastReply = [...messages]
      .reverse()
      .find((item) => item.role === "assistant");

    if (!lastReply || !("speechSynthesis" in window)) {
      setError("Voice output is not supported.");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(lastReply.content);
    utterance.lang = "en-US";

    window.speechSynthesis.speak(utterance);
  }

  if (checkingAuth) {
    return <main className="main">Checking your account...</main>;
  }

  return (
    <main className="main">
      <AssistantAvatar />

      <section className="hero">
        <h1>Your AI Assistant</h1>
        <p>Talk with your personal JARVIS assistant.</p>
      </section>

      <section className="chat-card">
        <div className="messages" aria-live="polite">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`message ${message.role}`}
            >
              <div>
                {message.role === "user" ? (
                  <User size={15} />
                ) : (
                  <Bot size={15} />
                )}
              </div>
              {message.content}
            </div>
          ))}

          {loading && (
            <div className="message assistant">
              JARVIS is thinking...
            </div>
          )}
        </div>

        {error && <div className="error">{error}</div>}

        <form className="chat-form" onSubmit={sendMessage}>
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Message JARVIS..."
            aria-label="Message JARVIS"
            disabled={loading}
          />

          <button
            type="button"
            className="primary-button"
            onClick={startVoiceInput}
            aria-label="Voice input"
          >
            <Mic size={18} />
          </button>

          <button
            type="submit"
            className="primary-button"
            disabled={loading || !input.trim()}
            aria-label="Send message"
          >
            <Send size={18} />
          </button>
        </form>
      </section>

      <div style={{ textAlign: "center", marginTop: 18 }}>
        <button
          type="button"
          className="primary-button"
          onClick={speakLastReply}
        >
          <Volume2 size={17} /> Read last reply
        </button>
      </div>
    </main>
  );
}

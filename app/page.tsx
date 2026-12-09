"use client";

import { useState, FormEvent } from "react";
import { Send, Bot, User, Mic, Volume2 } from "lucide-react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I am JARVIS, your personal AI assistant. How can I help you today?",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const message = input.trim();
    if (!message || loading) return;

    setInput("");
    setError("");

    const updatedMessages: Message[] = [
      ...messages,
      { role: "user", content: message },
    ];

    setMessages(updatedMessages);
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to get a response.");
      }

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: data.reply || "I could not generate a response.",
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
      (window as Window & {
        SpeechRecognition?: new () => {
          lang: string;
          onresult: (event: {
            results: { [index: number]: { [index: number]: { transcript: string } } };
          }) => void;
          onerror: () => void;
          start: () => void;
        };
        webkitSpeechRecognition?: new () => {
          lang: string;
          onresult: (event: {
            results: { [index: number]: { [index: number]: { transcript: string } } };
          }) => void;
          onerror: () => void;
          start: () => void;
        };
      }).SpeechRecognition ||
      (window as Window & {
        webkitSpeechRecognition?: new () => {
          lang: string;
          onresult: (event: {
            results: { [index: number]: { [index: number]: { transcript: string } } };
          }) => void;
          onerror: () => void;
          start: () => void;
        };
      }).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Voice input is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.onresult = (event) => {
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
      setError("Voice output is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(lastReply.content);
    utterance.lang = "en-US";
    window.speechSynthesis.speak(utterance);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          JARVIS<span> AI</span>
        </div>
        <div className="status">● Assistant interface</div>
      </header>

      <main className="main">
        <section className="hero">
          <h1>Your AI Assistant</h1>
          <p>
            Ask questions, explore ideas and talk with your personal AI
            assistant.
          </p>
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

      <footer className="footer">
        JARVIS AI Assistant · Personal workspace
      </footer>
    </div>
  );
  }

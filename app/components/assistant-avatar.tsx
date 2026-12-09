
"use client";

import { useState } from "react";
import { Mic, MicOff, Volume2, Sparkles } from "lucide-react";

export default function AssistantAvatar() {
  const [listening, setListening] = useState(false);

  return (
    <section className="assistant-screen">
      <div className="assistant-top">
        <div>
          <span className="assistant-label">PERSONAL AI ASSISTANT</span>
          <h2>Meet JARVIS</h2>
        </div>
        <span className="assistant-online">
          <span /> ONLINE
        </span>
      </div>

      <div className="avatar-area">
        <div className="avatar-ring ring-one" />
        <div className="avatar-ring ring-two" />

        <div className="avatar-glow">
          <div className="avatar-face">👩🏻‍💻</div>
        </div>

        <div className="avatar-sparkle">
          <Sparkles size={20} />
        </div>
      </div>

      <div className="assistant-info">
        <h1>Hello, I'm JARVIS</h1>
        <p>
          Your personal AI assistant.
          <br />
          I'm ready to help you.
        </p>
      </div>

      <div className="assistant-status">
        <span className={listening ? "pulse-dot listening" : "pulse-dot"} />
        {listening ? "Listening..." : "Ready when you are"}
      </div>

      <div className="assistant-controls">
        <button
          className={`voice-button ${listening ? "voice-active" : ""}`}
          onClick={() => setListening(!listening)}
          aria-label={listening ? "Stop listening" : "Start listening"}
        >
          {listening ? <MicOff size={25} /> : <Mic size={25} />}
        </button>

        <button
          className="sound-button"
          onClick={() => setListening(false)}
          aria-label="Stop voice mode"
        >
          <Volume2 size={21} />
        </button>
      </div>

      <p className="assistant-hint">
        Tap the microphone to activate voice mode
      </p>
    </section>
  );
}

"use client";

import { useState } from "react";
import { Mic, Volume2, Square, Languages } from "lucide-react";

export default function VoicePage() {
  const [language, setLanguage] = useState("bn-BD");
  const [listening, setListening] = useState(false);
  const [text, setText] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState("");

  function startListening() {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("এই ব্রাউজারে Voice Input সমর্থিত নয়। Chrome ব্যবহার করো।");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setListening(true);
      setError("");
    };

    recognition.onresult = (event: any) => {
      setText(event.results[0][0].transcript);
    };

    recognition.onerror = () => {
      setError("Voice Input চালু হয়নি। Microphone permission পরীক্ষা করো।");
      setListening(false);
    };

    recognition.onend = () => setListening(false);

    recognition.start();
  }

  function speakText() {
    if (!text.trim()) {
      setError("আগে কিছু বলো অথবা লিখো।");
      return;
    }

    if (!("speechSynthesis" in window)) {
      setError("এই ব্রাউজারে Voice Output সমর্থিত নয়।");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.rate = 0.92;
    utterance.pitch = 1.15;

    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(
      (v) =>
        v.lang.toLowerCase().startsWith(language.slice(0, 2)) &&
        /female|woman/i.test(v.name)
    );

    if (voice) utterance.voice = voice;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => {
      setSpeaking(false);
      setError("Voice চালানো যায়নি।");
    };

    window.speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }

  return (
    <main className="main">
      <section className="hero">
        <h1>JARVIS Voice 💜</h1>
        <p>Your friendly AI voice companion</p>
      </section>

      <section className="chat-card">
        <h2>
          <Languages size={20} /> Select Language
        </h2>

        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          style={{ width: "100%", padding: 14, margin: "15px 0" }}
        >
          <option value="bn-BD">বাংলা</option>
          <option value="en-US">English</option>
          <option value="hi-IN">हिन्दी</option>
        </select>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="এখানে লিখো অথবা Microphone চাপ দিয়ে কথা বলো..."
          rows={5}
          style={{ width: "100%", padding: 14, borderRadius: 12 }}
        />

        {error && <p className="error">{error}</p>}

        <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
          <button
            type="button"
            className="primary-button"
            onClick={startListening}
          >
            <Mic size={18} />
            {listening ? "Listening..." : "Speak"}
          </button>

          <button
            type="button"
            className="primary-button"
            onClick={speakText}
          >
            <Volume2 size={18} />
            Speak Reply
          </button>

          <button
            type="button"
            className="primary-button"
            onClick={stopSpeaking}
            disabled={!speaking}
          >
            <Square size={17} /> Stop
          </button>
        </div>

        <p style={{ marginTop: 20, opacity: 0.7 }}>
          JARVIS is ready to listen to you.
        </p>
      </section>
    </main>
  );
}

"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Mic, MicOff, Volume2, Square } from "lucide-react";
import { supabase } from "../../lib/supabase";

export default function VoicePage() {
  const router = useRouter();
  const recognition = useRef<any>(null);
  const [listening, setListening] = useState(false);
  const [language, setLanguage] = useState("bn-BD");
  const [status, setStatus] = useState("JARVIS is ready.");
  const [lastReply, setLastReply] = useState("");

  function speak(message: string) {
    if (!("speechSynthesis" in window)) {
      setStatus(message);
      return;
    }

    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(message);
    speech.lang = language;

    const voices = window.speechSynthesis.getVoices();
    const femaleVoice = voices.find((voice) =>
      /female|zira|samantha|susan|karen|google.*female/i.test(voice.name)
    );

    if (femaleVoice) speech.voice = femaleVoice;

    speech.rate = 0.95;
    window.speechSynthesis.speak(speech);
    setStatus(message);
  }

  async function handleCommand(raw: string) {
    const command = raw.toLowerCase().trim();
    setStatus("You said: " + raw);

    if (/stop speaking|বন্ধ কর|চুপ কর/.test(command)) {
      window.speechSynthesis.cancel();
      setStatus("Voice stopped.");
      return;
    }

    if (/home|হোম|হোম পেজ/.test(command)) {
      router.push("/");
      speak("Opening home.");
      return;
    }

    if (/open chat|চ্যাট খোলো|চ্যাট ওপেন/.test(command)) {
      router.push("/chat");
      speak("Opening chat.");
      return;
    }

    if (/open scan|scan খোলো|স্ক্যান খোলো/.test(command)) {
      router.push("/scan");
      speak("Opening scan.");
      return;
    }

    if (/open journal|জার্নাল খোলো/.test(command)) {
      router.push("/journal");
      speak("Opening journal.");
      return;
    }

    if (/open memories|মেমোরি খোলো/.test(command)) {
      router.push("/memories");
      speak("Opening memories.");
      return;
    }

    if (/open mood|মুড খোলো/.test(command)) {
      router.push("/mood");
      speak("Opening mood tracker.");
      return;
    }

    if (/open profile|প্রোফাইল খোলো/.test(command)) {
      router.push("/profile");
      speak("Opening profile.");
      return;
    }

    if (/open settings|সেটিংস খোলো/.test(command)) {
      router.push("/settings");
      speak("Opening settings.");
      return;
    }

    if (/read again|আবার বল/.test(command)) {
      if (lastReply) speak(lastReply);
      else speak("There is no previous reply.");
      return;
    }

    try {
      if (!supabase) throw new Error("Supabase is not configured.");

      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error("Please log in first.");

      setStatus("JARVIS is thinking...");

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: raw }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Chat failed.");

      const reply = result.reply || "I could not answer that.";
      setLastReply(reply);
      speak(reply);
    } catch (error) {
      speak(error instanceof Error ? error.message : "Something went wrong.");
    }
  }

  function startListening() {
    const browser = window as any;
    const SpeechRecognition =
      browser.SpeechRecognition || browser.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setStatus("Speech recognition is not supported. Please use Chrome.");
      return;
    }

    if (recognition.current) recognition.current.stop();

    const instance = new SpeechRecognition();
    instance.lang = language;
    instance.continuous = true;
    instance.interimResults = false;

    instance.onresult = (event: any) => {
      const transcript =
        event.results[event.results.length - 1][0].transcript;
      handleCommand(transcript);
    };

    instance.onerror = (event: any) => {
      setStatus("Voice error: " + event.error);
      setListening(false);
    };

    instance.onend = () => setListening(false);

    recognition.current = instance;

    try {
      instance.start();
      setListening(true);
      setStatus("Listening... Speak now.");
    } catch {
      setStatus("Could not start microphone. Try again.");
    }
  }

  function stopListening() {
    recognition.current?.stop();
    recognition.current = null;
    window.speechSynthesis.cancel();
    setListening(false);
    setStatus("Voice command stopped.");
  }

  return (
    <main className="main">
      <section className="hero">
        <Mic size={38} />
        <h1>JARVIS Voice Assistant</h1>
        <p>Speak in Bengali or English to control JARVIS.</p>
      </section>

      <section className="settings-card">
        <h2>Voice Language</h2>
        <select
          value={language}
          onChange={(event) => setLanguage(event.target.value)}
          disabled={listening}
        >
          <option value="bn-BD">বাংলা</option>
          <option value="en-US">English</option>
        </select>

        <div style={{ marginTop: 24, display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button onClick={startListening} disabled={listening}>
            <Mic size={18} /> Start Listening
          </button>

          <button onClick={stopListening} disabled={!listening}>
            <MicOff size={18} /> Stop
          </button>

          <button onClick={() => lastReply && speak(lastReply)} disabled={!lastReply}>
            <Volume2 size={18} /> Repeat Answer
          </button>
        </div>

        <p style={{ marginTop: 20 }}>
          {listening ? "🎙️ Listening..." : "🔵 " + status}
        </p>

        <p>Try saying: “Open Chat”, “Open Journal”, “হোম খোলো”, or ask JARVIS a question.</p>
      </section>
    </main>
  );
}

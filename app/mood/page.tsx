"use client";

import { useEffect, useState } from "react";
import { HeartPulse } from "lucide-react";

const moods = [
  { name: "Happy", emoji: "😊" },
  { name: "Calm", emoji: "😌" },
  { name: "Excited", emoji: "🤩" },
  { name: "Okay", emoji: "🙂" },
  { name: "Tired", emoji: "😴" },
  { name: "Sad", emoji: "😔" },
  { name: "Stressed", emoji: "😣" },
];

export default function MoodPage() {
  const [mood, setMood] = useState("Okay");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setMood(localStorage.getItem("jarvis_mood") || "Okay");
  }, []);

  function chooseMood(value: string) {
    setMood(value);
    localStorage.setItem("jarvis_mood", value);
    setSaved(true);
  }

  return (
    <main className="main">
      <section className="hero">
        <HeartPulse size={34} />
        <h1>Mood Tracker</h1>
        <p>How are you feeling today?</p>
      </section>
      <section className="settings-card">
        <h2>Choose your mood</h2>
        <div className="settings-actions" style={{ flexWrap: "wrap" }}>
          {moods.map((item) => (
            <button
              key={item.name}
              className={`settings-choice ${mood === item.name ? "selected" : ""}`}
              onClick={() => chooseMood(item.name)}
            >
              {item.emoji} {item.name}
            </button>
          ))}
        </div>
        <p>Current mood: {mood}</p>
        {saved && <p>Your mood has been saved on this device.</p>}
      </section>
    </main>
  );
}

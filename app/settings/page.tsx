"use client";

import { useEffect, useState } from "react";
import { Moon, Sun, RotateCcw } from "lucide-react";

export default function SettingsPage() {
  const [theme, setTheme] = useState("dark");
  const [reduceMotion, setReduceMotion] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("jarvis_theme") || "dark";
    const savedMotion = localStorage.getItem("jarvis_reduce_motion") === "true";

    setTheme(savedTheme);
    setReduceMotion(savedMotion);
    document.documentElement.dataset.theme = savedTheme;
    document.documentElement.dataset.reduceMotion = String(savedMotion);
    setReady(true);
  }, []);

  function changeTheme(value: string) {
    setTheme(value);
    localStorage.setItem("jarvis_theme", value);
    document.documentElement.dataset.theme = value;
  }

  function changeMotion(value: boolean) {
    setReduceMotion(value);
    localStorage.setItem("jarvis_reduce_motion", String(value));
    document.documentElement.dataset.reduceMotion = String(value);
  }

  function resetSettings() {
    changeTheme("dark");
    changeMotion(false);
  }

  if (!ready) return <main className="main">Loading settings...</main>;

  return (
    <main className="main">
      <div className="hero">
        <h1>JARVIS Settings</h1>
        <p>Customize your personal assistant.</p>
      </div>

      <section className="settings-card">
        <div className="settings-row">
          <div>
            <h2>Appearance</h2>
            <p>Choose your app theme.</p>
          </div>
          <div className="settings-actions">
            <button
              className={`settings-choice ${theme === "dark" ? "selected" : ""}`}
              onClick={() => changeTheme("dark")}
            >
              <Moon size={16} /> Dark
            </button>
            <button
              className={`settings-choice ${theme === "light" ? "selected" : ""}`}
              onClick={() => changeTheme("light")}
            >
              <Sun size={16} /> Light
            </button>
          </div>
        </div>

        <div className="settings-row">
          <div>
            <h2>Reduce animations</h2>
            <p>Limit moving effects.</p>
          </div>
          <button
            className={`settings-toggle ${reduceMotion ? "enabled" : ""}`}
            onClick={() => changeMotion(!reduceMotion)}
            aria-pressed={reduceMotion}
          >
            {reduceMotion ? "On" : "Off"}
          </button>
        </div>

        <div className="settings-bottom">
          <button className="settings-reset" onClick={resetSettings}>
            <RotateCcw size={16} /> Reset Settings
          </button>
          <span>Saved on this device</span>
        </div>
      </section>
    </main>
  );
}

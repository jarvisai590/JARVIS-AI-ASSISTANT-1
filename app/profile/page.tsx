"use client";

import { useEffect, useState, FormEvent } from "react";
import { UserRound, Save } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Profile = {
  email: string;
  displayName: string;
  createdAt: string;
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function getToken() {
    if (!supabase) throw new Error("Supabase is not configured.");
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw new Error("Please login first.");
    return data.session.access_token;
  }

  useEffect(() => {
    async function load() {
      try {
        const token = await getToken();
        const response = await fetch("/api/profile", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Could not load profile.");
        setProfile(result.profile);
        setName(result.profile.displayName || "");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load profile.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || saving) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const token = await getToken();
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ displayName: name.trim() }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save profile.");
      setProfile((current) =>
        current ? { ...current, displayName: name.trim() } : current
      );
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <main className="main">Loading profile...</main>;

  return (
    <main className="main">
      <section className="hero">
        <UserRound size={34} />
        <h1>My Profile</h1>
        <p>Manage your JARVIS account information.</p>
      </section>

      <section className="settings-card">
        <form onSubmit={saveProfile}>
          <div className="settings-row">
            <div>
              <h2>Email</h2>
              <p>{profile?.email || "Not available"}</p>
            </div>
          </div>
          <div className="settings-row">
            <div style={{ width: "100%" }}>
              <h2>Display name</h2>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your name"
                maxLength={80}
                required
                aria-label="Display name"
              />
            </div>
          </div>
          {error && <p className="error">{error}</p>}
          {message && <p>{message}</p>}
          <button type="submit" disabled={saving || !name.trim()}>
            <Save size={17} /> {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </section>
    </main>
  );
}

"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!supabase) {
      setMessage("Supabase is not configured yet.");
      return;
    }

    if (password.length < 6) {
      setMessage("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) throw error;

        if (data.session) {
          router.push("/");
          router.refresh();
        } else {
          setMessage("Account created. Check your email to confirm it.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        router.push("/");
        router.refresh();
      }
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Authentication failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="main">
      <section className="hero">
        <h1>JARVIS AI</h1>
        <p>
          {mode === "login"
            ? "Sign in to your account"
            : "Create your JARVIS account"}
        </p>
      </section>

      <section className="chat-card" style={{ padding: 24 }}>
        <form onSubmit={handleSubmit}>
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
            style={{
              display: "block",
              width: "100%",
              padding: 14,
              margin: "10px 0 20px",
              background: "#080e1d",
              color: "white",
              border: "1px solid #263149",
              borderRadius: 10,
            }}
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 6 characters"
            minLength={6}
            required
            style={{
              display: "block",
              width: "100%",
              padding: 14,
              margin: "10px 0 20px",
              background: "#080e1d",
              color: "white",
              border: "1px solid #263149",
              borderRadius: 10,
            }}
          />

          <button
            type="submit"
            className="primary-button"
            disabled={loading}
            style={{ width: "100%" }}
          >
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Login"
                : "Create Account"}
          </button>
        </form>

        {message && (
          <p className="error" role="status" style={{ padding: "16px 0 0" }}>
            {message}
          </p>
        )}

        <p style={{ textAlign: "center", marginTop: 24 }}>
          {mode === "login"
            ? "Don't have an account?"
            : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() =>
              setMode(mode === "login" ? "signup" : "login")
            }
            style={{
              border: 0,
              background: "transparent",
              color: "#a78bfa",
              fontWeight: 700,
            }}
          >
            {mode === "login" ? "Sign up" : "Login"}
          </button>
        </p>
      </section>
    </main>
  );
}

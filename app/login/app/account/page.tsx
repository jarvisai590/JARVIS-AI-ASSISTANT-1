"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AccountPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadAccount() {
      if (!supabase) {
        setError("Supabase is not configured yet.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace("/login");
        return;
      }

      setEmail(data.user.email || "");
      setLoading(false);
    }

    loadAccount();
  }, [router]);

  async function handleLogout() {
    if (!supabase) return;

    const { error } = await supabase.auth.signOut();

    if (error) {
      setError("Logout failed. Please try again.");
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  if (loading) {
    return <main className="main">Loading account...</main>;
  }

  return (
    <main className="main">
      <section className="hero">
        <h1>My Account</h1>
        <p>Manage your JARVIS account.</p>
      </section>

      <section className="chat-card" style={{ padding: 24 }}>
        <h2>Account information</h2>

        <p style={{ color: "#9ba8c2" }}>Email address</p>
        <p>{email}</p>

        {error && <p className="error">{error}</p>}

        <button
          type="button"
          className="primary-button"
          onClick={handleLogout}
          style={{ marginTop: 20 }}
        >
          Logout
        </button>
      </section>
    </main>
  );
            }

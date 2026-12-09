"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  ShieldCheck,
  ShieldAlert,
  RefreshCw,
  Server,
  Database,
  Bot,
} from "lucide-react";

type AdminData = {
  status: string;
  admin: {
    email: string;
  };
  services: {
    aiConfigured: boolean;
    databaseConfigured: boolean;
  };
};

export default function AdminPage() {
  const [data, setData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAdmin() {
    setLoading(true);
    setError("");

    try {
      if (!supabase) {
        throw new Error("Database configuration is missing.");
      }

      const { data: sessionData } =
        await supabase.auth.getSession();

      const token = sessionData.session?.access_token;

      if (!token) {
        throw new Error("Please log in first.");
      }

      const response = await fetch("/api/admin", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Access denied.");
      }

      setData(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdmin();
  }, []);

  return (
    <main
      style={{
        maxWidth: "900px",
        margin: "0 auto",
        padding: "32px 20px",
        color: "var(--foreground)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "16px",
          flexWrap: "wrap",
        }}
      >
        <div>
          <h1 style={{ fontSize: "28px", fontWeight: 800 }}>
            JARVIS Admin
          </h1>
          <p style={{ opacity: 0.7 }}>
            System administration dashboard
          </p>
        </div>

        <button
          onClick={loadAdmin}
          disabled={loading}
          style={{
            padding: "10px 16px",
            borderRadius: "10px",
            border: "1px solid var(--border)",
            background: "var(--card)",
            color: "inherit",
            cursor: "pointer",
          }}
        >
          <RefreshCw
            size={16}
            style={{ display: "inline", marginRight: 8 }}
          />
          Refresh
        </button>
      </div>

      {loading && (
        <p style={{ marginTop: 30 }}>Checking admin access...</p>
      )}

      {error && (
        <div
          style={{
            marginTop: 24,
            padding: 18,
            borderRadius: 12,
            border: "1px solid #dc6666",
          }}
        >
          <ShieldAlert size={22} />
          <p style={{ marginTop: 8 }}>{error}</p>
        </div>
      )}

      {data && (
        <>
          <div
            style={{
              marginTop: 28,
              padding: 20,
              borderRadius: 14,
              border: "1px solid var(--border)",
              background: "var(--card)",
            }}
          >
            <ShieldCheck size={28} />
            <h2 style={{ marginTop: 10 }}>
              Admin access authorized
            </h2>
            <p style={{ opacity: 0.7 }}>
              Signed in as: {data.admin.email}
            </p>
          </div>

          <h2 style={{ marginTop: 32, marginBottom: 16 }}>
            Service status
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            <StatusCard
              icon={<Bot size={24} />}
              title="AI Service"
              active={data.services.aiConfigured}
            />

            <StatusCard
              icon={<Database size={24} />}
              title="Database"
              active={data.services.databaseConfigured}
            />

            <StatusCard
              icon={<Server size={24} />}
              title="Admin API"
              active={data.status === "authorized"}
            />
          </div>
        </>
      )}
    </main>
  );
}

function StatusCard({
  icon,
  title,
  active,
}: {
  icon: React.ReactNode;
  title: string;
  active: boolean;
}) {
  return (
    <div
      style={{
        padding: 20,
        borderRadius: 14,
        border: "1px solid var(--border)",
        background: "var(--card)",
      }}
    >
      {icon}
      <h3 style={{ marginTop: 12 }}>{title}</h3>
      <p
        style={{
          marginTop: 8,
          color: active ? "#16a34a" : "#dc6666",
        }}
      >
        {active ? "Configured" : "Not configured"}
      </p>
    </div>
  );
  }

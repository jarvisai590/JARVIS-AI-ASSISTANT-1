"use client";

import Link from "next/link";

const features = [
  {
    title: "AI Chat",
    description: "Talk with your JARVIS AI assistant.",
    href: "/",
    icon: "🤖",
  },
  {
    title: "Personal Memory",
    description: "Save and manage your important memories.",
    href: "/memory",
    icon: "🧠",
  },
  {
    title: "My Account",
    description: "View your account and sign out.",
    href: "/account",
    icon: "👤",
  },
];

export default function DashboardPage() {
  return (
    <main className="main">
      <section className="hero">
        <h1>JARVIS Dashboard</h1>
        <p>Welcome to your personal AI workspace.</p>
      </section>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 16,
        }}
      >
        {features.map((feature) => (
          <Link
            key={feature.href}
            href={feature.href}
            className="chat-card"
            style={{
              display: "block",
              padding: 22,
              transition: "border-color 0.2s",
            }}
          >
            <div style={{ fontSize: 32 }}>{feature.icon}</div>
            <h2>{feature.title}</h2>
            <p style={{ color: "#9ba8c2", lineHeight: 1.6 }}>
              {feature.description}
            </p>
            <span style={{ color: "#a78bfa", fontWeight: 700 }}>
              Open →
            </span>
          </Link>
        ))}
      </section>
    </main>
  );
    }

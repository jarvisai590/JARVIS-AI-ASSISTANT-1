
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  MessageCircle,
  ScanLine,
  Mic,
  Brain,
  BookOpen,
  HeartPulse,
  UserRound,
  Settings,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

const items = [
  { name: "Home", href: "/", icon: Home },
  { name: "Chat", href: "/chat", icon: MessageCircle },
  { name: "Scan", href: "/scan", icon: ScanLine },
  { name: "Voice", href: "/voice", icon: Mic },
  { name: "Memories", href: "/memories", icon: Brain },
  { name: "Journal", href: "/journal", icon: BookOpen },
  { name: "Mood", href: "/mood", icon: HeartPulse },
  { name: "Profile", href: "/profile", icon: UserRound },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Navigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        className="menu-toggle"
        onClick={() => setOpen(!open)}
        aria-label="Toggle menu"
        aria-expanded={open}
      >
        {open ? <X size={23} /> : <Menu size={23} />}
      </button>

      <nav className={`navigation ${open ? "navigation-open" : ""}`}>
        <div className="navigation-heading">
          <span>JARVIS CONTROL</span>
          <span className="online-indicator">● ONLINE</span>
        </div>

        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`nav-link ${active ? "active" : ""}`}
            >
              <Icon size={19} />
              <span>{item.name}</span>
              {active && <span className="active-dot" />}
            </Link>
          );
        })}

        <div className="navigation-footer">
          <span className="status-dot" />
          JARVIS AI SYSTEM
        </div>
      </nav>
    </>
  );
}

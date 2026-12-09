
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  MessageCircle,
  Search,
  Brain,
  LayoutDashboard,
  User,
  LogIn,
} from "lucide-react";

const navItems = [
  { name: "Home", href: "/", icon: Home },
  { name: "Chat", href: "/", icon: MessageCircle },
  { name: "Search", href: "/search", icon: Search },
  { name: "Memory", href: "/memory", icon: Brain },
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Account", href: "/account", icon: User },
  { name: "Login", href: "/login", icon: LogIn },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="w-full border-b border-white/10 bg-slate-950 text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <Link href="/" className="text-xl font-bold text-violet-400">
          JARVIS AI
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${
                  active
                    ? "bg-violet-600 text-white"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={16} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { label: "Home", href: "/" },
  { label: "Dashboard", href: "/dashboard" },
  { label: "Memory", href: "/memory" },
  { label: "Account", href: "/account" },
  { label: "Login", href: "/login" },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main navigation"
      style={{
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: 10,
        padding: "14px 12px",
        borderBottom: "1px solid #263149",
        background: "#0d1323",
      }}
    >
      {links.map((link) => {
        const active = pathname === link.href;

        return (
          <Link
            key={link.href}
            href={link.href}
            style={{
              padding: "9px 14px",
              borderRadius: 9,
              background: active ? "#38266a" : "transparent",
              color: active ? "#ffffff" : "#b8c3d9",
              fontSize: 14,
              fontWeight: active ? 700 : 500,
            }}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
  }

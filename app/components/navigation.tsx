
import Link from "next/link";

const navigationItems = [
  { name: "Home", href: "/" },
  { name: "Chat", href: "/chat" },
  { name: "Assistant", href: "/assistant" },
  { name: "Tasks", href: "/tasks" },
  { name: "Settings", href: "/settings" },
];

export default function Navigation() {
  return (
    <nav className="navigation">
      {navigationItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="nav-link"
        >
          {item.name}
        </Link>
      ))}
    </nav>
  );
}

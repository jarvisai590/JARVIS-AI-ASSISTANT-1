
import type { Metadata, Viewport } from "next";
import "./globals.css";
import Navigation from "./components/navigation";

export const metadata: Metadata = {
  title: "JARVIS AI Assistant",
  description: "Your personal AI assistant",
  applicationName: "JARVIS",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#080b16",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="app-shell">
          <header className="topbar">
            <div className="brand">
              JARVIS<span> AI</span>
            </div>
            <div className="status">
              ● Personal AI Assistant
            </div>
          </header>

          <Navigation />

          {children}

          <footer className="footer">
            JARVIS AI Assistant · Personal Workspace
          </footer>
        </div>
      </body>
    </html>
  );
}

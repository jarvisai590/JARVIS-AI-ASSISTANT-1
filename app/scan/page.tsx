"use client";

import { useState } from "react";
import { ScanLine, ImagePlus } from "lucide-react";

export default function ScanPage() {
  const [image, setImage] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function selectImage(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    if (!selected) return;
    if (!selected.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB.");
      return;
    }
    setFile(selected);
    setImage(URL.createObjectURL(selected));
    setResult("");
    setError("");
  }

  async function scanImage() {
    if (!file || loading) return;
    setLoading(true);
    setError("");
    setResult("");

    try {
      const { supabase } = await import("../../lib/supabase");
      const { data } = await supabase!.auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error("Please log in again.");

      const form = new FormData();
      form.append("image", file);

      const response = await fetch("/api/scan", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });

      const dataResult = await response.json();
      if (!response.ok) throw new Error(dataResult.error || "Image scan failed.");
      setResult(dataResult.result || "No result returned.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="main">
      <section className="hero">
        <ScanLine size={34} />
        <h1>AI Image Scan</h1>
        <p>Choose an image and ask JARVIS to analyze it.</p>
      </section>

      <section className="settings-card">
        <label className="settings-row">
          <ImagePlus size={22} />
          <span>Choose image</span>
          <input type="file" accept="image/*" onChange={selectImage} />
        </label>

        {image && (
          <div style={{ marginTop: 16 }}>
            <img src={image} alt="Selected image preview"
              style={{ maxWidth: "100%", maxHeight: 320, borderRadius: 12 }} />
          </div>
        )}

        <button onClick={scanImage} disabled={!file || loading}>
          {loading ? "Scanning..." : "Scan with JARVIS"}
        </button>

        {error && <p className="error">{error}</p>}
        {result && (
          <article className="message assistant" style={{ marginTop: 16 }}>
            <h2>Scan Result</h2>
            <p>{result}</p>
          </article>
        )}
      </section>
    </main>
  );
}

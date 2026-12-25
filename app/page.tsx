"use client";
import { useState } from "react";

const styles = [
  { id: "ghibli", name: "🌸 Ghibli Anime", prompt: "Studio Ghibli anime style, soft pastel colors, hand drawn, dreamy, cute" },
  { id: "pixar", name: "🧸 3D Pixar", prompt: "Pixar 3D animation style, cute 3D character, ultra detailed render" },
  { id: "anime", name: "⚡ Anime", prompt: "Japanese anime style, vibrant colors, cel shaded" },
  { id: "cyberpunk", name: "🌃 Cyberpunk", prompt: "Cyberpunk neon style, futuristic, glowing lights" },
  { id: "clay", name: "🏺 Claymation", prompt: "Claymation stop motion style, plasticine clay texture" },
  { id: "gta", name: "🎮 GTA Style", prompt: "GTA game cartoon art style, bold colors, illustration" },
];

export default function Home() {
  const [video, setVideo] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [style, setStyle] = useState(styles[0]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  function handleVideo(e: any) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      alert("Abhi test ke liye 15MB se chota, 5 second ka video rakho");
      return;
    }
    setVideo(file);
    setPreview(URL.createObjectURL(file));
    setResult("");
    setError("");
  }

  async function convert() {
    if (!video) return alert("Pehle video upload karo");
    setLoading(true);
    setError("");
    setResult("");

    try {
      const formData = new FormData();
      formData.append("video", video);
      formData.append("prompt", style.prompt);

      const res = await fetch("/api/convert", { method: "POST", body: formData });
      const data = await res.json();

      if (data.error) setError(data.error);
      else setResult(data.outputUrl);
    } catch (err: any) {
      setError("Network error. Dobara try karo.");
    }
    setLoading(false);
  }

  const btn = (active: boolean): React.CSSProperties => ({
    padding: "16px 8px",
    borderRadius: 16,
    fontWeight: "bold",
    color: "#fff",
    border: active ? "2px solid #a855f7" : "1px solid #333",
    background: active ? "#7c3aed" : "#18181b",
    cursor: "pointer",
    fontSize: 15,
  });

  return (
    <main style={{ minHeight: "100vh", background: "#000", color: "#fff", padding: "40px 16px" }}>
      <div style={{ maxWidth: 800, margin: "0 auto", textAlign: "center" }}>
        <p style={{ color: "#c084fc", fontWeight: "bold", letterSpacing: 2 }}>ORBITTRONIZ.COM</p>
        <h1 style={{ fontSize: 42, margin: "12px 0" }}>Video ko Cartoon Banao</h1>
        <p style={{ color: "#a1a1aa", fontSize: 18 }}>Ghibli, 3D Pixar, Anime - 30 second me, bina editing ke</p>

        <div style={{ background: "#09090b", border: "1px solid #27272a", borderRadius: 24, padding: 20, marginTop: 36, textAlign: "left" }}>
          <label style={{ display: "block", border: "2px dashed #3f3f46", borderRadius: 16, padding: 32, textAlign: "center", cursor: "pointer" }}>
            <input type="file" accept="video/*" style={{ display: "none" }} onChange={handleVideo} />
            <div style={{ fontSize: 36 }}>📁</div>
            <p style={{ fontWeight: "bold" }}>{video ? video.name : "Yahan Click Karke Video Upload Karo"}</p>
            <p style={{ color: "#71717a", fontSize: 14 }}>MP4, MOV - Max 15MB, 5 second best hai</p>
          </label>

          {preview && <video src={preview} controls style={{ width: "100%", borderRadius: 16, marginTop: 20, maxHeight: 320 }} />}

          <p style={{ fontWeight: "bold", marginTop: 28 }}>1. Style Chuno:</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {styles.map((s) => (
              <button key={s.id} onClick={() => setStyle(s)} style={btn(style.id === s.id)}>
                {s.name}
              </button>
            ))}
          </div>

          <button
            onClick={convert}
            disabled={loading}
            style={{ width: "100%", background: "#7c3aed", color: "#fff", padding: 18, borderRadius: 16, fontWeight: "bold", fontSize: 18, border: "none", marginTop: 24, opacity: loading ? 0.6 : 1 }}
          >
            {loading ? "⏳ AI Convert Kar Raha Hai... 30-60 sec ruko, page band mat karo" : `✨ Convert to ${style.name} - FREE`}
          </button>

          {error && <p style={{ color: "#fca5a5", background: "#450a0a", padding: 16, borderRadius: 12, marginTop: 20, fontSize: 14 }}>{error}</p>}

          {result && (
            <div style={{ marginTop: 28 }}>
              <p style={{ color: "#4ade80", fontWeight: "bold" }}>✅ Tumhara Cartoon Video Ready Hai!</p>
              <video src={result} controls autoPlay loop style={{ width: "100%", borderRadius: 16 }} />
              <a href={result} download style={{ display: "block", textAlign: "center", background: "#16a34a", color: "#fff", padding: 16, borderRadius: 16, fontWeight: "bold", marginTop: 16, textDecoration: "none" }}>
                ⬇️ Download Video
              </a>
              <a href={`https://wa.me/?text=${encodeURIComponent("Maine apna video cartoon banaya orbittroniz.com par! " + result)}`} target="_blank" style={{ display: "block", textAlign: "center", background: "#25D366", color: "#fff", padding: 16, borderRadius: 16, fontWeight: "bold", marginTop: 12, textDecoration: "none" }}>
                💬 WhatsApp Par Share Karo
              </a>
            </div>
          )}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginTop: 24, color: "#a1a1aa", fontSize: 14 }}>
          <div style={{ background: "#09090b", padding: 16, borderRadius: 16 }}>⚡ 30 Sec<br />Fast AI</div>
          <div style={{ background: "#09090b", padding: 16, borderRadius: 16 }}>🇮🇳 UPI<br />₹299 Pro Soon</div>
          <div style={{ background: "#09090b", padding: 16, borderRadius: 16 }}>🚫 No Login<br />Pehla Free</div>
        </div>

        <p style={{ color: "#52525b", fontSize: 14, marginTop: 32 }}>
          Pricing: Free ₹0 | Pro ₹299/month | Creator ₹599/month<br />
          Made in India • Orbittroniz
        </p>
      </div>
    </main>
  );
}

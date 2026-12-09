// Fallback share image (1200×630) for every page that has no cover of its own.
// Text is English on purpose: the built-in OG font has no Thai glyphs.
import { ImageResponse } from "next/og";

export const alt = "AI Prompt Hub — AI work with the prompts that made it";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  const text = "#141414";
  const muted = "#5E5E5A";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#F6F5F2", padding: "72px 80px", color: text }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 26, letterSpacing: 4 }}>
          <div style={{ width: 22, height: 22, background: text }} />
          AI PROMPT HUB
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ fontSize: 76, fontWeight: 600, lineHeight: 1.1, maxWidth: 900 }}>Product-selling prompts, ready to copy</div>
          <div style={{ fontSize: 30, color: muted }}>Image &amp; video prompts — copy and use with your own product</div>
        </div>
        <div style={{ display: "flex", borderTop: `2px solid ${text}`, paddingTop: 20, fontSize: 22, color: muted, letterSpacing: 3 }}>
          PROMPT · TOOL · SETTINGS
        </div>
      </div>
    ),
    size,
  );
}

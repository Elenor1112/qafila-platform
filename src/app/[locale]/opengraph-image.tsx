import { ImageResponse } from "next/og";
import { brand } from "@/config/brand";

export const alt = `${brand.name} — ${brand.tagline.en}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "radial-gradient(circle at 80% 20%, #1c2a52 0%, #0b1224 45%, #070b16 100%)", color: "#f3eee3" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 64, height: 64, borderRadius: 999, border: "3px solid #c9a45c", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 22, height: 22, borderRadius: 999, background: "#c9a45c" }} />
          </div>
          <div style={{ fontSize: 40, letterSpacing: 12, color: "#e6cc8f" }}>{brand.name}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 26, letterSpacing: 8, color: "#c9a45c", textTransform: "uppercase" }}>{brand.tagline.en}</div>
          <div style={{ fontSize: 76, lineHeight: 1.05, marginTop: 24, maxWidth: 980 }}>Source anything. Ship anywhere. Land it, duty paid.</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#9aa3bd", borderTop: "1px solid rgba(201,164,92,0.35)", paddingTop: 28 }}>
          <span>Riyadh · Dubai · Guangzhou · Istanbul</span>
          <span>B2B · B2C · Customs · Freight</span>
        </div>
      </div>
    ),
    size,
  );
}

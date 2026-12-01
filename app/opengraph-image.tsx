import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
          background: "linear-gradient(135deg, #f5f0e8 0%, #e8dcc8 100%)",
          color: "#2a2520", padding: "80px", fontFamily: "system-ui",
        }}
      >
        <div style={{ fontSize: 96, fontWeight: 600, letterSpacing: "-0.02em" }}>
          Portfolio
        </div>
        <div style={{ fontSize: 32, marginTop: 24, opacity: 0.7 }}>
          Full-Stack Developer · Creative Technologist
        </div>
      </div>
    ),
    size
  );
}
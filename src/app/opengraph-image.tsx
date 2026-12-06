import { ImageResponse } from "next/og";

export const alt = "Rohit Alam | Full Stack Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "linear-gradient(135deg, #050816 0%, #0B1023 60%, #1a1608 100%)",
          color: "#ffffff",
        }}
      >
        <div
          style={{
            display: "flex",
            width: 120,
            height: 120,
            borderRadius: 32,
            padding: 4,
            background: "linear-gradient(135deg, #00D4FF, #FFD54F)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
              height: "100%",
              borderRadius: 28,
              background: "#050816",
              fontSize: 52,
              fontWeight: 900,
              color: "#00D4FF",
            }}
          >
            RA
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 88, fontWeight: 800, marginTop: 48 }}>
          Rohit Alam
        </div>
        <div style={{ display: "flex", fontSize: 40, color: "#00D4FF", marginTop: 12 }}>
          Full Stack Developer
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#94A3B8", marginTop: 32 }}>
          Devdesh • Cyber Security • Modern Web Apps
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#FFD54F", marginTop: 40 }}>
          htmlxzr.vercel.app
        </div>
      </div>
    ),
    { ...size }
  );
}

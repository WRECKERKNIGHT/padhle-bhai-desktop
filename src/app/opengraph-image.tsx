import { ImageResponse } from "next/og";

export const alt = "PADHLE MITTAR — exam prep that actually sticks";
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
          justifyContent: "space-between",
          background: "#0B0B0C",
          color: "#F2EDE4",
          padding: 72,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 22,
              background: "#D7FF3E",
              color: "#0B0B0C",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 42,
              fontWeight: 800,
            }}
          >
            PB
          </div>
          <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 4 }}>PADHLE MITTAR</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 82,
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: -3,
            }}
          >
            <span>Exam prep that</span>
            <span style={{ color: "#D7FF3E" }}>actually sticks.</span>
          </div>
          <div style={{ fontSize: 30, color: "rgba(242,237,228,0.55)", maxWidth: 900 }}>
            Daily missions, a mistake bank, chapter notes and a study pet. Free for JEE, NEET, CBSE and CUET.
          </div>
        </div>

        <div style={{ display: "flex", gap: 16 }}>
          {["Today's 3", "Mistake Bank", "Notes", "ADDA", "Planner"].map((item) => (
            <div
              key={item}
              style={{
                border: "1px solid rgba(242,237,228,0.18)",
                borderRadius: 999,
                padding: "12px 22px",
                fontSize: 22,
                color: "rgba(242,237,228,0.65)",
              }}
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}

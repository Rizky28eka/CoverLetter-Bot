import { ImageResponse } from "next/og";

export const alt = "Lamaran — asisten surat lamaran kerja";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "linear-gradient(180deg,#b9c3ff,#fbe6d7)", color: "#04043a" }}>
        <div style={{ display: "flex", fontSize: 38, color: "#4c55e0" }}>lamaran</div>
        <div style={{ display: "flex", fontSize: 76, lineHeight: 1.1, marginTop: 24 }}>Surat lamaran, skor kecocokan, dan pelacak dalam satu tempat</div>
      </div>
    ),
    size,
  );
}

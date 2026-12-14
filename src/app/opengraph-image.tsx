import { ImageResponse } from "next/og";
export const alt = "TAREK EMAD — AI creator, UI/UX designer and video editor. Design that sells.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#050505", color: "#F4F1EA", padding: "52px 60px", fontFamily: "sans-serif", justifyContent: "space-between" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 17, letterSpacing: 2 }}><span>TAREK EMAD</span><span style={{ color: "#FF4D1C" }}>CAIRO / EGYPT</span></div>
      <div style={{ display: "flex", flexDirection: "column", fontSize: 93, fontWeight: 700, letterSpacing: -5, lineHeight: 1 }}><span>DESIGN THAT</span><span style={{ marginLeft: 85 }}>SELLS, NOT</span><span style={{ marginLeft: 160 }}>JUST SHINES.</span></div>
      <div style={{ display: "flex", borderTop: "1px solid #FF4D1C", paddingTop: 24, fontSize: 18, letterSpacing: 1 }}>AI CREATOR · UI/UX DESIGNER · VIDEO EDITOR</div>
    </div>, { ...size });
}

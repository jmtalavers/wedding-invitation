import { ImageResponse } from "next/og";
import { dateLabel, wedding } from "@/src/config/wedding";
export const alt = "A celebration of love";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#faf8f4",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 32,
      }}
    >
      <div
        style={{
          border: "1px solid #c5a46d",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "#35312d",
        }}
      >
        <span style={{ fontSize: 17, letterSpacing: 7, color: "#a8864b" }}>
          A CELEBRATION OF LOVE
        </span>
        <span style={{ fontFamily: "serif", fontSize: 78, marginTop: 45 }}>
          {wedding.bride.firstName} & {wedding.groom.firstName}
        </span>
        <span
          style={{
            fontFamily: "serif",
            fontSize: 30,
            marginTop: 25,
            color: "#8c8175",
          }}
        >
          A lifetime of love. A day to remember.
        </span>
        <span
          style={{
            fontSize: 19,
            letterSpacing: 3,
            marginTop: 60,
            color: "#a8864b",
          }}
        >
          {dateLabel} · {wedding.location}
        </span>
      </div>
    </div>,
    size,
  );
}

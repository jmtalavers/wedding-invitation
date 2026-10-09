import { ImageResponse } from "next/og";
import { wedding } from "@/src/config/wedding";
export const size = { width: 64, height: 64 };
export const contentType = "image/png";
export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#faf8f4",
        color: "#a8864b",
        border: "2px solid #c5a46d",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "serif",
        fontSize: 23,
      }}
    >
      {wedding.initials}
    </div>,
    size,
  );
}

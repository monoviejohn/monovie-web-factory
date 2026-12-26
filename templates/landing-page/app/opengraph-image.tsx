import { ImageResponse } from "next/og";
import { business } from "@/lib/site-data";

// [PLACEHOLDER] Text-only Open Graph card. Replace with the client's brand
// artwork before handover. Keep `alt` in step with the page title.
export const alt = "[Client] | [Offer]";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          background: "#e4e4e7",
          color: "#18181b",
          fontSize: 72,
          fontWeight: 700
        }}
      >
        {business.name}
      </div>
    ),
    { ...size }
  );
}

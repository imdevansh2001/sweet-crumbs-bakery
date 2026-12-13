import { ImageResponse } from "next/og";

export const alt = "Sweet Crumbs Bakery";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The picture people see when someone shares a link.
export default function ShareImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#f3e6d6",
          color: "#4a2c20",
        }}
      >
        <div style={{ fontSize: 96 }}>Sweet Crumbs Bakery</div>
        <div style={{ fontSize: 42, marginTop: 24 }}>
          Fresh from our oven to your table
        </div>
      </div>
    ),
    size,
  );
}

import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { site } from "@/content/site";

export const alt = `${site.name}, ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const mark =
  "linear-gradient(180deg, rgba(14,150,249,0) 0%, rgba(14,150,249,0) 58%, rgba(14,150,249,0.32) 58%, rgba(14,150,249,0.32) 90%, rgba(14,150,249,0) 90%, rgba(14,150,249,0) 100%)";

export default async function Image() {
  const archivo = await readFile(join(process.cwd(), "app/_og/archivo-500.ttf"));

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
          fontFamily: "Archivo",
          color: "#05263d",
          backgroundColor: "#f5fbff",
          backgroundImage: "linear-gradient(180deg, rgba(14,150,249,0.34) 0%, rgba(14,150,249,0) 100%)",
        }}
      >
        <svg width="72" height="72" viewBox="0 0 32 32">
          <path d="M16 2 28 9v14l-12 7-12-7V9z" fill="#ddf0fd" />
          <path d="M16 2 28 9 16 16z" fill="#0e96f9" />
          <path d="M4 9l12 7v14L4 23z" fill="#0069b4" />
          <path d="M28 9 16 16v14l12-7z" fill="#05263d" />
        </svg>
        <div style={{ display: "flex", marginTop: 48, padding: "0 12px", fontSize: 108, letterSpacing: "-0.05em", backgroundImage: mark }}>
          {site.name}
        </div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 40, color: "#345c79" }}>
          {`${site.role} em ${site.base}`}
        </div>
        <div style={{ display: "flex", marginTop: 72, fontSize: 24, letterSpacing: "0.12em", color: "#0069b4" }}>
          {site.areas.join("  ·  ").toUpperCase()}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Archivo", data: archivo, style: "normal", weight: 500 }] },
  );
}

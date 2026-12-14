import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { ImageResponse } from "next/og"

import { bars, wordmark } from "@/components/brand"
import { siteName } from "@/lib/site"
import type { TemplateVisual } from "@/lib/templates"

export const ogSize = { width: 1200, height: 630 }
export const ogContentType = "image/png"

const background = "#000000"
const white = "#ffffff"

const logoSizes = {
  large: { gap: 30, mark: [112, 109], wordmark: [503, 79] },
  small: { gap: 12, mark: [41, 40], wordmark: [184, 29] },
} as const

function OgLogo({ size }: { size: keyof typeof logoSizes }) {
  const { gap, mark, wordmark: name } = logoSizes[size]
  return (
    <div style={{ display: "flex", alignItems: "center", gap }}>
      <svg width={mark[0]} height={mark[1]} viewBox="2 2 20 19.27" role="img" aria-label={siteName}>
        <g fill={white}>
          {bars.map((points) => (
            <polygon key={points} points={points} />
          ))}
        </g>
      </svg>
      <svg
        width={name[0]}
        height={name[1]}
        viewBox="1341 238 4340 683"
        role="img"
        aria-label={siteName}
      >
        <g transform="translate(0,1080) scale(0.1,-0.1)" fill={white}>
          <path d={wordmark} />
        </g>
      </svg>
    </div>
  )
}

export function renderOgImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background,
      }}
    >
      <OgLogo size="large" />
    </div>,
    ogSize,
  )
}

export async function renderPostOgImage({ title }: { title: string }) {
  const heading = await readFile(join(process.cwd(), "assets/fonts/Archivo-500.woff"))

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background,
        color: white,
      }}
    >
      <OgLogo size="small" />
      <div
        style={{
          display: "flex",
          fontFamily: "Archivo",

          fontSize: 76,
          lineHeight: 1.04,
          letterSpacing: -2.5,
          maxWidth: 1000,
        }}
      >
        {title}
      </div>
    </div>,
    { ...ogSize, fonts: [{ name: "Archivo", data: heading, style: "normal", weight: 500 }] },
  )
}

export type TemplateOgVisual = TemplateVisual

async function dataUrl(publicPath: string) {
  const svg = await readFile(join(process.cwd(), "public", publicPath))
  return `data:image/svg+xml;base64,${svg.toString("base64")}`
}

const syntax = {
  foreground: "#f4f4f4",
  keyword: "#8f8cff",
  property: "#fb9fb1",
  string: "#5fd3a8",
  comment: "#8a8a8a",
}

function codeLine(line: string) {
  const text = line.length > 46 ? `${line.slice(0, 45)}…` : line
  if (/^\s*(#|\/\/|<!--|---$)/.test(text)) {
    const heading = /^#{1,6} /.test(text)
    return [{ text, color: heading ? syntax.keyword : syntax.comment }]
  }
  const pair = /^(\s*-?\s*)([\w."@/-]+)(:\s?)(.*)$/.exec(text)
  if (pair) {
    const [, indent = "", key = "", colon = "", value = ""] = pair
    return [
      { text: indent, color: syntax.foreground },
      { text: key, color: syntax.property },
      { text: colon, color: syntax.foreground },
      { text: value, color: /^["'\d]/.test(value) ? syntax.string : syntax.foreground },
    ]
  }
  return [{ text, color: syntax.foreground }]
}

const deep = "#0c0b0b"
const raised = "#1a1919"
const hairline = "#2f2c2c"
const ash = "#a3a3a3"

export async function renderTemplateOgImage({
  title,
  file,
  code,
  visual,
}: {
  title: string
  file: string
  code: string
  visual: TemplateOgVisual
}) {
  const [heading, mono, image] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/Archivo-500.woff")),
    readFile(join(process.cwd(), "assets/fonts/PaperMono-400.ttf")),
    dataUrl(visual.src),
  ])
  const lines = code.split("\n").slice(0, 14)
  const logoHeight = 58
  const logoWidth = visual.kind === "logo" ? Math.min(logoHeight * visual.ratio, 280) : 0

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: deep,
        color: white,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 620,
          top: 72,
          width: 640,
          height: 640,
          display: "flex",
          flexDirection: "column",
          borderRadius: 20,
          border: `2px solid ${hairline}`,
          background: raised,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            padding: "18px 28px",
            borderBottom: `2px solid ${hairline}`,
            fontFamily: "Paper Mono",
            fontSize: 20,
            color: ash,
          }}
        >
          {file}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            padding: "18px 28px",
            fontFamily: "Paper Mono",
            fontSize: 21,
            lineHeight: 1.6,
            opacity: 0.55,
          }}
        >
          {lines.map((line, index) => (
            <div key={index} style={{ display: "flex", whiteSpace: "pre", height: 34 }}>
              <span style={{ width: 44, color: "#5c5959" }}>{index + 1}</span>
              {codeLine(line).map((part, partIndex) => (
                <span key={partIndex} style={{ color: part.color }}>
                  {part.text}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 620,
          top: 72,
          width: 640,
          height: 640,
          display: "flex",
          background: `linear-gradient(to bottom, rgba(12,11,11,0) 45%, ${deep} 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",

          left: 620,
          top: 351,
          width: 580,
          height: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            height: 120,
            padding: "0 44px",
            borderRadius: 18,
            background: white,
            color: "#1b1919",
            boxShadow: "0 24px 48px -12px rgba(0,0,0,0.7)",
          }}
        >
          {visual.kind === "logo" ? (
            <img src={image} alt="" width={logoWidth} height={logoHeight} />
          ) : (
            <>
              <img src={image} alt="" width={56} height={56} />
              <div
                style={{
                  display: "flex",
                  fontFamily: "Archivo",
                  fontSize: 44,
                  letterSpacing: -1.2,
                }}
              >
                {visual.mark}
              </div>
            </>
          )}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 72,
          top: 72,
          bottom: 72,
          width: 480,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <OgLogo size="small" />
        <div
          style={{
            display: "flex",
            fontFamily: "Archivo",

            fontSize: 64,
            lineHeight: 1.06,
            letterSpacing: -2,
          }}
        >
          {title}
        </div>
      </div>
    </div>,
    {
      ...ogSize,
      fonts: [
        { name: "Archivo", data: heading, style: "normal", weight: 500 },
        { name: "Paper Mono", data: mono, style: "normal", weight: 400 },
      ],
    },
  )
}

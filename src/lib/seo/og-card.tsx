import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/** Standard Open Graph size; also used by Twitter's large summary card. */
export const OG_SIZE = { width: 1200, height: 630 } as const;
export const OG_CONTENT_TYPE = "image/png";

// ImageResponse can't read woff2, so a .ttf copy of the C64 font lives
// beside the woff2 the site uses. Read once per server process.
const fontData = readFile(join(process.cwd(), "src/app/fonts/Commodore-64-v6.3.ttf"));

interface OgCardProps {
  title: string;
  subtitle: string;
}

/**
 * A C64-screen social card. ImageResponse supports only flexbox and a subset
 * of CSS, so layout is all inline styles with display: flex.
 */
export async function renderOgCard({ title, subtitle }: OgCardProps): Promise<ImageResponse> {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: 48,
          background: "#6c5eb5",
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 48,
            background: "#352879",
            color: "#a99ff0",
            fontFamily: "C64",
            textTransform: "uppercase",
          }}
        >
          <div style={{ display: "flex", fontSize: 28 }}>**** Commodore 64 Basic V2 ****</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div style={{ display: "flex", fontSize: 60, color: "#ffffff", lineHeight: 1.2 }}>{title}</div>
            <div style={{ display: "flex", fontSize: 32, lineHeight: 1.3 }}>{subtitle}</div>
          </div>
          <div style={{ display: "flex", fontSize: 28 }}>Ready.</div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [{ name: "C64", data: await fontData, style: "normal", weight: 400 }],
    },
  );
}

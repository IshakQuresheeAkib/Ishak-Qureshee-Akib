export interface ResolvedVideoSource {
  kind: "iframe" | "video" | "invalid";
  src: string;
}

const DIRECT_VIDEO_EXTENSION = /\.(mp4|webm|mov)$/i;
const GOOGLE_DRIVE_FILE_PATH = /^\/file\/d\/([^/]+)/;

export function resolveIntroVideoSource(url: string): ResolvedVideoSource {
  const trimmed = url.trim();
  if (!trimmed) {
    return { kind: "invalid", src: "" };
  }

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    const pathname = trimmed.split(/[?#]/, 1)[0];
    if (DIRECT_VIDEO_EXTENSION.test(pathname)) {
      return { kind: "video", src: trimmed };
    }
    return { kind: "invalid", src: "" };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { kind: "invalid", src: "" };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { kind: "invalid", src: "" };
  }

  if (parsed.hostname === "drive.google.com") {
    const match = parsed.pathname.match(GOOGLE_DRIVE_FILE_PATH);
    if (match?.[1]) {
      return {
        kind: "iframe",
        src: `https://drive.google.com/file/d/${match[1]}/preview`,
      };
    }
  }

  if (DIRECT_VIDEO_EXTENSION.test(parsed.pathname)) {
    return { kind: "video", src: parsed.toString() };
  }

  return { kind: "iframe", src: parsed.toString() };
}

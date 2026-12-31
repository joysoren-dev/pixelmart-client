import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function isBlockedHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (
    h === "localhost" ||
    h === "127.0.0.1" ||
    h === "0.0.0.0" ||
    h === "::1" ||
    h.endsWith(".local") ||
    h.endsWith(".internal")
  ) {
    return true;
  }
  if (
    /^10\./.test(h) ||
    /^192\.168\./.test(h) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(h)
  ) {
    return true;
  }
  return false;
}

function decodeEntities(raw: string): string {
  return raw
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .trim();
}

function extractMetaImage(html: string, baseUrl: string): string | null {
  const patterns = [
    /<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image(?::secure_url)?["']/i,
    /<meta[^>]+name=["']twitter:image(?::src)?["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image(?::src)?["']/i,
    /<meta[^>]+itemprop=["']image["'][^>]+content=["']([^"']+)["']/i,
    /<link[^>]+rel=["']image_src["'][^>]+href=["']([^"']+)["']/i,
  ];

  for (const re of patterns) {
    const match = html.match(re);
    if (match?.[1]) {
      try {
        const cleaned = decodeEntities(match[1]);
        const resolved = new URL(cleaned, baseUrl);
        if (resolved.protocol === "https:" || resolved.protocol === "http:") {
          return resolved.toString();
        }
      } catch {
        // continue
      }
    }
  }
  return null;
}

export async function GET(req: NextRequest) {
  const rawUrl = req.nextUrl.searchParams.get("url")?.trim() || "";
  if (!rawUrl) {
    return NextResponse.json({ image: null }, { status: 400 });
  }

  let target: URL;
  try {
    target = new URL(rawUrl);
  } catch {
    return NextResponse.json({ image: null }, { status: 400 });
  }

  if (target.protocol !== "https:" && target.protocol !== "http:") {
    return NextResponse.json({ image: null }, { status: 400 });
  }
  if (isBlockedHost(target.hostname)) {
    return NextResponse.json({ image: null }, { status: 403 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const res = await fetch(target.toString(), {
      signal: controller.signal,
      redirect: "follow",
      cache: "no-store",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });

    if (!res.ok) {
      return NextResponse.json({ image: null }, { status: 200 });
    }

    const contentType = (res.headers.get("content-type") || "").toLowerCase();
    if (contentType.startsWith("image/")) {
      return NextResponse.json(
        { image: res.url || target.toString() },
        { status: 200 },
      );
    }
    if (!contentType.includes("text/html") && !contentType.includes("xhtml")) {
      return NextResponse.json({ image: null }, { status: 200 });
    }

    const html = (await res.text()).slice(0, 400_000);
    const image = extractMetaImage(html, res.url || target.toString());
    return NextResponse.json({ image }, { status: 200 });
  } catch {
    return NextResponse.json({ image: null }, { status: 200 });
  } finally {
    clearTimeout(timeout);
  }
}

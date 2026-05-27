import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type RateBucket = {
  count: number;
  resetAt: number;
};

const windowMs = 60_000;
const maxRequestsPerWindow = 12;
const rateBuckets = new Map<string, RateBucket>();

function clientKey(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  );
}

function isLimited(request: Request): boolean {
  const now = Date.now();
  const key = clientKey(request);
  const bucket = rateBuckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }

  bucket.count += 1;
  return bucket.count > maxRequestsPerWindow;
}

export async function GET(request: Request) {
  if (isLimited(request)) {
    return NextResponse.json(
      { error: "Too many voice session requests. Please wait and try again." },
      { status: 429 }
    );
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  const agentId = process.env.ELEVENLABS_AGENT_ID;

  if (!apiKey || !agentId) {
    if (agentId) {
      return NextResponse.json({
        fallbackAgentId: agentId,
        warning: "Missing ELEVENLABS_API_KEY; using public agent fallback"
      });
    }

    return NextResponse.json(
      { error: "Missing ELEVENLABS_API_KEY or ELEVENLABS_AGENT_ID" },
      { status: 500 }
    );
  }

  const response = await fetch(
    `https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=${encodeURIComponent(agentId)}`,
    {
      headers: {
        "xi-api-key": apiKey
      },
      cache: "no-store"
    }
  );

  if (!response.ok) {
    const detail = await response.text();
    console.error("ElevenLabs signed URL request failed", {
      status: response.status,
      detail: detail.slice(0, 500)
    });
    return NextResponse.json(
      {
        fallbackAgentId: agentId,
        warning: "Failed to create signed URL; using public agent fallback"
      },
      { status: 200 }
    );
  }

  const data = (await response.json()) as { signed_url?: string; signedUrl?: string };
  const signedUrl = data.signed_url ?? data.signedUrl;

  if (!signedUrl) {
    return NextResponse.json(
      { error: "ElevenLabs response did not include a signed URL" },
      { status: 502 }
    );
  }

  return NextResponse.json({ signedUrl });
}

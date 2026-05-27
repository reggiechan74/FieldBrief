import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const agentId = process.env.ELEVENLABS_AGENT_ID;

  if (!apiKey || !agentId) {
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
    return NextResponse.json(
      { error: "Failed to create ElevenLabs signed URL", detail },
      { status: response.status }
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

import { NextRequest, NextResponse } from "next/server";
import { getAccessToken } from "@/lib/get-access-token";
import { spotifyFetch } from "@/lib/spotify-auth";

/** POST /api/player/play — start/resume playback; body: { context_uri?: "spotify:playlist:id" } */
export async function POST(request: NextRequest) {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: { context_uri?: string } | undefined;
  try {
    const raw = await request.text();
    if (raw) body = JSON.parse(raw) as { context_uri?: string };
  } catch {
    // no body or invalid JSON is ok; we just resume
  }

  try {
    await spotifyFetch(
      "/me/player/play",
      { accessToken, method: "PUT", body: body ?? {} }
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Spotify play:", err);
    return NextResponse.json(
      { error: "spotify_api_error" },
      { status: 502 }
    );
  }
}

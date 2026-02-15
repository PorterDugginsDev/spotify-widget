import { NextResponse } from "next/server";
import { getAccessToken } from "@/lib/get-access-token";
import { spotifyFetch } from "@/lib/spotify-auth";
import type { SpotifyPlaybackState } from "@/lib/spotify-types";

/** GET /api/player — mirror of user's current playback (desktop app, etc.) */
export async function GET() {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const data = await spotifyFetch<SpotifyPlaybackState | undefined>(
      "/me/player",
      { accessToken }
    );
    return NextResponse.json(data ?? null);
  } catch (err) {
    console.error("Spotify player:", err);
    return NextResponse.json(
      { error: "spotify_api_error" },
      { status: 502 }
    );
  }
}

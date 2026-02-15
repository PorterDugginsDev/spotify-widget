import { NextResponse } from "next/server";
import { getAccessToken } from "@/lib/get-access-token";
import { spotifyFetch } from "@/lib/spotify-auth";
import type { SpotifyPlaylistsResponse } from "@/lib/spotify-types";

/** GET /api/playlists — current user's playlists for the widget dropdown */
export async function GET() {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const data = await spotifyFetch<SpotifyPlaylistsResponse>(
      "/me/playlists?limit=50",
      { accessToken }
    );
    return NextResponse.json(data?.items ?? []);
  } catch (err) {
    console.error("Spotify playlists:", err);
    return NextResponse.json(
      { error: "spotify_api_error" },
      { status: 502 }
    );
  }
}

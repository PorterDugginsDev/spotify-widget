import { NextRequest, NextResponse } from "next/server";
import { getAccessToken } from "@/lib/get-access-token";
import { spotifyFetch } from "@/lib/spotify-auth";

/** PUT /api/player/volume — body: { volume_percent: 0..100 } */
export async function PUT(request: NextRequest) {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let volumePercent: number;
  try {
    const body = (await request.json()) as { volume_percent?: number };
    volumePercent = Number(body?.volume_percent);
    if (!Number.isFinite(volumePercent) || volumePercent < 0 || volumePercent > 100) {
      return NextResponse.json(
        { error: "volume_percent must be 0-100" },
        { status: 400 }
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  try {
    await spotifyFetch(
      `/me/player/volume?volume_percent=${Math.round(volumePercent)}`,
      { accessToken, method: "PUT" }
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Spotify volume:", err);
    return NextResponse.json(
      { error: "spotify_api_error" },
      { status: 502 }
    );
  }
}

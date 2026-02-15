import { NextResponse } from "next/server";
import { getAccessToken } from "@/lib/get-access-token";
import { spotifyFetch } from "@/lib/spotify-auth";

export async function POST() {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    await spotifyFetch("/me/player/previous", { accessToken, method: "POST" });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Spotify previous:", err);
    return NextResponse.json(
      { error: "spotify_api_error" },
      { status: 502 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { exchangeCodeForTokens } from "@/lib/spotify-auth";
import { setStoredTokens } from "@/lib/cookie";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  const redirectUri = process.env.SPOTIFY_REDIRECT_URI;
  if (!redirectUri) {
    return NextResponse.redirect(new URL("/?error=config", request.url));
  }

  const appOrigin = new URL(redirectUri).origin;
  const redirectToApp = (path: string) =>
    NextResponse.redirect(new URL(path, appOrigin));

  if (error) {
    return redirectToApp(`/?error=${encodeURIComponent(error)}`);
  }

  const storedState = request.cookies.get("spotify_auth_state")?.value;
  if (!state || state !== storedState) {
    return redirectToApp("/?error=state_mismatch");
  }

  if (!code) {
    return redirectToApp("/?error=no_code");
  }

  try {
    const { accessToken, refreshToken, expiresIn } =
      await exchangeCodeForTokens({ code, redirectUri });

    await setStoredTokens({
      accessToken,
      refreshToken,
      expiresAt: Date.now() + expiresIn * 1000,
    });
  } catch (err) {
    console.error("Spotify callback:", err);
    return redirectToApp("/?error=token_exchange");
  }

  const res = redirectToApp("/");
  res.cookies.delete("spotify_auth_state");
  return res;
}

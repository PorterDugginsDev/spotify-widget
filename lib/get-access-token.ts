import { getStoredTokens, setStoredTokens } from "./cookie";
import { refreshAccessToken } from "./spotify-auth";

/** Returns a valid access token, refreshing if expired. Call from API routes only. */
export async function getAccessToken(): Promise<string | null> {
  const stored = await getStoredTokens();
  if (!stored) return null;

  const now = Date.now();
  const bufferSeconds = 60;
  if (stored.expiresAt > now + bufferSeconds * 1000) {
    return stored.accessToken;
  }

  const { accessToken, refreshToken, expiresIn } = await refreshAccessToken(
    stored.refreshToken
  );
  await setStoredTokens({
    accessToken,
    refreshToken,
    expiresAt: Date.now() + expiresIn * 1000,
  });
  return accessToken;
}

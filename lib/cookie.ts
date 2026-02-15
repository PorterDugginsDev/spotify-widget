import { cookies } from "next/headers";

const TOKEN_COOKIE = "spotify_tokens";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export interface StoredTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export async function getStoredTokens(): Promise<StoredTokens | null> {
  const store = await cookies();
  const raw = store.get(TOKEN_COOKIE)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredTokens;
  } catch {
    return null;
  }
}

export async function setStoredTokens(tokens: StoredTokens): Promise<void> {
  const store = await cookies();
  store.set(TOKEN_COOKIE, JSON.stringify(tokens), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: MAX_AGE,
    path: "/",
  });
}

export async function clearStoredTokens(): Promise<void> {
  const store = await cookies();
  store.delete(TOKEN_COOKIE);
}

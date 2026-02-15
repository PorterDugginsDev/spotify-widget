import { NextResponse } from "next/server";
import { getStoredTokens } from "@/lib/cookie";

/** GET /api/auth/status — whether the user has a stored session (for widget to show login vs mirror) */
export async function GET() {
  const tokens = await getStoredTokens();
  return NextResponse.json({ loggedIn: !!tokens });
}

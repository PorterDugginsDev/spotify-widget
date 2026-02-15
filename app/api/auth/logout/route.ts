import { NextRequest, NextResponse } from "next/server";
import { clearStoredTokens } from "@/lib/cookie";

export async function POST(request: NextRequest) {
  await clearStoredTokens();
  const origin = request.nextUrl.origin;
  return NextResponse.redirect(origin + "/");
}

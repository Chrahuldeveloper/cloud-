import { NextResponse } from "next/server";

/**
 * GET /api/health
 * Basic liveness probe returning service status.
 */
export async function GET() {
  return NextResponse.json({ status: "ok" }, { status: 200 });
}

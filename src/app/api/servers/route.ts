import { NextResponse } from "next/server";

/**
 * /api/servers
 * Placeholder Route Handler for future VPS provisioning & lifecycle endpoints.
 */
function notImplemented() {
  return NextResponse.json(
    {
      error: "Not Implemented",
      message: "VPS provisioning API endpoints are not implemented yet.",
    },
    { status: 501 }
  );
}

export async function GET() {
  return notImplemented();
}

export async function POST() {
  return notImplemented();
}

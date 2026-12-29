import { NextResponse } from "next/server";

/**
 * /api/billing
 * Placeholder Route Handler for future billing queries & payment webhooks.
 */
function notImplemented() {
  return NextResponse.json(
    {
      error: "Not Implemented",
      message: "Billing and payment webhook endpoints are not implemented yet.",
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

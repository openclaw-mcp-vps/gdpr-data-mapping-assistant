import { NextResponse } from "next/server";

import { getRecentScans } from "@/lib/db";

export async function GET() {
  const scans = await getRecentScans(30);
  return NextResponse.json({ scans });
}

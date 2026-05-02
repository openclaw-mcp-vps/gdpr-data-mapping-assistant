import { NextResponse } from "next/server";
import { z } from "zod";

import { cookieOptions, createAccessToken } from "@/lib/auth";
import { hasPurchase } from "@/lib/db";

const requestSchema = z.object({
  email: z.string().email()
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = requestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Please submit a valid billing email." }, { status: 400 });
  }

  const email = parsed.data.email.trim().toLowerCase();
  const purchased = await hasPurchase(email);

  if (!purchased) {
    return NextResponse.json(
      {
        error:
          "No completed purchase found for this email yet. Finish checkout first, then try unlock again after webhook delivery."
      },
      { status: 403 }
    );
  }

  const token = createAccessToken({
    email,
    purchasedAt: new Date().toISOString()
  });

  const response = NextResponse.json({ success: true });
  const options = cookieOptions();

  response.cookies.set(options.name, token, {
    httpOnly: options.httpOnly,
    secure: options.secure,
    sameSite: options.sameSite,
    path: options.path,
    maxAge: options.maxAge
  });

  return response;
}

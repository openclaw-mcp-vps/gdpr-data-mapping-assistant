import { createHmac } from "node:crypto";

import { cookies } from "next/headers";

export const ACCESS_COOKIE_NAME = "gdpr_map_access";

interface AccessPayload {
  email: string;
  purchasedAt: string;
}

function getSigningSecret() {
  return process.env.STRIPE_WEBHOOK_SECRET || "local-development-secret";
}

function base64Url(input: string) {
  return Buffer.from(input, "utf-8").toString("base64url");
}

function decodeBase64Url(input: string) {
  return Buffer.from(input, "base64url").toString("utf-8");
}

export function createAccessToken(payload: AccessPayload) {
  const encodedPayload = base64Url(JSON.stringify(payload));
  const signature = createHmac("sha256", getSigningSecret())
    .update(encodedPayload)
    .digest("base64url");
  return `${encodedPayload}.${signature}`;
}

export function readAccessToken(token?: string | null): AccessPayload | null {
  if (!token) {
    return null;
  }

  const [encodedPayload, providedSignature] = token.split(".");
  if (!encodedPayload || !providedSignature) {
    return null;
  }

  const expectedSignature = createHmac("sha256", getSigningSecret())
    .update(encodedPayload)
    .digest("base64url");

  if (expectedSignature !== providedSignature) {
    return null;
  }

  try {
    const payload = JSON.parse(decodeBase64Url(encodedPayload)) as AccessPayload;
    if (!payload.email || !payload.purchasedAt) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function getAccessFromCookies() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ACCESS_COOKIE_NAME)?.value;
  return readAccessToken(token);
}

export function cookieOptions() {
  return {
    name: ACCESS_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 30
  };
}

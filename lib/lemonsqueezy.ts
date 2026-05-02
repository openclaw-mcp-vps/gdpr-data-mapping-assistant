import crypto from "node:crypto";

const subtle = crypto.webcrypto.subtle;

async function verifyStripeStyleSignature(rawBody: string, headerSignature: string, secret: string) {
  const pieces = headerSignature.split(",");
  const timestamp = pieces.find((piece) => piece.startsWith("t="))?.split("=")[1];
  const signature = pieces.find((piece) => piece.startsWith("v1="))?.split("=")[1];

  if (!timestamp || !signature) {
    return false;
  }

  const signedPayload = `${timestamp}.${rawBody}`;
  const key = await subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    {
      name: "HMAC",
      hash: "SHA-256"
    },
    false,
    ["sign"]
  );

  const digestBuffer = await subtle.sign("HMAC", key, new TextEncoder().encode(signedPayload));
  const digestHex = Buffer.from(digestBuffer).toString("hex");

  const digest = Buffer.from(digestHex);
  const provided = Buffer.from(signature);

  if (digest.length !== provided.length) {
    return false;
  }

  return crypto.timingSafeEqual(digest, provided);
}

export async function verifyWebhookSignature(rawBody: string, signatureHeader: string | null) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !signatureHeader) {
    return false;
  }

  return verifyStripeStyleSignature(rawBody, signatureHeader, secret);
}

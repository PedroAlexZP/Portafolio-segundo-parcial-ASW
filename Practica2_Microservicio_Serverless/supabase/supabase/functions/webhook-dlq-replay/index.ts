import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { timingSafeEqual } from "https://deno.land/std@0.224.0/crypto/timing_safe_equal.ts";

const webhookSecret = Deno.env.get("WEBHOOK_SECRET");
const maxAgeSeconds = Number(Deno.env.get("WEBHOOK_MAX_AGE_SECONDS") ?? "300");
const replayUrl = Deno.env.get("WEBHOOK_REPLAY_URL");
const dlqToken = Deno.env.get("WEBHOOK_DLQ_TOKEN");

if (!webhookSecret) {
  throw new Error("WEBHOOK_SECRET is not configured");
}
if (!replayUrl || !dlqToken) {
  throw new Error("Replay configuration is incomplete");
}

serve(async (request) => {
  if (request.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  const signatureHeader = request.headers.get("x-webhook-signature");
  const timestampHeader = request.headers.get("x-webhook-timestamp");
  if (!signatureHeader || !timestampHeader) {
    return new Response("Missing signature headers", { status: 400 });
  }

  const rawBody = await request.text();

  if (!(await validateTimestamp(timestampHeader, maxAgeSeconds))) {
    return new Response("Expired webhook", { status: 408 });
  }

  const validSignature = await validateSignature(rawBody, signatureHeader, webhookSecret);
  if (!validSignature) {
    return new Response("Invalid signature", { status: 401 });
  }

  let payload: { delivery_id?: unknown };
  try {
    payload = JSON.parse(rawBody);
  } catch (error) {
    return new Response("Invalid JSON payload", { status: 400 });
  }

  if (typeof payload.delivery_id !== "number" || payload.delivery_id < 1) {
    return new Response("Invalid delivery_id", { status: 422 });
  }

  const response = await fetch(replayUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-dlq-token": dlqToken,
    },
    body: JSON.stringify({ deliveryId: payload.delivery_id }),
  });

  const body = await response.text();
  return new Response(body, {
    status: response.status,
    headers: { "Content-Type": "application/json" },
  });
});

async function validateSignature(body: string, signature: string, secret: string) {
  const receivedHash = signature.replace("sha256=", "");
  const encoder = new TextEncoder();
  const keyData = encoder.encode(secret);
  const messageData = encoder.encode(body);
  const key = await crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signatureBuffer = await crypto.subtle.sign("HMAC", key, messageData);
  const expectedHash = Array.from(new Uint8Array(signatureBuffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  const receivedBytes = encoder.encode(receivedHash);
  const expectedBytes = encoder.encode(expectedHash);
  if (receivedBytes.length !== expectedBytes.length) {
    return false;
  }
  return timingSafeEqual(receivedBytes, expectedBytes);
}

async function validateTimestamp(timestamp: string, maxAge: number) {
  const now = Math.floor(Date.now() / 1000);
  const requestTime = Number(timestamp);
  if (!Number.isFinite(requestTime)) {
    return false;
  }
  const age = now - requestTime;
  if (age > maxAge) {
    return false;
  }
  if (age < -60) {
    return false;
  }
  return true;
}

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { timingSafeEqual } from "https://deno.land/std@0.224.0/crypto/timing_safe_equal.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.43.4";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const supabaseKey = Deno.env.get("SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const webhookSecret = Deno.env.get("WEBHOOK_SECRET");
const telegramToken = Deno.env.get("TELEGRAM_TOKEN");
const telegramChatId = Deno.env.get("TELEGRAM_CHAT_ID");
const maxAgeSeconds = Number(Deno.env.get("WEBHOOK_MAX_AGE_SECONDS") ?? "300");

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Supabase credentials are not configured");
}
if (!webhookSecret) {
  throw new Error("WEBHOOK_SECRET is not configured");
}
if (!telegramToken || !telegramChatId) {
  throw new Error("Telegram configuration is not complete");
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false },
});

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

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody);
  } catch (error) {
    return new Response("Invalid JSON payload", { status: 400 });
  }

  const baseIdempotencyKey = payload?.["idempotency_key"];
  const eventId = payload?.["id"];
  const eventType = payload?.["event"];

  if (typeof baseIdempotencyKey !== "string" || typeof eventId !== "string" || typeof eventType !== "string") {
    return new Response("Invalid payload structure", { status: 422 });
  }

  const notifierIdempotency = `${baseIdempotencyKey}:notifier`;

  const existing = await supabase
    .from("processed_webhooks")
    .select("id, expires_at")
    .eq("idempotency_key", notifierIdempotency)
    .maybeSingle();

  const now = new Date();
  if (existing.data) {
    const expiresAt = existing.data.expires_at ? new Date(existing.data.expires_at) : null;
    if (expiresAt && expiresAt > now) {
      return jsonResponse({ duplicate: true, event_id: eventId });
    }
  }

  const message = buildTelegramMessage(eventType, payload);
  const telegramResponse = await fetch(
    `https://api.telegram.org/bot${telegramToken}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: telegramChatId,
        text: message,
        parse_mode: "MarkdownV2",
      }),
    },
  );

  if (!telegramResponse.ok) {
    const text = await telegramResponse.text();
    return new Response(text || "Telegram delivery failed", { status: 502 });
  }

  const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const processed = await supabase
    .from("processed_webhooks")
    .upsert(
      {
        idempotency_key: notifierIdempotency,
        event_id: null,
        processed_at: now.toISOString(),
        expires_at: expiresAt,
      },
      { onConflict: "idempotency_key" },
    );

  if (processed.error) {
    return new Response(processed.error.message, { status: 500 });
  }

  await supabase
    .from("webhook_events")
    .update({
      metadata: {
        ...(payload?.["metadata"] ?? {}),
        notifier: {
          delivered_at: now.toISOString(),
          channel: "telegram",
        },
      },
    })
    .eq("event_id", eventId);

  return jsonResponse({ delivered: true, event_id: eventId });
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

function buildTelegramMessage(eventType: string, payload: Record<string, unknown>) {
  const metadata = payload?.["metadata"] as Record<string, unknown> | undefined;
  const data = payload?.["data"] as Record<string, unknown> | undefined;
  const source = metadata?.["source"] ?? "unknown";
  const environment = metadata?.["environment"] ?? "unknown";
  const correlationId = metadata?.["correlation_id"] ?? "n/a";
  const title = escapeMarkdown(`Evento ${eventType}`);
  const lines = [
    `*${title}*`,
    `Origen: ${escapeMarkdown(String(source))}`,
    `Entorno: ${escapeMarkdown(String(environment))}`,
    `Correlation ID: ${escapeMarkdown(String(correlationId))}`,
  ];
  if (data) {
    lines.push("Datos:");
    for (const [key, value] of Object.entries(data)) {
      lines.push(`• ${escapeMarkdown(key)}: ${escapeMarkdown(String(value))}`);
    }
  }
  return lines.join("\n");
}

function escapeMarkdown(value: string) {
  return value.replace(/[*_`\\[\]()~>#+\-=|{}.!]/g, (match) => `\\${match}`);
}

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

import { NextResponse } from "next/server";

/**
 * Server-side payment webhook reference implementation.
 *
 * This Route Handler is a REFERENCE only. It is not wired to a live provider
 * and must not be deployed as-is. Before going live:
 *   1. Choose a provider (Paystack, Flutterwave, Stripe, ...).
 *   2. Add the provider's secret key / webhook secret to server-side env vars.
 *   3. Replace the placeholder signature checks below with the provider SDK.
 *   4. Back the idempotency store with a database table, not in-memory Map.
 *   5. Persist orders and payment records transactionally.
 *
 * Security rules (non-negotiable):
 *   - Always read the RAW request body for signature verification. Never
 *     parse JSON first — re-serializing changes bytes and breaks signatures.
 *   - Verify the provider signature before trusting any field in the payload.
 *   - Never trust client-supplied amounts; the authoritative total comes from
 *     the server-side cart validation (lib/server-cart.ts).
 *   - Idempotency must be enforced so replays and out-of-order deliveries do
 *     not double-charge or double-fulfill.
 *   - Keep secret keys out of client code and logs.
 */

// In-memory idempotency store for the starter only. Replace with a database
// table in production (e.g. `webhook_events` with a unique `event_id`).
const processedEvents = new Set<string>();

interface WebhookResult {
  status: number;
  body: Record<string, unknown>;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ provider: string }> }
): Promise<NextResponse> {
  const { provider } = await params;

  // 1. Read the raw body first (required for signature verification).
  const rawBody = await request.text();

  // 2. Verify the provider signature on the raw body.
  const signatureResult = verifySignature(provider, request, rawBody);
  if (!signatureResult.ok) {
    return NextResponse.json(
      { error: "Invalid webhook signature." },
      { status: 400 }
    );
  }

  // 3. Parse the verified payload.
  let event: Record<string, unknown>;
  try {
    event = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const eventId = extractEventId(provider, event);
  if (!eventId) {
    return NextResponse.json({ error: "Missing event ID." }, { status: 400 });
  }

  // 4. Idempotency: reject replays.
  if (processedEvents.has(eventId)) {
    return NextResponse.json(
      { error: "Duplicate event.", eventId },
      { status: 409 }
    );
  }

  // 5. Process the event server-side (update order status, etc.).
  // TODO: Replace with real order persistence and status updates.
  const processingResult = await processEvent(provider, event);
  if (!processingResult.ok) {
    return NextResponse.json(
      { error: processingResult.error },
      { status: 400 }
    );
  }

  // 6. Mark as processed only after successful handling.
  processedEvents.add(eventId);

  return NextResponse.json({ received: true, eventId }, { status: 200 });
}

// ---------------------------------------------------------------------------
// Provider-specific signature verification (reference stubs)
// ---------------------------------------------------------------------------

interface SignatureResult {
  ok: boolean;
}

function verifySignature(
  provider: string,
  request: Request,
  rawBody: string
): SignatureResult {
  switch (provider) {
    case "stripe": {
      // TODO: Use Stripe's webhook signature verification:
      //   stripe.webhooks.constructEvent(rawBody, sigHeader, webhookSecret)
      // The webhook secret must come from process.env.STRIPE_WEBHOOK_SECRET.
      const sig = request.headers.get("stripe-signature");
      if (!sig) return { ok: false };
      // Placeholder: real verification requires the Stripe SDK.
      return { ok: false }; // fail closed until implemented
    }
    case "paystack": {
      // TODO: Paystack sends X-Paystack-Signature (HMAC SHA512 of raw body
      // using the secret key). Compare with timingSafeEqual.
      const sig = request.headers.get("x-paystack-signature");
      if (!sig) return { ok: false };
      return { ok: false }; // fail closed until implemented
    }
    case "flutterwave": {
      // TODO: Flutterwave sends verif-hash header. Compare with the secret
      // hash configured in the dashboard.
      const hash = request.headers.get("verif-hash");
      if (!hash) return { ok: false };
      return { ok: false }; // fail closed until implemented
    }
    default:
      return { ok: false };
  }
}

function extractEventId(
  provider: string,
  event: Record<string, unknown>
): string | null {
  // TODO: Extract the provider-specific event ID field.
  // Stripe: event.id, Paystack: event.data.reference, Flutterwave: event.data.id
  if (typeof event.id === "string") return event.id;
  if (typeof event.reference === "string") return event.reference;
  return null;
}

async function processEvent(
  provider: string,
  event: Record<string, unknown>
): Promise<{ ok: boolean; error?: string }> {
  // TODO: Update order/payment status server-side based on the event type.
  // Only process after signature verification has succeeded.
  // Example: if event.type === "charge.success", mark the order as paid.
  return { ok: true };
}

// Prevent Next.js from parsing the body before we can read it raw.
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

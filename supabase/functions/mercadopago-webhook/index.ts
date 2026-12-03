import { createClient } from "npm:@supabase/supabase-js@2";

function equal(a: string, b: string) {
  if (a.length !== b.length) return false;
  let out = 0; for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}
async function validSignature(req: Request, dataId: string, secret: string) {
  const signature = req.headers.get("x-signature") || "";
  const requestId = req.headers.get("x-request-id") || "";
  const parts = Object.fromEntries(signature.split(",").map(v => v.trim().split("=")));
  if (!parts.ts || !parts.v1 || !requestId || !dataId) return false;
  const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${parts.ts};`;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(manifest)));
  const hex = [...digest].map(b => b.toString(16).padStart(2, "0")).join("");
  return equal(hex, parts.v1);
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const url = new URL(req.url);
  const paymentId = url.searchParams.get("data.id") || url.searchParams.get("id");
  const secret = Deno.env.get("MERCADOPAGO_WEBHOOK_SECRET");
  const token = Deno.env.get("MERCADOPAGO_ACCESS_TOKEN");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!paymentId || !secret || !token || !supabaseUrl || !serviceKey) return new Response("Missing configuration", { status: 400 });

  try {
    if (!await validSignature(req, paymentId, secret)) return new Response("Invalid signature", { status: 401 });
    const response = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) return new Response("Payment lookup failed", { status: 502 });
    const payment = await response.json();
    const orderId = payment.external_reference;
    if (!orderId) return new Response("Missing order reference", { status: 400 });

    const supabase = createClient(supabaseUrl, serviceKey);
    const status = payment.status === "approved" ? "paid"
      : ["rejected", "cancelled", "refunded", "charged_back"].includes(payment.status) ? "payment_failed" : "pending";
    const { error: paymentError } = await supabase.from("payments").update({
      provider_payment_id: String(payment.id), amount: Number(payment.transaction_amount), status: payment.status,
    }).eq("order_id", orderId).eq("provider", "mercadopago");
    if (paymentError) throw paymentError;
    const { error: orderError } = await supabase.from("orders").update({ status }).eq("id", orderId);
    if (orderError) throw orderError;
    return new Response("ok", { status: 200 });
  } catch (error) {
    console.error("mercadopago-webhook:", error);
    return new Response("Webhook processing failed", { status: 500 });
  }
});

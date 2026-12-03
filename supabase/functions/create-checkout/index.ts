import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "https://pequenopassos.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const PRODUCT_IDS: Record<string,string> = {
  "1":"20000000-0000-4000-8000-000000000001",
  "2":"20000000-0000-4000-8000-000000000002",
  "3":"20000000-0000-4000-8000-000000000003",
  "4":"20000000-0000-4000-8000-000000000004",
  "5":"20000000-0000-4000-8000-000000000005",
  "6":"20000000-0000-4000-8000-000000000006",
  "7":"20000000-0000-4000-8000-000000000007",
  "8":"20000000-0000-4000-8000-000000000008",
  "9":"20000000-0000-4000-8000-000000000009",
  "10":"20000000-0000-4000-8000-000000000010",
  "11":"20000000-0000-4000-8000-000000000011",
  "12":"20000000-0000-4000-8000-000000000012",
  "13":"20000000-0000-4000-8000-000000000013",
  "14":"20000000-0000-4000-8000-000000000014",
  "15":"20000000-0000-4000-8000-000000000015",
  "16":"20000000-0000-4000-8000-000000000016",
  "17":"20000000-0000-4000-8000-000000000017",
  "18":"20000000-0000-4000-8000-000000000018",
  "19":"20000000-0000-4000-8000-000000000019",
  "20":"20000000-0000-4000-8000-000000000020",
  "21":"20000000-0000-4000-8000-000000000021",
  "22":"20000000-0000-4000-8000-000000000022",
  "23":"20000000-0000-4000-8000-000000000023",
  "24":"20000000-0000-4000-8000-000000000024",
  "25":"20000000-0000-4000-8000-000000000025",
  "26":"20000000-0000-4000-8000-000000000026",
  "27":"20000000-0000-4000-8000-000000000027",
  "28":"20000000-0000-4000-8000-000000000028"
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...cors, "Content-Type": "application/json" },
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Método não permitido." }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const mpToken = Deno.env.get("MERCADOPAGO_ACCESS_TOKEN");
  const webhookUrl = `${supabaseUrl}/functions/v1/mercadopago-webhook`;
  if (!serviceKey || !mpToken) return json({ error: "Checkout ainda não configurado no servidor." }, 503);

  try {
    const body = await req.json();
    const customer = body.customer ?? {};
    const items = Array.isArray(body.items) ? body.items : [];
    if (!customer.name?.trim() || !customer.phone?.trim() || !items.length) {
      return json({ error: "Informe nome, WhatsApp e pelo menos um produto." }, 400);
    }
    if (items.some((x: any) => !PRODUCT_IDS[String(x.id)] || !Number.isInteger(x.quantity) || x.quantity < 1 || x.quantity > 50)) {
      return json({ error: "Há um produto ou quantidade inválida no pedido." }, 400);
    }

    const supabase = createClient(supabaseUrl, serviceKey);
    const productIds = [...new Set(items.map((x: any) => PRODUCT_IDS[String(x.id)]))];
    const { data: products, error: productError } = await supabase
      .from("products").select("id,name,price,image_url,active").in("id", productIds).eq("active", true);
    if (productError) throw productError;
    if (!products || products.length !== productIds.length) return json({ error: "Um ou mais produtos não estão disponíveis. Atualize a página." }, 409);

    const byId = new Map(products.map((p: any) => [p.id, p]));
    const lines = items.map((x: any) => {
      const p: any = byId.get(PRODUCT_IDS[String(x.id)]);
      return { product_id: p.id, product_name: p.name, quantity: x.quantity, unit_price: Number(p.price), subtotal: Number(p.price) * x.quantity };
    });
    const total = lines.reduce((sum: number, x: any) => sum + x.subtotal, 0);
    const orderId = crypto.randomUUID();
    const site = "https://pequenopassos.github.io/Pequenospassos/";

    const preference = {
      external_reference: orderId,
      items: lines.map((line: any) => ({
        id: line.product_id, title: line.product_name, quantity: line.quantity,
        unit_price: line.unit_price, currency_id: "BRL",
      })),
      payer: { name: customer.name.trim(), email: customer.email?.trim() || undefined },
      back_urls: { success: site + "?pagamento=sucesso", pending: site + "?pagamento=pendente", failure: site + "?pagamento=falhou" },
      auto_return: "approved",
      notification_url: webhookUrl,
      statement_descriptor: "PEQUENAS PARTES",
    };
    const mpResponse = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: { Authorization: `Bearer ${mpToken}`, "Content-Type": "application/json" },
      body: JSON.stringify(preference),
    });
    const mp = await mpResponse.json();
    if (!mpResponse.ok || !mp.init_point) {
      return json({ error: "Não foi possível iniciar o pagamento. Tente novamente mais tarde." }, 502);
    }

    const { error: orderError } = await supabase.from("orders").insert({
      id: orderId, customer_name: customer.name.trim(), customer_phone: customer.phone.trim(),
      customer_email: customer.email?.trim() || null, delivery_address: customer.address?.trim() || null,
      notes: customer.notes?.trim() || null, total, status: "pending",
    });
    if (orderError) throw orderError;
    const { error: itemsError } = await supabase.from("order_items").insert(lines.map((x: any) => ({ ...x, order_id: orderId })));
    if (itemsError) {
      await supabase.from("orders").delete().eq("id", orderId);
      throw itemsError;
    }
    const { error: paymentError } = await supabase.from("payments").insert({
      order_id: orderId, provider: "mercadopago", provider_payment_id: String(mp.id),
      amount: total, status: "pending",
    });
    if (paymentError) throw paymentError;

    return json({ order_id: orderId, checkout_url: mp.init_point });
  } catch (error) {
    console.error("create-checkout:", error);
    return json({ error: "Não foi possível registrar o pedido. Confira os dados e tente novamente." }, 500);
  }
});

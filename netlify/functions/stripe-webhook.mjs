// Stripe -> area clienti di Paola: a ogni pagamento riuscito registra l'acquisto su Supabase.
// Variabili su Netlify (mai nel codice): STRIPE_WEBHOOK_SECRET, SUPABASE_SERVICE_ROLE_KEY.
// Il codice del contenuto arriva da client_reference_id, che il sito aggiunge al link di pagamento.
import crypto from "node:crypto";

const SB_URL = "https://vdwuradyigrqbtkblzzk.supabase.co";

function verify(raw, header, secret) {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=")).filter((p) => p.length === 2 && p[0] !== "v1"));
  const sigs = header.split(",").filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
  const t = parts.t;
  if (!t || Math.abs(Date.now() / 1000 - Number(t)) > 600) return false;
  const exp = crypto.createHmac("sha256", secret).update(`${t}.${raw}`).digest("hex");
  return sigs.some((s) => s.length === exp.length && crypto.timingSafeEqual(Buffer.from(s), Buffer.from(exp)));
}

export default async (req) => {
  if (req.method !== "POST") return new Response("Metodo non ammesso", { status: 405 });
  const raw = await req.text();
  if (!verify(raw, req.headers.get("stripe-signature"), process.env.STRIPE_WEBHOOK_SECRET)) return new Response("Firma non valida", { status: 400 });
  const ev = JSON.parse(raw);
  if (!["checkout.session.completed", "checkout.session.async_payment_succeeded"].includes(ev.type)) return new Response("ignorato");
  const s = ev.data.object;
  if (s.payment_status !== "paid") return new Response("in attesa");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return new Response("SUPABASE_SERVICE_ROLE_KEY mancante", { status: 500 });
  const pid = (s.client_reference_id || (s.metadata && s.metadata.product_id) || "").trim() || null;
  const row = {
    id: s.id,
    paid_at: new Date((s.created || Date.now() / 1000) * 1000).toISOString(),
    email: String((s.customer_details && s.customer_details.email) || s.customer_email || "").toLowerCase(),
    name: (s.customer_details && s.customer_details.name) || "",
    product_id: pid,
    amount: (s.amount_total || 0) / 100,
    via: "Stripe",
    raw: { payment_link: s.payment_link || null, currency: s.currency || null, livemode: !!s.livemode },
  };
  const h = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "resolution=ignore-duplicates,return=minimal" };
  let r = await fetch(`${SB_URL}/rest/v1/pt_payments`, { method: "POST", headers: h, body: JSON.stringify(row) });
  if (r.status === 409 || r.status === 400) {
    // codice contenuto sconosciuto: salvo comunque il pagamento, Paola lo assegna dal gestionale
    row.product_id = null;
    r = await fetch(`${SB_URL}/rest/v1/pt_payments`, { method: "POST", headers: h, body: JSON.stringify(row) });
  }
  if (!r.ok) return new Response(`Errore Supabase ${r.status}: ${await r.text()}`, { status: 500 });
  return new Response("ok");
};

export const config = { path: "/api/stripe-webhook" };

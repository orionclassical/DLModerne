import { createElement } from "npm:react@19.2.8";
import { render } from "npm:@react-email/render@2.3.1";
import { createClient } from "npm:@supabase/supabase-js@2";
import { products } from "../../../src/lib/products.ts";
import {
  OrderConfirmationEmail,
  type OrderConfirmationEmailProps,
} from "../../../src/emails/order-confirmation.tsx";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function respond(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function hashIp(ip: string, secret: string) {
  const bytes = new TextEncoder().encode(`${secret}:${ip}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function parsePrice(price: string) {
  return Number(price.replace(/[^\d,.-]/g, "").replace(",", "."));
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return respond(405, { error: "Method not allowed" });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  const orderFromEmail = Deno.env.get("ORDER_FROM_EMAIL");
  const orderToEmail = Deno.env.get("ORDER_TO_EMAIL");

  if (!supabaseUrl || !serviceRoleKey || !resendApiKey || !orderFromEmail) {
    console.error("Order function is missing required secrets");
    return respond(503, { error: "Order requests are temporarily unavailable" });
  }

  let payload: Record<string, unknown>;
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return respond(400, { error: "Invalid request body" });
    }
    payload = body as Record<string, unknown>;
  } catch {
    return respond(400, { error: "Invalid request body" });
  }

  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const phone = typeof payload.phone === "string" ? payload.phone.trim() : "";
  const message = typeof payload.message === "string" ? payload.message.trim() : "";
  const country = typeof payload.country === "string" ? payload.country.trim() : "";
  const streetAddress = typeof payload.streetAddress === "string" ? payload.streetAddress.trim() : "";
  const addressDetails = typeof payload.addressDetails === "string" ? payload.addressDetails.trim() : "";
  const postalCode = typeof payload.postalCode === "string" ? payload.postalCode.trim() : "";
  const city = typeof payload.city === "string" ? payload.city.trim() : "";
  const receiveOffers = payload.receiveOffers === true;
  const language = payload.language === "de" ? "de" : "en";
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (
    name.length < 1 ||
    name.length > 100 ||
    email.length > 254 ||
    !validEmail ||
    phone.length > 30 ||
    message.length > 1000 ||
    country.length < 1 ||
    country.length > 80 ||
    streetAddress.length < 1 ||
    streetAddress.length > 180 ||
    addressDetails.length > 120 ||
    postalCode.length < 1 ||
    postalCode.length > 20 ||
    city.length < 1 ||
    city.length > 100 ||
    !Array.isArray(payload.items) ||
    payload.items.length < 1 ||
    payload.items.length > 30
  ) {
    return respond(400, { error: "Please check the order details and try again" });
  }

  const safeItems: Array<{
    productId: string;
    name: string;
    code: string;
    quantity: number;
    unitPrice: number;
  }> = [];

  for (const rawItem of payload.items) {
    if (typeof rawItem !== "object" || rawItem === null || Array.isArray(rawItem)) {
      return respond(400, { error: "The order contains an invalid product" });
    }

    const item = rawItem as Record<string, unknown>;
    const productId = typeof item.productId === "string" ? item.productId : "";
    const quantity = item.quantity;
    const product = products.find((entry) => entry.imagePath === productId);
    const unitPrice = product ? parsePrice(product.price) : Number.NaN;

    if (
      !/^\/img\/collection\/[A-Za-z0-9._()-]+\.png$/.test(productId) ||
      !product ||
      !Number.isFinite(unitPrice) ||
      unitPrice < 0 ||
      typeof quantity !== "number" ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 99
    ) {
      return respond(400, { error: "The order contains an invalid product" });
    }

    safeItems.push({
      productId,
      name: product.name,
      code: product.code,
      quantity,
      unitPrice,
    });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const forwardedIp =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";

  const ipHash = await hashIp(forwardedIp, serviceRoleKey);

  const { data: allowed, error: limitError } = await supabase.rpc("consume_order_request_limit", {
    p_ip_hash: ipHash,
    p_limit: 5,
    p_window_seconds: 900,
  });

  if (limitError) {
    console.error("Order rate limit check failed", limitError.message);
    return respond(503, { error: "Order requests are temporarily unavailable" });
  }

  if (!allowed) {
    return respond(429, { error: "Too many requests. Please try again later." });
  }

  const { data: order, error: insertError } = await supabase
    .from("order_requests")
    .insert({
      customer_name: name,
      customer_email: email,
      customer_phone: phone,
      customer_message: message,
      delivery_country: country,
      delivery_street_address: streetAddress,
      delivery_address_details: addressDetails,
      delivery_postal_code: postalCode,
      delivery_city: city,
      receive_offers: receiveOffers,
      items: safeItems,
    })
    .select("id, order_number")
    .single();

  if (insertError || !order) {
    console.error("Order request could not be saved", insertError?.message);
    return respond(503, { error: "Order requests are temporarily unavailable" });
  }

  const orderNumber = String(order.order_number).padStart(2, "0");
  const deliveryAddress = [
    streetAddress,
    addressDetails,
    `${postalCode} ${city}`,
    country,
  ].filter(Boolean).join(", ");
  const totalPrice = safeItems.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  );
  const formatPrice = (amount: number) =>
    new Intl.NumberFormat(language === "de" ? "de-DE" : "en-GB", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  const itemLines = safeItems
    .map((item) =>
      `- ${item.code} | ${item.name} | ${formatPrice(item.unitPrice)} each | Quantity: ${item.quantity} | Line total: ${formatPrice(item.unitPrice * item.quantity)}`
    )
    .join("\n");

  const customerSubject = language === "de" ? "Ihre Bestellbestätigung" : "Your order confirmation";
  const emailProps: OrderConfirmationEmailProps = {
    customerName: name,
    orderNumber,
    language,
    deliveryAddress,
    items: safeItems.map(({ code, name: itemName, quantity, unitPrice }) => ({
      code,
      name: itemName,
      quantity,
      unitPrice,
    })),
  };

  const customerText = [
    language === "de" ? "Vielen Dank für Ihre Bestellung" : "Thank you for your order",
    `${language === "de" ? "Hallo" : "Hello"} ${name}`,
    `${language === "de" ? "Wir haben Ihre Bestellung erhalten." : "We have received your order."}`,
    `${language === "de" ? "Bestellnummer" : "Order number"}: ${orderNumber}`,
    `${language === "de" ? "Kontakt" : "Contact"}: ${email}`,
    `${language === "de" ? "Lieferadresse" : "Delivery address"}: ${deliveryAddress}`,
    "",
    language === "de" ? "Produkte:" : "Products:",
    itemLines,
    "",
    `${language === "de" ? "Produktgesamtpreis (ohne Versand)" : "Product total (shipping excluded)"}: ${formatPrice(totalPrice)}`,
  ].join("\n");

  const adminSubject = language === "de" ? `Neue Bestellanfrage von ${name}` : `New order request from ${name}`;

  const adminHtml = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827;">
      <h2 style="margin-bottom: 12px;">${language === "de" ? "Neue Bestellanfrage" : "New order request"}</h2>
      <p><strong>${language === "de" ? "Bestellnummer" : "Order number"}:</strong> ${escapeHtml(orderNumber)}</p>
      <p><strong>${language === "de" ? "Name" : "Name"}:</strong> ${escapeHtml(name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p><strong>${language === "de" ? "Telefon" : "Phone"}:</strong> ${escapeHtml(phone || "Not provided")}</p>
      <p><strong>${language === "de" ? "Lieferadresse" : "Delivery address"}:</strong> ${escapeHtml(deliveryAddress)}</p>
      <p><strong>${language === "de" ? "E-Mail-Angebote" : "Email offers"}:</strong> ${receiveOffers ? "Yes" : "No"}</p>
      <p><strong>${language === "de" ? "Nachricht" : "Message"}:</strong> ${escapeHtml(message || "None")}</p>
      <p><strong>${language === "de" ? "Produkte" : "Products"}:</strong></p>
      <pre style="white-space: pre-wrap; background: #f3f4f6; padding: 12px; border-radius: 8px;">${escapeHtml(itemLines)}</pre>
      <p><strong>${language === "de" ? "Produktgesamtpreis (ohne Versand)" : "Product total (shipping excluded)"}:</strong> ${formatPrice(totalPrice)}</p>
    </div>
  `;

  const adminText = [
    language === "de" ? "Neue Bestellanfrage" : "New order request",
    `Order number: ${orderNumber}`,
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone || "Not provided"}`,
    `Delivery address: ${streetAddress}${addressDetails ? `, ${addressDetails}` : ""}, ${postalCode} ${city}, ${country}`,
    `Receive offers: ${receiveOffers ? "Yes" : "No"}`,
    `Message: ${message || "None"}`,
    "",
    language === "de" ? "Produkte:" : "Products:",
    itemLines,
    "",
    `${language === "de" ? "Produktgesamtpreis (ohne Versand)" : "Product total (shipping excluded)"}: ${formatPrice(totalPrice)}`,
  ].join("\n");

  let customerEmailResponse: Response;

  try {
    const customerHtml = await render(
      createElement(OrderConfirmationEmail, emailProps),
    );
    customerEmailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `DL Moderne Bayong <${orderFromEmail}>`,
        to: [email],
        reply_to: email,
        subject: customerSubject,
        html: customerHtml,
        text: customerText,
      }),
    });
  } catch (error) {
    console.error("Customer email request failed", error);
    return respond(502, {
      saved: true,
      error: "The request was saved, but the confirmation email could not be sent",
    });
  }

  if (!customerEmailResponse.ok) {
    console.error("Resend rejected the customer email", customerEmailResponse.status);
    return respond(502, {
      saved: true,
      error: "The request was saved, but the confirmation email could not be sent",
    });
  }

  if (orderToEmail && orderToEmail.trim() !== "" && orderToEmail.trim().toLowerCase() !== email.toLowerCase()) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: `DL Moderne Bayong <${orderFromEmail}>`,
          to: [orderToEmail],
          reply_to: email,
          subject: adminSubject,
          html: adminHtml,
          text: adminText,
        }),
      });
    } catch (error) {
      console.error("Admin notification email failed", error);
    }
  }

  const { error: updateError } = await supabase
    .from("order_requests")
    .update({ email_sent: true })
    .eq("id", order.id);

  if (updateError) {
    console.error("Order email status could not be updated", updateError.message);
  }

  return respond(200, { success: true, orderId: order.id, orderNumber });
});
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
  const contactToEmail = Deno.env.get("ORDER_TO_EMAIL");
  const contactFromEmail = Deno.env.get("ORDER_FROM_EMAIL");

  if (!supabaseUrl || !serviceRoleKey || !resendApiKey || !contactToEmail || !contactFromEmail) {
    console.error("Contact function is missing required secrets");
    return respond(503, { error: "The contact form is temporarily unavailable" });
  }

  let payload: { name?: unknown; email?: unknown; message?: unknown; language?: unknown };
  try {
    payload = await request.json();
  } catch {
    return respond(400, { error: "Invalid request body" });
  }

  const name = typeof payload.name === "string" ? payload.name.trim().replace(/[\r\n\t]/g, " ") : "";
  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const message = typeof payload.message === "string" ? payload.message.trim() : "";
  const language = payload.language === "de" ? "de" : "en";
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (
    name.length < 1 || name.length > 100 ||
    email.length > 254 || !validEmail ||
    message.length < 1 || message.length > 2000
  ) {
    return respond(400, { error: "Please check the form and try again" });
  }

  const { createClient } = await import("npm:@supabase/supabase-js@2");
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const forwardedIp = request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const ipHash = await hashIp(forwardedIp, serviceRoleKey);
  const { data: allowed, error: limitError } = await supabase.rpc("consume_order_request_limit", {
    p_ip_hash: ipHash,
    p_limit: 5,
    p_window_seconds: 900,
  });

  if (limitError) {
    console.error("Contact rate limit check failed", limitError.message);
    return respond(503, { error: "The contact form is temporarily unavailable" });
  }
  if (!allowed) {
    return respond(429, { error: "Too many requests. Please try again later." });
  }

  const subject = language === "de" ? `Nachricht von ${name}` : `Message from ${name}`;
  let emailResponse: Response;
  try {
    emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: contactFromEmail,
        to: [contactToEmail],
        reply_to: email,
        subject,
        text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      }),
    });
  } catch (error) {
    console.error("Contact email request failed", error);
    return respond(502, { error: "The message could not be sent" });
  }

  if (!emailResponse.ok) {
    console.error("Contact email provider rejected the request", emailResponse.status);
    return respond(502, { error: "The message could not be sent" });
  }

  return respond(200, { success: true });
});
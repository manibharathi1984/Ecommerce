import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), {
    status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

  const authorization = req.headers.get("Authorization");
  if (!authorization) return new Response(JSON.stringify({ error: "Authentication required" }), {
    status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !anonKey) return new Response(JSON.stringify({ error: "Server configuration is incomplete" }), {
    status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

  try {
    const db = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error: authError } = await db.auth.getUser();
    if (authError || !user) return new Response(JSON.stringify({ error: "Invalid or expired session" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object" || typeof body.address_id !== "string") {
      return new Response(JSON.stringify({ error: "A saved delivery address is required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidPattern.test(body.address_id)) return new Response(JSON.stringify({ error: "Invalid address identifier" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

    const coupon = typeof body.coupon_code === "string" ? body.coupon_code.trim().slice(0, 64) : null;
    const note = typeof body.customer_note === "string" ? body.customer_note.trim().slice(0, 500) : null;
    const { data, error } = await db.rpc("place_order", {
      p_address_id: body.address_id,
      p_coupon_code: coupon,
      p_customer_note: note,
    });
    if (error) return new Response(JSON.stringify({ error: error.message }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

    return new Response(JSON.stringify({ order: data }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unexpected server error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

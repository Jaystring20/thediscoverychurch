import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Stops all email to a person. The unsubscribe link stays valid, so it works
// from any old email, and repeating it does no harm.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { token } = await req.json();
    if (!token) return json({ error: "Link is incomplete" }, 400);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: row } = await supabase
      .from("consent_tokens")
      .select("id, profile_id, visitor_id")
      .eq("token_hash", await sha256Hex(token))
      .eq("purpose", "unsubscribe")
      .maybeSingle();

    if (!row) return json({ error: "This link is not valid." }, 404);

    const now = new Date().toISOString();
    const personColumn = row.profile_id ? "profile_id" : "visitor_id";
    const personId = row.profile_id ?? row.visitor_id;

    const { data: existing } = await supabase
      .from("message_preferences")
      .select("id")
      .eq(personColumn, personId!)
      .eq("channel", "email")
      .maybeSingle();

    const prefValues = {
      opted_in: false,
      consent_at: null,
      consent_source: "unsubscribed",
      updated_at: now,
    };
    if (existing) {
      await supabase.from("message_preferences").update(prefValues).eq("id", existing.id);
    } else {
      await supabase.from("message_preferences").insert({ ...prefValues, [personColumn]: personId, channel: "email" });
    }

    if (row.visitor_id) {
      await supabase
        .from("visitors")
        .update({ status: "unsubscribed", consent_messages: false })
        .eq("id", row.visitor_id);
    }

    return json({ ok: true });
  } catch (err) {
    console.error("consent-unsubscribe error:", err);
    return json({ error: "Something went wrong" }, 500);
  }
});

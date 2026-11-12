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

// Records consent when someone presses "Keep me on the list" in the welcome email.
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
      .select("id, profile_id, visitor_id, expires_at, used_at")
      .eq("token_hash", await sha256Hex(token))
      .eq("purpose", "confirm")
      .maybeSingle();

    if (!row) return json({ error: "This link is not valid." }, 404);
    if (row.used_at) return json({ ok: true, already: true });
    if (row.expires_at && new Date(row.expires_at) < new Date()) {
      return json({ error: "This link has expired. Please ask us to send a new one." }, 410);
    }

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
      opted_in: true,
      consent_at: now,
      consent_source: "email_confirm",
      consent_wording_version: "welcome_v1",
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
        .update({ status: "confirmed", consent_messages: true, consent_at: now })
        .eq("id", row.visitor_id);
    }

    await supabase.from("consent_tokens").update({ used_at: now }).eq("id", row.id);

    return json({ ok: true });
  } catch (err) {
    console.error("consent-confirm error:", err);
    return json({ error: "Something went wrong" }, 500);
  }
});

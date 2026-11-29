import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Public sign-up for the 21 Days Fasting & Prayer: someone says which nights they can
// join. Saves one commitment per email address, linked to the member or visitor record.
// Body: { full_name, email, phone?, available_days: number[], reminder_channel, consent, website? }
//   available_days: 1 = Monday ... 6 = Saturday, 0 = Sunday services
//   website: a hidden field only bots fill in

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json().catch(() => ({}));

    // A filled-in hidden field means a bot. Pretend it worked.
    if (typeof body.website === "string" && body.website.trim() !== "") return json({ ok: true });

    const fullName = String(body.full_name ?? "").trim().slice(0, 100);
    const email = String(body.email ?? "").trim().toLowerCase().slice(0, 255);
    const phone = body.phone ? String(body.phone).trim().slice(0, 20) : null;
    const channel = body.reminder_channel === "email" ? "email" : "telegram";
    const consent = body.consent === true;
    const days = [...new Set((Array.isArray(body.available_days) ? body.available_days : []).map(Number))]
      .filter((d) => Number.isInteger(d) && d >= 0 && d <= 6)
      .sort();

    if (fullName.length < 2) return json({ error: "Please enter your name" }, 400);
    if (!EMAIL_PATTERN.test(email)) return json({ error: "Please enter a valid email address" }, 400);
    if (days.length === 0) return json({ error: "Please choose at least one night" }, 400);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Who is this: a member (matched by email), an existing visitor, or someone new.
    let profileId: string | null = null;
    let visitorId: string | null = null;

    const { data: profiles } = await supabase.from("profiles").select("id, email").ilike("email", email);
    const memberMatches = (profiles ?? []).filter((p) => String(p.email ?? "").trim().toLowerCase() === email);
    if (memberMatches.length === 1) {
      profileId = memberMatches[0].id as string;
    } else {
      const { data: existing } = await supabase
        .from("visitors")
        .select("id, consent_messages")
        .eq("email", email)
        .or("group_tag.is.null,group_tag.neq.TEST")
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (existing) {
        visitorId = existing.id as string;
        if (consent && !existing.consent_messages) {
          await supabase
            .from("visitors")
            .update({ consent_messages: true, consent_at: new Date().toISOString() })
            .eq("id", existing.id);
        }
      } else {
        const { data: created, error: visitorError } = await supabase
          .from("visitors")
          .insert({
            full_name: fullName,
            phone,
            email,
            source: "21 days sign-up",
            consent_messages: consent,
            consent_at: consent ? new Date().toISOString() : null,
          })
          .select("id")
          .single();
        if (visitorError || !created) throw visitorError ?? new Error("Visitor not saved");
        visitorId = created.id as string;
      }
    }

    // One commitment per email address: a second sign-up updates the first.
    const { data: already } = await supabase
      .from("prayer_commitments")
      .select("id")
      .ilike("email", email)
      .maybeSingle();

    const fields = {
      profile_id: profileId,
      visitor_id: visitorId,
      full_name: fullName,
      email,
      phone,
      available_days: days,
      reminder_channel: channel,
      consent,
      status: "active",
      updated_at: new Date().toISOString(),
    };

    if (already) {
      const { error } = await supabase.from("prayer_commitments").update(fields).eq("id", already.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from("prayer_commitments").insert(fields);
      if (error) throw error;
    }

    // A private link that connects this person's Telegram to their sign-up.
    let telegramUrl: string | null = null;
    try {
      const botToken = Deno.env.get("TELEGRAM_BOT_TOKEN");
      if (botToken) {
        const { data: row } = await supabase
          .from("prayer_commitments")
          .select("telegram_link_code")
          .ilike("email", email)
          .maybeSingle();
        const me = await (await fetch(`https://api.telegram.org/bot${botToken}/getMe`)).json();
        if (row?.telegram_link_code && me?.result?.username) {
          telegramUrl = `https://t.me/${me.result.username}?start=${row.telegram_link_code}`;
        }
      }
    } catch (_) {
      telegramUrl = null;
    }

    return json({ ok: true, updated: !!already, telegram_url: telegramUrl });
  } catch (err) {
    console.error("prayer-signup error:", err);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
});

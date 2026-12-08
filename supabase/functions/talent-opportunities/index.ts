import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@2.0.0";

// Talent Pool opportunities.
//   { action: "respond", opportunity_id, token?, email?, interested }  (public)
//       Someone says "I'm interested" (or "Not for me") on an opportunity page.
//       The token comes from their match email; otherwise we find them by email.
//   { action: "notify", opportunity_id, matches: [{ talent_id, score }] }  (admin)
//       Emails each matched person a link to the opportunity page on the website.

const SITE = "https://www.thediscoverylagos.org";
const SENDER = "The Discovery Lagos <admin@thediscoverylagos.org>";
const MAX_PER_SEND = 50; // Resend allows 100 emails a day on our plan.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const UUID = /^[0-9a-f-]{36}$/i;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => ({}));
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const opportunityId = String(body.opportunity_id ?? "");
    if (!UUID.test(opportunityId)) return json({ error: "Unknown opportunity" }, 400);

    const { data: opp } = await supabase.from("talent_opportunities").select("*").eq("id", opportunityId).maybeSingle();
    if (!opp) return json({ error: "Unknown opportunity" }, 404);

    // ---- Public: interested / not for me ----
    if (body.action === "respond") {
      if (opp.status !== "open") return json({ error: "This opportunity is no longer open" }, 400);
      const interested = body.interested !== false;

      let match: { id: string; status: string } | null = null;
      let talentId: string | null = null;
      if (UUID.test(String(body.token ?? ""))) {
        const { data } = await supabase
          .from("talent_matches")
          .select("id, status, talent_id")
          .eq("token", String(body.token))
          .eq("opportunity_id", opportunityId)
          .maybeSingle();
        if (data) {
          match = data;
          talentId = data.talent_id as string;
        }
      }
      if (!talentId) {
        const email = String(body.email ?? "").trim().toLowerCase();
        if (!email) return json({ need_email: true });
        const { data: talent } = await supabase.from("talent_profiles").select("id").ilike("email", email).maybeSingle();
        if (!talent) return json({ need_profile: true });
        talentId = talent.id as string;
        const { data } = await supabase
          .from("talent_matches")
          .select("id, status")
          .eq("talent_id", talentId)
          .eq("opportunity_id", opportunityId)
          .maybeSingle();
        match = data;
      }

      // Don't move someone backwards once an admin has shortlisted or placed them.
      if (match && ["shortlisted", "placed"].includes(match.status)) return json({ ok: true, status: match.status });
      const now = new Date().toISOString();
      const change = interested
        ? { status: "interested", interested_at: now, updated_at: now }
        : { status: "declined", updated_at: now };
      if (match) {
        const { error } = await supabase.from("talent_matches").update(change).eq("id", match.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("talent_matches").insert({ opportunity_id: opportunityId, talent_id: talentId, ...change });
        if (error) throw error;
      }
      return json({ ok: true, status: change.status });
    }

    // ---- Admin: email the matches ----
    if (body.action === "notify") {
      const jwt = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
      const { data: userData } = await supabase.auth.getUser(jwt);
      if (!userData?.user) return json({ error: "Please sign in" }, 401);
      const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userData.user.id, _role: "admin" });
      if (!isAdmin) return json({ error: "Admins only" }, 403);
      if (opp.status !== "open") return json({ error: "Open the opportunity before notifying people" }, 400);

      const wanted = (Array.isArray(body.matches) ? body.matches : [])
        .filter((m: { talent_id?: unknown }) => UUID.test(String(m?.talent_id ?? "")))
        .slice(0, MAX_PER_SEND) as { talent_id: string; score?: number }[];
      if (wanted.length === 0) return json({ error: "Nobody selected" }, 400);

      const { data: people } = await supabase
        .from("talent_profiles")
        .select("id, email, full_name")
        .in("id", wanted.map((m) => m.talent_id));
      const resend = new Resend(Deno.env.get("RESEND_API_KEY")!);
      let sent = 0;
      let failed = 0;

      for (const m of wanted) {
        const person = (people ?? []).find((p) => p.id === m.talent_id);
        if (!person) continue;
        const { data: row, error } = await supabase
          .from("talent_matches")
          .upsert(
            { opportunity_id: opportunityId, talent_id: person.id, score: Math.round(Number(m.score) || 0) },
            { onConflict: "opportunity_id,talent_id", ignoreDuplicates: false },
          )
          .select("id, token, status")
          .single();
        if (error || !row) {
          failed++;
          continue;
        }
        const link = `${SITE}/talent-pool/opportunities/${opportunityId}?t=${row.token}`;
        const first = escapeHtml(String(person.full_name).split(/\s+/)[0]);
        const where = [opp.organisation, opp.work_mode, opp.location].filter(Boolean).map((s: string) => escapeHtml(s)).join(" · ");
        try {
          const { error: mailError } = await resend.emails.send({
            from: SENDER,
            to: [person.email],
            subject: `An opportunity that fits you: ${opp.title}`,
            html: `<p>Hello ${first},</p>
<p>From your Talent Pool profile, we think this could be a good fit for you:</p>
<p><strong>${escapeHtml(opp.title)}</strong><br>${escapeHtml(opp.opportunity_type)}${where ? `<br>${where}` : ""}</p>
<p><a href="${link}" style="display:inline-block;background:#5b3df5;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">See the details</a></p>
<p>If it interests you, press "I'm interested" on the page and we will take it from there.</p>
<p>Join the pool. Get discovered. Level up.<br>The Discovery Lagos</p>`,
          });
          if (mailError) throw mailError;
          const now = new Date().toISOString();
          await supabase
            .from("talent_matches")
            .update({ notified_at: now, updated_at: now, ...(row.status === "suggested" ? { status: "notified" } : {}) })
            .eq("id", row.id);
          sent++;
        } catch (mailError) {
          console.error("talent notify email failed:", mailError instanceof Error ? mailError.message : mailError);
          failed++;
        }
      }
      return json({ ok: true, sent, failed });
    }

    return json({ error: "Unknown action" }, 400);
  } catch (err) {
    console.error("talent-opportunities error:", err);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
});

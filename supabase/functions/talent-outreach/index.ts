import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@2.0.0";

// Talent Pool outreach. Callers: a signed-in admin, or the scheduler (x-cron-secret header).
//   { action: "stats" }                 -> how many can be invited / are due a refresh
//   { action: "invite", dry_run? }      -> invite the next batch of contacts who said yes to messages
//   { action: "refresh", dry_run? }     -> ask people whose profile is 6+ months old to confirm it

const SITE = "https://www.thediscoverylagos.org";
const SENDER = "The Discovery Lagos <admin@thediscoverylagos.org>";
const BATCH = 50; // Resend allows 100 emails a day on our plan.
const REFRESH_AFTER_DAYS = 182;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const firstName = (name: string | null) => escapeHtml((name ?? "").trim().split(/\s+/)[0] || "friend");

const banner = `<p><img src="${SITE}/og/talent-pool.jpg" alt="The Discovery Marketplace Talent Pool" width="560" style="max-width:100%;border-radius:12px"></p>`;
const button = (href: string, label: string) =>
  `<p><a href="${href}" style="display:inline-block;background:#5b3df5;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600">${label}</a></p>`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => ({}));
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const cronSecret = Deno.env.get("CRON_SECRET");
    const isScheduler = !!cronSecret && req.headers.get("x-cron-secret") === cronSecret;
    if (!isScheduler) {
      const jwt = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
      const { data: userData } = await supabase.auth.getUser(jwt);
      if (!userData?.user) return json({ error: "Please sign in" }, 401);
      const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userData.user.id, _role: "admin" });
      if (!isAdmin) return json({ error: "Admins only" }, 403);
    }
    const dryRun = body.dry_run === true;
    const cutoff = new Date(Date.now() - REFRESH_AFTER_DAYS * 86400000).toISOString();

    const dueForRefresh = async () => {
      const { data, error } = await supabase
        .from("talent_profiles")
        .select("id, email, full_name, refresh_token, confirmed_at, refresh_sent_at")
        .lt("confirmed_at", cutoff)
        .neq("status", "archived");
      if (error) throw error;
      // Only one reminder per stale period: skip anyone already asked since they last confirmed.
      return (data ?? []).filter((p) => !p.refresh_sent_at || p.refresh_sent_at < p.confirmed_at);
    };

    if (body.action === "stats") {
      const [{ data: candidates, error }, due, { count: invited }] = await Promise.all([
        supabase.rpc("talent_invite_candidates"),
        dueForRefresh(),
        supabase.from("talent_invites").select("email", { count: "exact", head: true }),
      ]);
      if (error) throw error;
      return json({ can_invite: (candidates ?? []).length, invited: invited ?? 0, due_refresh: due.length });
    }

    const resend = new Resend(Deno.env.get("RESEND_API_KEY")!);

    if (body.action === "invite") {
      const { data: candidates, error } = await supabase.rpc("talent_invite_candidates");
      if (error) throw error;
      const batch = ((candidates ?? []) as { email: string; name: string | null }[]).slice(0, BATCH);
      if (dryRun) return json({ ok: true, dry_run: true, would_send: batch.length, remaining: (candidates ?? []).length });

      let sent = 0;
      let failed = 0;
      for (const c of batch) {
        try {
          const { error: mailError } = await resend.emails.send({
            from: SENDER,
            to: [c.email],
            subject: "Join The Discovery Marketplace Talent Pool",
            html: `${banner}
<p>Hello ${firstName(c.name)},</p>
<p>Jobs, consulting gigs, collaborations and mentoring opportunities keep coming our way, and we want to connect them to the gifted people in our community. That includes you.</p>
<p>Tell us what you do and what you are looking for. It takes about 3 minutes, and when something fits your profile we will email you first.</p>
${button(`${SITE}/talent-pool`, "Join the Talent Pool")}
<p>Join the pool. Get discovered. Level up.<br>The Discovery Lagos</p>`,
          });
          if (mailError) throw mailError;
          await supabase.from("talent_invites").insert({ email: c.email });
          sent++;
        } catch (mailError) {
          console.error("talent invite failed:", mailError instanceof Error ? mailError.message : mailError);
          failed++;
        }
      }
      return json({ ok: true, sent, failed, remaining: (candidates ?? []).length - sent });
    }

    if (body.action === "refresh") {
      const due = await dueForRefresh();
      const batch = due.slice(0, BATCH);
      if (dryRun) return json({ ok: true, dry_run: true, would_send: batch.length, remaining: due.length });

      let sent = 0;
      let failed = 0;
      for (const p of batch) {
        try {
          const { error: mailError } = await resend.emails.send({
            from: SENDER,
            to: [p.email],
            subject: "Is your Talent Pool profile still you?",
            html: `<p>Hello ${firstName(p.full_name)},</p>
<p>It has been about six months since you updated your Talent Pool profile. New skills, a new role, or different things you're open to? A quick check keeps the right opportunities coming to you.</p>
<p>Your answers are already filled in. Change what is new and press save, or just press save if nothing has changed.</p>
${button(`${SITE}/talent-pool?r=${p.refresh_token}`, "Check my profile")}
<p>Profiles that are kept up to date are matched first.</p>
<p>The Discovery Lagos</p>`,
          });
          if (mailError) throw mailError;
          await supabase.from("talent_profiles").update({ refresh_sent_at: new Date().toISOString() }).eq("id", p.id);
          sent++;
        } catch (mailError) {
          console.error("talent refresh email failed:", mailError instanceof Error ? mailError.message : mailError);
          failed++;
        }
      }
      return json({ ok: true, sent, failed, remaining: due.length - sent });
    }

    return json({ error: "Unknown action" }, 400);
  } catch (err) {
    console.error("talent-outreach error:", err);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
});

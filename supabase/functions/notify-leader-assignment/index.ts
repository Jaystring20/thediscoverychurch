import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@2.0.0";

// Emails a leader when an admin assigns them people to follow up.
// Called by the admin dashboard with the admin's session. One email covers
// every case in the call, so assigning five people sends one email.
// Body: { leader_id, case_ids: string[] }
//   or  { test_to, sample?: number } to send a sample (no leader, nothing logged)

const SITE = "https://www.thediscoverylagos.org";
const SENDER = "The Discovery Lagos <admin@thediscoverylagos.org>";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const dayLabel = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    timeZone: "Africa/Lagos",
    weekday: "long",
    day: "numeric",
    month: "long",
  });

interface Person {
  name: string;
  firstVisit: string;
}

function renderEmail(leaderFirstName: string, people: Person[], leaderUrl: string): { subject: string; html: string } {
  const greeting = escapeHtml(leaderFirstName || "leader");
  const button = `<p><a href="${leaderUrl}" style="display:inline-block;background:#6B21A8;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;">Open my leader page</a></p>`;
  const footer = `<p style="font-size:12px;color:#666;">This link is private to you, so please don't forward it. It works for 30 days.</p>`;

  if (people.length === 1) {
    const p = people[0];
    return {
      subject: `You've been asked to follow up with ${p.name}`,
      html: `
<p>Hello ${greeting},</p>
<p>You've been asked to follow up with <strong>${escapeHtml(p.name)}</strong>, who first visited The Discovery Lagos on ${dayLabel(p.firstVisit)}.</p>
<p>A short, warm call or message in the next few days makes a big difference to someone new. You'll find their phone number and a button to mark them done on your private leader page:</p>
${button}
<p>When you've spoken with them, tap <strong>Done</strong> so we know they've been looked after.</p>
<p>Thank you for caring for people this way.</p>
<p>With love,<br>The Discovery Lagos</p>
${footer}`,
    };
  }

  const items = people
    .map((p) => `<li><strong>${escapeHtml(p.name)}</strong>, first visited ${dayLabel(p.firstVisit)}</li>`)
    .join("");
  return {
    subject: `You've been asked to follow up with ${people.length} people`,
    html: `
<p>Hello ${greeting},</p>
<p>You've been asked to follow up with ${people.length} people who recently visited The Discovery Lagos:</p>
<ul>${items}</ul>
<p>A short, warm call or message in the next few days makes a big difference to someone new. You'll find their phone numbers and a button to mark each one done on your private leader page:</p>
${button}
<p>When you've spoken with someone, tap <strong>Done</strong> so we know they've been looked after.</p>
<p>Thank you for caring for people this way.</p>
<p>With love,<br>The Discovery Lagos</p>
${footer}`,
  };
}

// A private link to the leader page. Only the hash is stored. Expires in 30 days.
async function createLeaderLink(supabase: ReturnType<typeof createClient>, profileId: string): Promise<string | null> {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const token = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  const tokenHash = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  const { error } = await supabase.from("leader_access_tokens").insert({ profile_id: profileId, token_hash: tokenHash });
  if (error) {
    console.error("Could not create leader link:", error);
    return null;
  }
  return `${SITE}/leader/${token}`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Admins only.
    const jwt = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
    const { data: userData } = await supabase.auth.getUser(jwt);
    if (!userData.user) return json({ error: "Sign in required" }, 401);
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userData.user.id, _role: "admin" });
    if (!isAdmin) return json({ error: "Admins only" }, 403);

    const body = await req.json().catch(() => ({}));
    const resend = new Resend(Deno.env.get("RESEND_API_KEY")!);

    // Sample send: shows the email with made-up people, to the address typed in.
    if (typeof body.test_to === "string" && body.test_to.trim()) {
      const many = Number(body.sample) > 1;
      const samples: Person[] = many
        ? [
            { name: "Sample Person", firstVisit: new Date(Date.now() - 4 * 86400_000).toISOString() },
            { name: "Another Sample", firstVisit: new Date(Date.now() - 4 * 86400_000).toISOString() },
          ]
        : [{ name: "Sample Person", firstVisit: new Date(Date.now() - 4 * 86400_000).toISOString() }];
      const { subject, html } = renderEmail("Friend", samples, `${SITE}/leader/sample-link-only`);
      const sent = await resend.emails.send({
        from: SENDER,
        to: [body.test_to.trim()],
        subject: `[Sample] ${subject}`,
        html,
      });
      return json({ sent: true, test: true, provider_id: sent.data?.id ?? null });
    }

    const leaderId: string = body.leader_id;
    const caseIds: string[] = Array.isArray(body.case_ids) ? body.case_ids : [];
    if (!leaderId || caseIds.length === 0) return json({ error: "leader_id and case_ids are required" }, 400);

    const { data: leader } = await supabase.from("profiles").select("full_name, email").eq("id", leaderId).maybeSingle();
    if (!leader) return json({ error: "Leader not found" }, 404);
    if (!leader.email) return json({ error: "This leader has no email address" }, 400);

    const { data: cases } = await supabase
      .from("follow_up_cases")
      .select("id, created_at, visitor_id, profiles(full_name), visitors(full_name)")
      .in("id", caseIds)
      .eq("assigned_to", leaderId)
      .eq("status", "open");
    if (!cases || cases.length === 0) return json({ error: "No matching open cases for this leader" }, 404);

    // First visit date for visitors comes from their earliest check-in.
    const visitorIds = cases.map((c) => c.visitor_id).filter((v): v is string => !!v);
    const firstVisit = new Map<string, string>();
    if (visitorIds.length > 0) {
      const { data: visits } = await supabase
        .from("attendance")
        .select("visitor_id, checked_in_at")
        .in("visitor_id", visitorIds)
        .order("checked_in_at", { ascending: true });
      for (const v of visits ?? []) {
        if (v.visitor_id && !firstVisit.has(v.visitor_id)) firstVisit.set(v.visitor_id, v.checked_in_at);
      }
    }

    const people: Person[] = cases.map((c) => {
      const profile = c.profiles as { full_name: string | null } | null;
      const visitor = c.visitors as { full_name: string | null } | null;
      return {
        name: profile?.full_name ?? visitor?.full_name ?? "a new visitor",
        firstVisit: (c.visitor_id && firstVisit.get(c.visitor_id)) || c.created_at,
      };
    });

    // The same set of cases is never emailed twice to the same leader.
    const key = `assignment_notice:${[...caseIds].sort().join(",")}:${leaderId}`;
    const { data: logRow, error: logError } = await supabase
      .from("message_log")
      .insert({
        idempotency_key: key,
        profile_id: leaderId,
        template_key: "assignment_notice",
        to_address: leader.email,
        status: "queued",
        created_by: userData.user.id,
      })
      .select("id")
      .single();
    if (logError || !logRow) return json({ ok: true, skipped: "Already sent for these people" });

    const leaderUrl = await createLeaderLink(supabase, leaderId);
    if (!leaderUrl) {
      await supabase.from("message_log").update({ status: "failed", reason: "Could not create leader link" }).eq("id", logRow.id);
      return json({ error: "Could not create the leader link" }, 500);
    }

    const firstName = (leader.full_name ?? "").trim().split(/\s+/)[0] ?? "";
    const { subject, html } = renderEmail(firstName, people, leaderUrl);

    try {
      const sent = await resend.emails.send({ from: SENDER, to: [leader.email], subject, html });
      await supabase
        .from("message_log")
        .update({ status: "sent", provider_id: sent.data?.id ?? null, sent_at: new Date().toISOString() })
        .eq("id", logRow.id);
      return json({ sent: true, to: leader.email, people: people.length });
    } catch (sendError) {
      const reason = sendError instanceof Error ? sendError.message : "Send failed";
      await supabase.from("message_log").update({ status: "failed", reason }).eq("id", logRow.id);
      return json({ error: "The email could not be sent" }, 502);
    }
  } catch (err) {
    console.error("notify-leader-assignment error:", err);
    return json({ error: "Something went wrong" }, 500);
  }
});

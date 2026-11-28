import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@2.0.0";

// Email reminders for the 21 Days Fasting & Prayer.
//   remind  - about 7:30 pm Lagos: a reminder for tonight's session to everyone who chose
//             email, agreed to reminders, and can join that night
//   missed  - about 8:00 am Lagos: one gentle message to someone who has joined before but
//             missed the last two nights they could join
//   sample  - an admin sends a sample of either email to their own address
// Callers: the scheduler (x-cron-secret header) or a signed-in admin.
// Body: { action, dry_run?, test_to?, kind?: "reminder" | "missed" }

const SITE = "https://www.thediscoverylagos.org";
const SENDER = "The Discovery Lagos <admin@thediscoverylagos.org>";
const TELEGRAM_URL = "https://t.me/TheDiscoverySound";
const DAILY_EMAIL_BUDGET = 95; // the email plan allows 100 a day; keep a margin
const LAGOS_OFFSET_HOURS = 1;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const firstNameOf = (full: string) => (full.trim().split(/\s+/)[0] || "friend").slice(0, 40);

// Weekday (0 = Sunday) and calendar date in Lagos for an instant.
const lagosShift = (d: Date) => new Date(d.getTime() + LAGOS_OFFSET_HOURS * 3600_000);
const lagosWeekday = (d: Date) => lagosShift(d).getUTCDay();
const lagosDateKey = (d: Date) => lagosShift(d).toISOString().slice(0, 10);
const lagosHour = (d: Date) => lagosShift(d).getUTCHours();

const timeLabel = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", { timeZone: "Africa/Lagos", hour: "numeric", minute: "2-digit", hour12: true });

const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function randomToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

const button = (href: string, label: string) =>
  `<p><a href="${href}" style="display:inline-block;background:#6B21A8;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;">${label}</a></p>`;

function reminderEmail(p: {
  name: string;
  dayNumber: string;
  time: string;
  weekday: string;
  checkInUrl: string;
  unsubscribeUrl: string;
}) {
  return {
    subject: `Tonight: Fasting & Prayer, Day ${p.dayNumber} of 21, at ${p.time}`,
    html: `
<p>Hello ${escapeHtml(p.name)},</p>
<p>Tonight is <strong>Day ${p.dayNumber} of 21</strong> of our Fasting &amp; Prayer: <em>Endued With Power</em>.</p>
<p>The session is at <strong>${p.time}</strong>, Lagos time, on Telegram.</p>
${button(TELEGRAM_URL, "Join on Telegram")}
<p>When it starts, tap the button below so we know you joined:</p>
${button(p.checkInUrl, "I'm joining tonight")}
<p>You are not alone in this. We are praying with you.</p>
<p>With love,<br>The Discovery Lagos</p>
<p style="font-size:12px;color:#666;">You are getting this because you said you can join on ${p.weekday}s. If you would like to stop these reminders, <a href="${p.unsubscribeUrl}">stop them here</a>.</p>`,
  };
}

function missedEmail(p: { name: string; when: string; time: string; unsubscribeUrl: string }) {
  return {
    subject: `We missed you, ${p.name}`,
    html: `
<p>Hello ${escapeHtml(p.name)},</p>
<p>We noticed you have not been able to join the last two nights. No pressure. Life gets full, and this is a journey, not a test.</p>
<p>If you can join ${p.when}, we would love to have you. The session is at ${p.time} on Telegram.</p>
${button(TELEGRAM_URL, "Join on Telegram")}
<p>If there is something you would like us to pray with you about, just reply to this email.</p>
<p>With love,<br>The Discovery Lagos</p>
<p style="font-size:12px;color:#666;">If you would like to stop these messages, <a href="${p.unsubscribeUrl}">stop them here</a>.</p>`,
  };
}

interface Commitment {
  id: string;
  profile_id: string | null;
  visitor_id: string | null;
  full_name: string;
  email: string;
  available_days: number[];
}

interface Night {
  id: string;
  title: string;
  starts_at: string;
  ends_at: string;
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

    // The scheduler (shared secret) or a signed-in admin.
    const cronSecret = Deno.env.get("CRON_SECRET");
    const isScheduler = !!cronSecret && req.headers.get("x-cron-secret") === cronSecret;
    let actorId: string | null = null;
    if (!isScheduler) {
      const jwt = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
      const { data: userData } = await supabase.auth.getUser(jwt);
      if (!userData.user) return json({ error: "Sign in required" }, 401);
      const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userData.user.id, _role: "admin" });
      if (!isAdmin) return json({ error: "Admins only" }, 403);
      actorId = userData.user.id;
    }

    const body = await req.json().catch(() => ({}));
    const action: string = body.action;
    const dryRun = body.dry_run === true;
    const resend = new Resend(Deno.env.get("RESEND_API_KEY")!);
    const now = new Date();

    // A sample of either email, sent to the address the admin typed in.
    if (action === "sample") {
      const to = String(body.test_to ?? "").trim();
      if (!to.includes("@")) return json({ error: "test_to is required" }, 400);
      const sample =
        body.kind === "missed"
          ? missedEmail({ name: "Friend", when: "tonight", time: "8:00 pm", unsubscribeUrl: `${SITE}/unsubscribe/sample-link-only` })
          : reminderEmail({
              name: "Friend",
              dayNumber: "3",
              time: "8:00 pm",
              weekday: "Wednesday",
              checkInUrl: `${SITE}/21-days`,
              unsubscribeUrl: `${SITE}/unsubscribe/sample-link-only`,
            });
      const sent = await resend.emails.send({ from: SENDER, to: [to], subject: `[Sample] ${sample.subject}`, html: sample.html });
      return json({ action, sent: true, provider_id: sent.data?.id ?? null });
    }

    if (action !== "remind" && action !== "missed") {
      return json({ error: "action must be 'remind', 'missed' or 'sample'" }, 400);
    }

    // How many emails are left in today's budget (the plan allows 100 a day).
    const startOfDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString();
    const { count: sentToday } = await supabase
      .from("message_log")
      .select("id", { count: "exact", head: true })
      .eq("status", "sent")
      .gte("sent_at", startOfDay);
    let budget = Math.max(0, DAILY_EMAIL_BUDGET - (sentToday ?? 0));

    // Everyone who chose email, agreed to reminders and is active.
    const { data: pool } = await supabase
      .from("prayer_commitments")
      .select("id, profile_id, visitor_id, full_name, email, available_days")
      .eq("reminder_channel", "email")
      .eq("consent", true)
      .eq("status", "active");
    let people = (pool ?? []) as Commitment[];

    // Drop anyone who has unsubscribed.
    const visitorIds = people.map((p) => p.visitor_id).filter((v): v is string => !!v);
    const profileIds = people.map((p) => p.profile_id).filter((v): v is string => !!v);
    const unsubscribedVisitors = new Set<string>();
    const unsubscribedProfiles = new Set<string>();
    if (visitorIds.length > 0) {
      const { data } = await supabase.from("visitors").select("id").in("id", visitorIds).eq("status", "unsubscribed");
      for (const v of data ?? []) unsubscribedVisitors.add(v.id as string);
    }
    if (profileIds.length > 0) {
      const { data } = await supabase
        .from("message_preferences")
        .select("profile_id")
        .in("profile_id", profileIds)
        .eq("channel", "email")
        .eq("consent_source", "unsubscribed");
      for (const v of data ?? []) unsubscribedProfiles.add(v.profile_id as string);
    }
    people = people.filter(
      (p) => !(p.visitor_id && unsubscribedVisitors.has(p.visitor_id)) && !(p.profile_id && unsubscribedProfiles.has(p.profile_id)),
    );

    // Builds the unsubscribe link for one person.
    const unsubscribeLink = async (p: Commitment) => {
      const token = randomToken();
      await supabase.from("consent_tokens").insert({
        token_hash: await sha256Hex(token),
        purpose: "unsubscribe",
        profile_id: p.profile_id,
        visitor_id: p.visitor_id,
      });
      return `${SITE}/unsubscribe/${token}`;
    };

    const results: { name: string; status: string; reason?: string }[] = [];

    const sendOne = async (
      p: Commitment,
      key: string,
      templateKey: string,
      render: (unsubscribeUrl: string) => { subject: string; html: string },
    ) => {
      if (budget <= 0) {
        results.push({ name: p.full_name, status: "skipped", reason: "Daily email limit reached" });
        return;
      }
      if (dryRun) {
        results.push({ name: p.full_name, status: "would_send" });
        return;
      }
      const { data: logRow, error: logError } = await supabase
        .from("message_log")
        .insert({
          idempotency_key: key,
          profile_id: p.profile_id,
          visitor_id: p.visitor_id,
          template_key: templateKey,
          to_address: p.email,
          status: "queued",
          created_by: actorId,
        })
        .select("id")
        .single();
      if (logError || !logRow) {
        results.push({ name: p.full_name, status: "skipped", reason: "Already sent" });
        return;
      }
      try {
        const email = render(await unsubscribeLink(p));
        const sent = await resend.emails.send({ from: SENDER, to: [p.email], subject: email.subject, html: email.html });
        await supabase
          .from("message_log")
          .update({ status: "sent", provider_id: sent.data?.id ?? null, sent_at: new Date().toISOString() })
          .eq("id", logRow.id);
        results.push({ name: p.full_name, status: "sent" });
        budget -= 1;
      } catch (sendError) {
        const reason = sendError instanceof Error ? sendError.message : "Send failed";
        await supabase.from("message_log").update({ status: "failed", reason }).eq("id", logRow.id);
        results.push({ name: p.full_name, status: "failed", reason });
      }
      await delay(600);
    };

    const summary = () => {
      const count = (s: string) => results.filter((r) => r.status === s).length;
      return { sent: count("sent"), failed: count("failed"), skipped: count("skipped"), would_send: count("would_send") };
    };

    // ---- The nightly reminder ----
    if (action === "remind") {
      // Tonight's session: one that starts within the next three hours or is under way.
      const { data: soon } = await supabase
        .from("services")
        .select("id, title, starts_at, ends_at")
        .like("title", "Fasting & Prayer%")
        .gte("ends_at", now.toISOString())
        .lte("starts_at", new Date(now.getTime() + 3 * 3600_000).toISOString())
        .order("starts_at", { ascending: true })
        .limit(1);
      const night = ((soon ?? []) as Night[])[0];
      if (!night) return json({ action, dry_run: dryRun, skipped: "No prayer session in the next three hours" });

      const weekday = lagosWeekday(new Date(night.starts_at));
      const dayNumber = night.title.match(/Day (\d+)/)?.[1] ?? "";
      const tonight = people.filter((p) => p.available_days.includes(weekday));

      for (const p of tonight) {
        await sendOne(p, `prayer_reminder:${night.id}:${p.id}`, "prayer_reminder", (unsubscribeUrl) =>
          reminderEmail({
            name: firstNameOf(p.full_name),
            dayNumber,
            time: timeLabel(night.starts_at),
            weekday: WEEKDAY_NAMES[weekday],
            checkInUrl: `${SITE}/check-in/${night.id}`,
            unsubscribeUrl,
          }),
        );
      }
      return json({ action, dry_run: dryRun, night: night.title, eligible: tonight.length, summary: summary(), results });
    }

    // ---- The gentle follow-up (once per person) ----
    const hour = lagosHour(now);
    if (hour < 6 || hour >= 14) {
      return json({ action, dry_run: dryRun, skipped: "Follow-ups only go out between 6:00 am and 2:00 pm Lagos time" });
    }

    const { data: past } = await supabase
      .from("services")
      .select("id, title, starts_at, ends_at")
      .like("title", "Fasting & Prayer%")
      .lt("ends_at", now.toISOString())
      .order("starts_at", { ascending: false })
      .limit(21);
    const completed = (past ?? []) as Night[];
    if (completed.length < 2) return json({ action, dry_run: dryRun, skipped: "Fewer than two nights have finished" });

    const { data: attendanceRows } = await supabase
      .from("attendance")
      .select("service_id, profile_id, visitor_id")
      .in("service_id", completed.map((n) => n.id));
    const attendedKeys = new Set<string>();
    for (const a of attendanceRows ?? []) {
      if (a.profile_id) attendedKeys.add(`${a.service_id}:p:${a.profile_id}`);
      if (a.visitor_id) attendedKeys.add(`${a.service_id}:v:${a.visitor_id}`);
    }
    const attended = (n: Night, p: Commitment) =>
      (p.profile_id && attendedKeys.has(`${n.id}:p:${p.profile_id}`)) ||
      (p.visitor_id && attendedKeys.has(`${n.id}:v:${p.visitor_id}`));

    // The next session, for the "join us" line.
    const { data: upcoming } = await supabase
      .from("services")
      .select("id, title, starts_at, ends_at")
      .like("title", "Fasting & Prayer%")
      .gt("starts_at", now.toISOString())
      .order("starts_at", { ascending: true })
      .limit(1);
    const next = ((upcoming ?? []) as Night[])[0];
    if (!next) return json({ action, dry_run: dryRun, skipped: "No more prayer sessions" });
    const nextDate = new Date(next.starts_at);
    const when = lagosDateKey(nextDate) === lagosDateKey(now) ? "tonight" : `on ${WEEKDAY_NAMES[lagosWeekday(nextDate)]}`;

    const quiet: Commitment[] = [];
    for (const p of people) {
      // The last two nights this person said they could join.
      const theirNights = completed.filter((n) => p.available_days.includes(lagosWeekday(new Date(n.starts_at)))).slice(0, 2);
      if (theirNights.length < 2) continue;
      if (theirNights.some((n) => attended(n, p))) continue;
      // Only people who have joined at least once before.
      if (!completed.some((n) => attended(n, p))) continue;
      quiet.push(p);
    }

    for (const p of quiet) {
      await sendOne(p, `prayer_missed:${p.id}`, "prayer_missed", (unsubscribeUrl) =>
        missedEmail({ name: firstNameOf(p.full_name), when, time: timeLabel(next.starts_at), unsubscribeUrl }),
      );
    }
    return json({ action, dry_run: dryRun, eligible: quiet.length, summary: summary(), results });
  } catch (err) {
    console.error("prayer-reminders error:", err);
    return json({ error: "Something went wrong" }, 500);
  }
});

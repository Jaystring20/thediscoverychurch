import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@2.0.0";
import qrcode from "https://esm.sh/qrcode-generator@1.4.4";

// Called by pg_cron, not by users. It creates the week's recurring services and
// emails the check-in QR code to every leader. Actions:
//   create - 7:00 am Lagos: create today's services and send the QR email
//   remind - 1:00 pm Lagos: send the reminder with the same QR code
// Body options: { action, dry_run?, test_to? }
//   dry_run: report what would happen, change nothing
//   test_to: send the QR email to this one address only, and log nothing

const SITE = "https://www.thediscoverylagos.org";
const SENDER = "The Discovery Lagos <admin@thediscoverylagos.org>";
const LAGOS_OFFSET_HOURS = 1; // Lagos is UTC+1 all year, no daylight saving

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

// Lagos calendar date (year, month, day, weekday) for right now.
function lagosToday() {
  const shifted = new Date(Date.now() + LAGOS_OFFSET_HOURS * 3600_000);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
    weekday: shifted.getUTCDay(),
  };
}

// The instant a Lagos local hour on a given Lagos date happens.
function lagosInstant(year: number, month: number, day: number, hour: number) {
  return new Date(Date.UTC(year, month, day, hour - LAGOS_OFFSET_HOURS));
}

const lagosLabel = (d: Date, withTime = true) =>
  d.toLocaleString("en-GB", {
    timeZone: "Africa/Lagos",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
  });

function qrSvg(url: string): string {
  const qr = qrcode(0, "M");
  qr.addData(url);
  qr.make();
  return qr.createSvgTag({ cellSize: 10, margin: 4, scalable: true });
}

function emailHtml(kind: "qr_created" | "qr_reminder", title: string, startsAt: Date, checkInUrl: string, name: string) {
  const when = lagosLabel(startsAt);
  const intro =
    kind === "qr_created"
      ? `The check-in QR code for <strong>${title}</strong> on ${when} is ready. It is attached to this email as an image you can download and print or show on screen.`
      : `Reminder: <strong>${title}</strong> starts at ${when}. The check-in QR code is attached again, so you can download it before the service.`;
  return `
<p>Hello ${name || "leader"},</p>
<p>${intro}</p>
<p>Check-in link: <a href="${checkInUrl}">${checkInUrl}</a></p>
<p>The code is unique to this service, so please use the one sent for this Sunday and not an older one.</p>
<p>With love,<br>The Discovery Lagos</p>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Only the scheduler (which knows the shared secret) may run this.
    const expected = Deno.env.get("CRON_SECRET");
    if (!expected || req.headers.get("x-cron-secret") !== expected) {
      return json({ error: "Not allowed" }, 401);
    }

    const body = await req.json().catch(() => ({}));
    const action: string = body.action;
    if (action !== "create" && action !== "remind") {
      return json({ error: "action must be 'create' or 'remind'" }, 400);
    }
    const dryRun: boolean = body.dry_run === true;
    const testTo: string | undefined = body.test_to?.trim();
    const kind = action === "create" ? "qr_created" : "qr_reminder";

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    const resend = new Resend(Deno.env.get("RESEND_API_KEY")!);

    const today = lagosToday();
    const { data: rules, error: rulesError } = await supabase
      .from("recurring_services")
      .select("id, branch_id, title, service_type, weekday, start_hour, duration_hours")
      .eq("is_active", true)
      .eq("weekday", today.weekday);
    if (rulesError) throw rulesError;

    // Leaders are everyone with the leader role.
    const { data: leaderRoles } = await supabase.from("user_roles").select("user_id").eq("role", "leader");
    const leaderIds = (leaderRoles ?? []).map((r) => r.user_id);
    const { data: leaderProfiles } = leaderIds.length
      ? await supabase.from("profiles").select("id, full_name, email").in("id", leaderIds)
      : { data: [] as { id: string; full_name: string | null; email: string | null }[] };

    const report: Record<string, unknown>[] = [];

    for (const rule of rules ?? []) {
      const startsAt = lagosInstant(today.year, today.month, today.day, rule.start_hour);
      const endsAt = new Date(startsAt.getTime() + rule.duration_hours * 3600_000);

      // Find the service for this rule and time, or create it (create action only).
      const { data: existing } = await supabase
        .from("services")
        .select("id, title, starts_at")
        .eq("branch_id", rule.branch_id)
        .eq("starts_at", startsAt.toISOString())
        .maybeSingle();

      let service = existing;
      let serviceCreated = false;
      if (!service && action === "create" && !dryRun) {
        const { data: created, error: createError } = await supabase
          .from("services")
          .insert({
            title: rule.title,
            service_type: rule.service_type,
            branch_id: rule.branch_id,
            starts_at: startsAt.toISOString(),
            ends_at: endsAt.toISOString(),
          })
          .select("id, title, starts_at")
          .single();
        if (createError) throw createError;
        service = created;
        serviceCreated = true;
      }

      if (!service) {
        report.push({
          rule: rule.title,
          starts_at: startsAt.toISOString(),
          status: action === "create" && dryRun ? "would_create_service" : "no_service_found",
        });
        continue;
      }

      const checkInUrl = `${SITE}/check-in/${service.id}`;
      const svg = qrSvg(checkInUrl);
      const attachment = { filename: "check-in-qr.svg", content: btoa(svg) };
      const subject =
        kind === "qr_created"
          ? `Check-in QR code: ${rule.title}, ${lagosLabel(startsAt, false)}`
          : `Reminder: ${rule.title} starts at 2pm, check-in QR attached`;

      // Who gets the email this run.
      let recipients: { id: string | null; name: string; email: string | null; alreadySent: boolean }[];
      if (testTo) {
        recipients = [{ id: null, name: "Test", email: testTo, alreadySent: false }];
      } else {
        const { data: logged } = await supabase
          .from("service_notifications")
          .select("recipient_profile_id")
          .eq("service_id", service.id)
          .eq("kind", kind)
          .eq("status", "sent");
        const sentTo = new Set((logged ?? []).map((l) => l.recipient_profile_id));
        recipients = (leaderProfiles ?? []).map((p) => ({
          id: p.id,
          name: p.full_name ?? "",
          email: p.email,
          alreadySent: sentTo.has(p.id),
        }));
      }

      const sendResults: { name: string; status: string; reason?: string }[] = [];
      for (const r of recipients) {
        if (r.alreadySent) {
          sendResults.push({ name: r.name, status: "skipped", reason: "Already sent" });
          continue;
        }
        if (!r.email) {
          sendResults.push({ name: r.name, status: "skipped", reason: "No email address" });
          if (!dryRun && !testTo) {
            await supabase.from("service_notifications").upsert(
              { service_id: service.id, kind, recipient_profile_id: r.id, to_address: null, status: "skipped", reason: "No email address" },
              { onConflict: "service_id,kind,recipient_profile_id" }
            );
          }
          continue;
        }
        if (dryRun) {
          sendResults.push({ name: r.name, status: "would_send" });
          continue;
        }

        try {
          const sent = await resend.emails.send({
            from: SENDER,
            to: [r.email],
            subject,
            html: emailHtml(kind, rule.title, startsAt, checkInUrl, r.name),
            attachments: [attachment],
          });
          sendResults.push({ name: r.name, status: "sent" });
          if (!testTo) {
            await supabase.from("service_notifications").upsert(
              { service_id: service.id, kind, recipient_profile_id: r.id, to_address: r.email, status: "sent", provider_id: sent.data?.id ?? null },
              { onConflict: "service_id,kind,recipient_profile_id" }
            );
          }
        } catch (sendError) {
          const reason = sendError instanceof Error ? sendError.message : "Send failed";
          sendResults.push({ name: r.name, status: "failed", reason });
          if (!testTo) {
            await supabase.from("service_notifications").upsert(
              { service_id: service.id, kind, recipient_profile_id: r.id, to_address: r.email, status: "failed", reason },
              { onConflict: "service_id,kind,recipient_profile_id" }
            );
          }
        }
        await delay(600);
      }

      report.push({
        rule: rule.title,
        service_id: service.id,
        service_created: serviceCreated,
        starts_at: startsAt.toISOString(),
        check_in_url: checkInUrl,
        emails: sendResults,
      });
    }

    return json({
      action,
      dry_run: dryRun,
      test: !!testTo,
      lagos_date: `${today.year}-${String(today.month + 1).padStart(2, "0")}-${String(today.day).padStart(2, "0")}`,
      rules_matched: (rules ?? []).length,
      leaders_found: (leaderProfiles ?? []).length,
      report,
    });
  } catch (err) {
    console.error("sunday-service-automation error:", err);
    return json({ error: "Something went wrong" }, 500);
  }
});

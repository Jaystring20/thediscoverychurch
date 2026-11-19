import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@2.0.0";
import qrcode from "https://esm.sh/qrcode-generator@1.4.4";

// Two callers:
//   1. The scheduler (GitHub Actions), sends the shared x-cron-secret header:
//      create - 7:00 am Lagos: create today's services and send the QR email to leaders
//      remind - 1:00 pm Lagos: send the reminder with the same QR code to leaders
//   2. The admin dashboard, sends the admin's session token:
//      manual - send the QR email for one service to one person (profile_id)
// Body options: { action, dry_run?, test_to?, service_id?, profile_id? }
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

// Builds a PNG of the QR code with no extra libraries: the pixels are written
// straight into the PNG format and compressed with the built-in zlib stream.
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of data) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

async function qrPng(url: string, scale = 10, margin = 4): Promise<Uint8Array> {
  const qr = qrcode(0, "M");
  qr.addData(url);
  qr.make();
  const modules = qr.getModuleCount();
  const size = (modules + margin * 2) * scale;

  // One filter byte per row, then one grey byte per pixel (0 = black, 255 = white).
  const raw = new Uint8Array(size * (size + 1));
  for (let y = 0; y < size; y++) {
    const my = Math.floor(y / scale) - margin;
    for (let x = 0; x < size; x++) {
      const mx = Math.floor(x / scale) - margin;
      const dark = mx >= 0 && my >= 0 && mx < modules && my < modules && qr.isDark(my, mx);
      raw[y * (size + 1) + 1 + x] = dark ? 0 : 255;
    }
  }
  const compressed = new Uint8Array(
    await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer()
  );

  const header = new Uint8Array(13);
  const hv = new DataView(header.buffer);
  hv.setUint32(0, size);
  hv.setUint32(4, size);
  header[8] = 8; // bit depth
  header[9] = 0; // greyscale
  // compression, filter and interlace methods stay 0

  const parts = [
    Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk("IHDR", header),
    pngChunk("IDAT", compressed),
    pngChunk("IEND", new Uint8Array(0)),
  ];
  const png = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let offset = 0;
  for (const p of parts) {
    png.set(p, offset);
    offset += p.length;
  }
  return png;
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

type Kind = "qr_created" | "qr_reminder" | "manual";

function emailHtml(kind: Kind, title: string, startsAt: Date, checkInUrl: string, name: string, leaderUrl?: string) {
  const when = lagosLabel(startsAt);
  const intro =
    kind === "qr_reminder"
      ? `Reminder: <strong>${title}</strong> starts at ${when}. The check-in QR code is attached again, so you can download it before the service.`
      : `The check-in QR code for <strong>${title}</strong> on ${when} is ready. It is attached to this email as an image you can download and print or show on screen.`;
  return `
<p>Hello ${name || "leader"},</p>
<p>${intro}</p>
<p>Check-in link: <a href="${checkInUrl}">${checkInUrl}</a></p>
<p>The code is unique to this service, so please use the one sent for this Sunday and not an older one.</p>${
    leaderUrl
      ? `
<p><a href="${leaderUrl}" style="display:inline-block;background:#6B21A8;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;">Open my leader page</a></p>
<p style="font-size:13px;color:#555;">Your private page shows the QR code, how many people have checked in, and the people assigned to you. No sign-in needed. Please do not forward this link. It works for 30 days.</p>`
      : ""
  }
<p>With love,<br>The Discovery Lagos</p>`;
}

async function qrAttachment(checkInUrl: string) {
  return { filename: "check-in-qr.png", content: toBase64(await qrPng(checkInUrl)), contentType: "image/png" };
}

// A private link to the leader page. Only the hash is stored, and a new link
// is made for every email. It expires after 30 days.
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

// True only when the request carries a valid session for a signed-in admin.
async function isAdminRequest(req: Request, supabase: ReturnType<typeof createClient>): Promise<boolean> {
  const jwt = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
  if (!jwt) return false;
  const { data: userData } = await supabase.auth.getUser(jwt);
  if (!userData.user) return false;
  const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userData.user.id, _role: "admin" });
  return !!isAdmin;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const action: string = body.action;
    const dryRun: boolean = body.dry_run === true;
    const testTo: string | undefined = body.test_to?.trim();

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    const resend = new Resend(Deno.env.get("RESEND_API_KEY")!);

    // Manual sends come from the admin dashboard, so check the admin session.
    if (action === "manual") {
      if (!(await isAdminRequest(req, supabase))) return json({ error: "Admins only" }, 403);

      const { data: service } = await supabase
        .from("services")
        .select("id, title, starts_at")
        .eq("id", body.service_id)
        .maybeSingle();
      if (!service) return json({ error: "Service not found" }, 404);

      let to: { name: string; email: string | null } | null = null;
      if (testTo) {
        to = { name: "Test", email: testTo };
      } else {
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name, email")
          .eq("id", body.profile_id)
          .maybeSingle();
        if (!profile) return json({ error: "Person not found" }, 404);
        to = { name: profile.full_name ?? "", email: profile.email };
      }
      if (!to.email) return json({ error: "This person has no email address" }, 400);

      const startsAt = new Date(service.starts_at);
      const checkInUrl = `${SITE}/check-in/${service.id}`;
      if (dryRun) {
        return json({ action, dry_run: true, to: to.email, check_in_url: checkInUrl });
      }

      const manualLeaderUrl = !testTo && body.profile_id ? await createLeaderLink(supabase, body.profile_id) : null;
      const sent = await resend.emails.send({
        from: SENDER,
        to: [to.email],
        subject: `Check-in QR code: ${service.title}, ${lagosLabel(startsAt, false)}`,
        html: emailHtml("manual", service.title, startsAt, checkInUrl, to.name, manualLeaderUrl ?? undefined),
        attachments: [await qrAttachment(checkInUrl)],
      });
      return json({ action, sent: true, to: to.email, provider_id: sent.data?.id ?? null, check_in_url: checkInUrl });
    }

    // Everything else is the scheduler, which needs the shared secret.
    const expected = Deno.env.get("CRON_SECRET");
    if (!expected || req.headers.get("x-cron-secret") !== expected) {
      return json({ error: "Not allowed" }, 401);
    }
    if (action !== "create" && action !== "remind") {
      return json({ error: "action must be 'create', 'remind' or 'manual'" }, 400);
    }
    const kind: Kind = action === "create" ? "qr_created" : "qr_reminder";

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
      const attachment = await qrAttachment(checkInUrl);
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
          const leaderUrl = r.id ? await createLeaderLink(supabase, r.id) : null;
          const sent = await resend.emails.send({
            from: SENDER,
            to: [r.email],
            subject,
            html: emailHtml(kind, rule.title, startsAt, checkInUrl, r.name, leaderUrl ?? undefined),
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

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@2.0.0";

const SITE = "https://www.thediscoverylagos.org";
const SENDER = "The Discovery Lagos <admin@thediscoverylagos.org>";
const SUBSTACK_URL = "https://substack.com/@thediscoverymarylandlagos";
const COMMUNITY_URL = `${SITE}/communities`;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

interface Links {
  confirm: string;
  unsubscribe: string;
}

interface Template {
  subject: string;
  // Consent-request emails can go to people who have not confirmed yet.
  // Every other template needs the person to have opted in first.
  requiresOptIn: boolean;
  // Templates stay unapproved until the wording is signed off. Unapproved
  // templates can only be sent as a test to an address the admin types in.
  approved: boolean;
  render: (name: string, links: Links) => string;
}

const TEMPLATES: Record<string, Template> = {
  welcome_confirm: {
    subject: "We miss you at The Discovery",
    requiresOptIn: false,
    approved: true,
    render: (name, links) => `
<p>Hello ${name || "friend"},</p>
<p>It has been a long while since we last saw you, and we wanted to reach out. We hope you are well, and we are grateful you once came through The Discovery.</p>
<p>We would love to keep you in the loop about what is happening: services, events, teachings, and the community. If you would like to keep receiving our emails, please confirm below:</p>
<p><a href="${links.confirm}" style="display:inline-block;background:#6B21A8;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;">Keep me on the list</a></p>
<p>Only people who confirm will get our regular emails. If you do not confirm, we will not send you more of these.</p>
<p>You can also stay connected in other ways:</p>
<ul>
  <li>Newsletter: <a href="${SUBSTACK_URL}">${SUBSTACK_URL}</a></li>
  <li>Community: <a href="${COMMUNITY_URL}">${COMMUNITY_URL}</a></li>
</ul>
<p>With love,<br>The Discovery Lagos</p>
<p style="font-size:12px;color:#666;">If you ever want to stop hearing from us, <a href="${links.unsubscribe}">unsubscribe here</a>.</p>`,
  },
  // For people who just checked in at a service. Wording approved by the church.
  checkin_welcome: {
    subject: "Thank you for visiting The Discovery",
    requiresOptIn: false,
    approved: true,
    render: (name, links) => `
<p>Hello ${name || "friend"},</p>
<p>Thank you for worshipping with us at The Discovery Lagos. We were glad to have you with us, and we hope you felt welcome.</p>
<p>We would love to stay in touch about services, events, teachings, and the community. If you would like to hear from us by email, please confirm below:</p>
<p><a href="${links.confirm}" style="display:inline-block;background:#6B21A8;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;">Keep me on the list</a></p>
<p>Only people who confirm will get our regular emails. If you do not confirm, we will not send you more of these.</p>
<p>You can also stay connected in other ways:</p>
<ul>
  <li>Newsletter: <a href="${SUBSTACK_URL}">${SUBSTACK_URL}</a></li>
  <li>Community: <a href="${COMMUNITY_URL}">${COMMUNITY_URL}</a></li>
</ul>
<p>With love,<br>The Discovery Lagos</p>
<p style="font-size:12px;color:#666;">If you ever want to stop hearing from us, <a href="${links.unsubscribe}">unsubscribe here</a>.</p>`,
  },
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function randomToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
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

    // Either the scheduler (shared cron secret) or a signed-in admin can send messages.
    const cronSecret = Deno.env.get("CRON_SECRET");
    const isScheduler = !!cronSecret && req.headers.get("x-cron-secret") === cronSecret;
    let actorId: string | null = null;
    if (!isScheduler) {
      const jwt = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
      const { data: userData } = await supabase.auth.getUser(jwt);
      if (!userData.user) return json({ error: "Sign in required" }, 401);

      const { data: isAdmin } = await supabase.rpc("has_role", {
        _user_id: userData.user.id,
        _role: "admin",
      });
      if (!isAdmin) return json({ error: "Admins only" }, 403);
      actorId = userData.user.id;
    }

    const body = await req.json();
    const templateKey: string = body.template;
    const campaign: string = body.campaign || "manual";
    const dryRun: boolean = body.dry_run === true;
    const testTo: string | undefined = body.test_to?.trim();
    const template = TEMPLATES[templateKey];
    if (!template) return json({ error: "Unknown template" }, 400);

    let targets: { profile_id?: string; visitor_id?: string }[] = body.recipients || [];
    let isTest = false;
    let audienceTotal: number | null = null;

    // Audience "recent_checkins": visitors who checked in within the last
    // window_hours, gave consent and an email, and have not had this template yet.
    if (body.audience === "recent_checkins" && !testTo) {
      const hours = Math.min(Math.max(Number(body.window_hours) || 24, 1), 24 * 30);
      const since = new Date(Date.now() - hours * 3600_000).toISOString();
      const { data: recent } = await supabase
        .from("attendance")
        .select("visitor_id")
        .not("visitor_id", "is", null)
        .gte("checked_in_at", since);
      const ids = [...new Set((recent ?? []).map((a) => a.visitor_id as string))];
      targets = [];
      if (ids.length > 0) {
        const { data: eligible } = await supabase
          .from("visitors")
          .select("id, email, created_at")
          .in("id", ids)
          .eq("consent_messages", true)
          .not("email", "is", null)
          .neq("status", "unsubscribed")
          .order("created_at", { ascending: true });
        const emails = (eligible ?? []).map((v) => (v.email as string).trim().toLowerCase());
        // Skip anyone already sent this template, matched by visitor or by email address,
        // so a person who checked in twice (two visitor records) gets one email.
        const { data: already } = await supabase
          .from("message_log")
          .select("visitor_id, to_address")
          .eq("template_key", templateKey)
          .or(
            emails.length > 0
              ? `visitor_id.in.(${ids.join(",")}),to_address.in.(${emails.map((e) => `"${e}"`).join(",")})`
              : `visitor_id.in.(${ids.join(",")})`,
          );
        const done = new Set((already ?? []).map((m) => m.visitor_id as string));
        const doneEmails = new Set((already ?? []).map((m) => String(m.to_address ?? "").trim().toLowerCase()));
        const seen = new Set<string>();
        targets = [];
        for (const v of eligible ?? []) {
          const email = (v.email as string).trim().toLowerCase();
          if (done.has(v.id as string) || doneEmails.has(email) || seen.has(email)) continue;
          seen.add(email);
          targets.push({ visitor_id: v.id as string });
          if (targets.length >= 200) break;
        }
      }
    }

    // Audience "imported_contacts": people from the imported program lists who have a
    // usable email and have not had this template yet. Sent in small batches, because
    // the email provider allows only a limited number of emails a day.
    // Body: { segments?: string[], batch_size?: number (1 to 50) }
    if (body.audience === "imported_contacts" && !testTo) {
      const segments: string[] = Array.isArray(body.segments) && body.segments.length > 0
        ? body.segments
        : ["Member list", "First-timer", "Event attendee"];
      const batchSize = Math.min(Math.max(Math.floor(Number(body.batch_size)) || 50, 1), 50);

      const { data: pool } = await supabase
        .from("contact_overview")
        .select("id, email, segment, created_at")
        .eq("imported", true)
        .eq("email_ok", true)
        .neq("status", "unsubscribed")
        .in("segment", segments)
        .order("created_at", { ascending: true })
        .limit(5000);

      const { data: already } = await supabase
        .from("message_log")
        .select("visitor_id, to_address")
        .eq("template_key", templateKey)
        .limit(10000);
      const done = new Set((already ?? []).map((m) => m.visitor_id as string));
      const doneEmails = new Set((already ?? []).map((m) => String(m.to_address ?? "").trim().toLowerCase()));

      // Members list first, then first-timers, then event attendees.
      const priority = (segment: string) => {
        const i = ["Member list", "First-timer", "Event attendee"].indexOf(segment);
        return i === -1 ? 99 : i;
      };
      const ordered = [...(pool ?? [])].sort((a, b) => priority(a.segment as string) - priority(b.segment as string));

      const seen = new Set<string>();
      const eligibleIds: string[] = [];
      for (const v of ordered) {
        const email = String(v.email ?? "").trim().toLowerCase();
        if (!email || done.has(v.id as string) || doneEmails.has(email) || seen.has(email)) continue;
        seen.add(email);
        eligibleIds.push(v.id as string);
      }
      audienceTotal = eligibleIds.length;
      targets = eligibleIds.slice(0, batchSize).map((id) => ({ visitor_id: id }));
    }

    if (testTo) {
      // A test creates a clearly labelled test record, so the send is traceable.
      const { data: testVisitor, error } = await supabase
        .from("visitors")
        .insert({ full_name: "Test recipient", email: testTo, group_tag: "TEST", source: "admin test", status: "unconfirmed" })
        .select("id")
        .single();
      if (error || !testVisitor) throw error ?? new Error("Could not create test recipient");
      targets = [{ visitor_id: testVisitor.id }];
      isTest = true;
    } else if (!template.approved) {
      return json({ error: "This template is not approved for sending yet. Use a test address." }, 403);
    }

    const resend = new Resend(Deno.env.get("RESEND_API_KEY")!);
    const results: { name: string; status: string; reason?: string }[] = [];
    const runCampaign = isTest ? `test-${Date.now()}` : campaign;

    for (const target of targets) {
      const isProfile = !!target.profile_id;
      const personId = target.profile_id ?? target.visitor_id;

      const { data: person } = isProfile
        ? await supabase.from("profiles").select("id, full_name, email").eq("id", target.profile_id!).maybeSingle()
        : await supabase.from("visitors").select("id, full_name, email, status").eq("id", target.visitor_id!).maybeSingle();

      if (!person) {
        results.push({ name: "Unknown", status: "skipped", reason: "Person not found" });
        continue;
      }
      const name = person.full_name ?? "";
      const status = isProfile ? null : (person as { status: string }).status;

      const { data: pref } = await supabase
        .from("message_preferences")
        .select("opted_in, consent_source")
        .eq(isProfile ? "profile_id" : "visitor_id", personId!)
        .eq("channel", "email")
        .maybeSingle();

      let skip: string | null = null;
      if (!person.email) skip = "No email address";
      else if (pref?.consent_source === "unsubscribed" || status === "unsubscribed") skip = "Unsubscribed";
      else if (template.requiresOptIn && !pref?.opted_in) skip = "Not opted in";
      else if (!template.requiresOptIn && pref?.opted_in) skip = "Already confirmed";

      if (skip) {
        results.push({ name, status: "skipped", reason: skip });
        if (!dryRun) {
          await supabase.from("message_log").insert({
            idempotency_key: `${templateKey}:${runCampaign}:${personId}:skipped`,
            profile_id: target.profile_id ?? null,
            visitor_id: target.visitor_id ?? null,
            template_key: templateKey,
            to_address: person.email,
            status: "skipped",
            reason: skip,
            created_by: actorId,
          });
        }
        continue;
      }

      if (dryRun) {
        results.push({ name, status: "would_send" });
        continue;
      }

      const { data: logRow, error: logError } = await supabase
        .from("message_log")
        .insert({
          idempotency_key: `${templateKey}:${runCampaign}:${personId}`,
          profile_id: target.profile_id ?? null,
          visitor_id: target.visitor_id ?? null,
          template_key: templateKey,
          to_address: person.email,
          status: "queued",
          created_by: actorId,
        })
        .select("id")
        .single();
      if (logError || !logRow) {
        results.push({ name, status: "skipped", reason: "Already sent in this campaign" });
        continue;
      }

      const confirmToken = randomToken();
      const unsubscribeToken = randomToken();
      await supabase.from("consent_tokens").insert([
        {
          token_hash: await sha256Hex(confirmToken),
          purpose: "confirm",
          profile_id: target.profile_id ?? null,
          visitor_id: target.visitor_id ?? null,
          expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          token_hash: await sha256Hex(unsubscribeToken),
          purpose: "unsubscribe",
          profile_id: target.profile_id ?? null,
          visitor_id: target.visitor_id ?? null,
        },
      ]);

      const links: Links = {
        confirm: `${SITE}/confirm/${confirmToken}`,
        unsubscribe: `${SITE}/unsubscribe/${unsubscribeToken}`,
      };

      try {
        const sent = await resend.emails.send({
          from: SENDER,
          to: [person.email],
          subject: template.subject,
          html: template.render(name, links),
        });
        await supabase
          .from("message_log")
          .update({ status: "sent", provider_id: sent.data?.id ?? null, sent_at: new Date().toISOString() })
          .eq("id", logRow.id);
        results.push({ name, status: "sent" });
      } catch (sendError) {
        const reason = sendError instanceof Error ? sendError.message : "Send failed";
        await supabase.from("message_log").update({ status: "failed", reason }).eq("id", logRow.id);
        results.push({ name, status: "failed", reason });
      }

      // Stay within the sending rate limit between emails.
      await delay(600);
    }

    const count = (s: string) => results.filter((r) => r.status === s).length;
    return json({
      dry_run: dryRun,
      test: isTest,
      ...(audienceTotal !== null ? { audience_total: audienceTotal, batch: targets.length } : {}),
      summary: {
        sent: count("sent"),
        failed: count("failed"),
        skipped: count("skipped"),
        would_send: count("would_send"),
      },
      results,
    });
  } catch (err) {
    console.error("send-message error:", err);
    return json({ error: "Something went wrong" }, 500);
  }
});

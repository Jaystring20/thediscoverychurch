import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// The 21 Days Telegram bot.
//   Telegram webhook (header x-telegram-bot-api-secret-token): "/start <code>" connects a
//     person's chat to their sign-up; "/stop" turns Telegram reminders off.
//   Scheduler (x-cron-secret) or signed-in admin, body { action }:
//     setup  - points Telegram at this function and returns the bot's username
//     remind - tonight's reminder to everyone connected who can join tonight
//     sample - sends a sample reminder to a chat id (test_chat_id)
// The bot token is the TELEGRAM_BOT_TOKEN secret. It is never returned or logged.

const SITE = "https://www.thediscoverylagos.org";
const CHANNEL_URL = "https://t.me/TheDiscoverySound";
const LAGOS_OFFSET_HOURS = 1;
const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const firstNameOf = (full: string) => (full.trim().split(/\s+/)[0] || "friend").slice(0, 40);
const lagosWeekday = (d: Date) => new Date(d.getTime() + LAGOS_OFFSET_HOURS * 3600_000).getUTCDay();
const timeLabel = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", { timeZone: "Africa/Lagos", hour: "numeric", minute: "2-digit", hour12: true });

async function telegram(method: string, payload: Record<string, unknown>) {
  const token = Deno.env.get("TELEGRAM_BOT_TOKEN");
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not set");
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return (await res.json()) as { ok: boolean; result?: any; description?: string };
}

const sendText = (chatId: number, text: string) =>
  telegram("sendMessage", { chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true });

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const token = Deno.env.get("TELEGRAM_BOT_TOKEN");
    if (!token) return json({ error: "Telegram is not set up yet" }, 503);
    const webhookSecret = (await sha256Hex(`telegram-webhook:${token}`)).slice(0, 48);

    // ---- Telegram calling us ----
    if (req.headers.get("x-telegram-bot-api-secret-token")) {
      if (req.headers.get("x-telegram-bot-api-secret-token") !== webhookSecret) return json({ error: "Not allowed" }, 401);
      const update = await req.json().catch(() => ({}));
      const msg = update.message;
      if (!msg?.chat?.id || msg.chat.type !== "private") return json({ ok: true });
      const chatId = msg.chat.id as number;
      const text = String(msg.text ?? "").trim();

      if (text.startsWith("/stop")) {
        await supabase.from("prayer_commitments").update({ telegram_chat_id: null, reminder_channel: "email" }).eq("telegram_chat_id", chatId);
        await sendText(chatId, "Okay, we have stopped Telegram reminders. You can still join the sessions in the channel anytime.");
        return json({ ok: true });
      }

      if (text.startsWith("/start")) {
        const code = text.split(/\s+/)[1] ?? "";
        if (code.length < 10) {
          await sendText(
            chatId,
            `Welcome to The Discovery Lagos. To get your nightly 21 Days reminders here, open this bot from the link on the sign-up page: ${SITE}/21-days`,
          );
          return json({ ok: true });
        }
        const { data: person } = await supabase
          .from("prayer_commitments")
          .select("id, full_name, available_days")
          .eq("telegram_link_code", code)
          .maybeSingle();
        if (!person) {
          await sendText(chatId, `That link did not work. Please sign up again at ${SITE}/21-days and use the button there.`);
          return json({ ok: true });
        }
        await supabase
          .from("prayer_commitments")
          .update({ telegram_chat_id: chatId, reminder_channel: "telegram", updated_at: new Date().toISOString() })
          .eq("id", person.id);
        const nights = [...(person.available_days as number[])].sort().map((d) => WEEKDAY_NAMES[d]).join(", ");
        await sendText(
          chatId,
          `Hello ${esc(firstNameOf(person.full_name))}, you are connected. 🙏\n\nWe will message you before each night you can join (${nights}). The sessions hold in the channel: ${CHANNEL_URL}\n\nSend /stop any time to stop these reminders.`,
        );
        return json({ ok: true });
      }

      await sendText(chatId, "Thank you for reaching out. For anything else, reply to our emails or speak to a leader on Sunday.");
      return json({ ok: true });
    }

    // ---- The scheduler or an admin ----
    const cronSecret = Deno.env.get("CRON_SECRET");
    const isScheduler = !!cronSecret && req.headers.get("x-cron-secret") === cronSecret;
    if (!isScheduler) {
      const jwt = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
      const { data: userData } = await supabase.auth.getUser(jwt);
      if (!userData.user) return json({ error: "Sign in required" }, 401);
      const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userData.user.id, _role: "admin" });
      if (!isAdmin) return json({ error: "Admins only" }, 403);
    }

    const body = await req.json().catch(() => ({}));
    const action: string = body.action;
    const dryRun = body.dry_run === true;

    if (action === "setup") {
      const me = await telegram("getMe", {});
      if (!me.ok) return json({ error: `Telegram refused the token: ${me.description ?? "unknown"}` }, 400);
      const hook = await telegram("setWebhook", {
        url: `${Deno.env.get("SUPABASE_URL")}/functions/v1/telegram-bot`,
        secret_token: webhookSecret,
        allowed_updates: ["message"],
      });
      if (!hook.ok) return json({ error: `Could not set the webhook: ${hook.description ?? "unknown"}` }, 400);
      return json({ ok: true, username: me.result?.username ?? null });
    }

    if (action === "sample") {
      const chatId = Number(body.test_chat_id);
      if (!Number.isFinite(chatId)) return json({ error: "test_chat_id is required" }, 400);
      const r = await sendText(chatId, "Sample: Tonight is Day 3 of 21. The session is at 8:00 pm in the channel.");
      return json({ sent: r.ok, error: r.ok ? undefined : r.description });
    }

    if (action !== "remind") return json({ error: "action must be 'setup', 'remind' or 'sample'" }, 400);

    const now = new Date();
    const { data: soon } = await supabase
      .from("services")
      .select("id, title, starts_at")
      .like("title", "Fasting & Prayer%")
      .gte("ends_at", now.toISOString())
      .lte("starts_at", new Date(now.getTime() + 3 * 3600_000).toISOString())
      .order("starts_at", { ascending: true })
      .limit(1);
    const night = soon?.[0];
    if (!night) return json({ action, dry_run: dryRun, skipped: "No prayer session in the next three hours" });

    const weekday = lagosWeekday(new Date(night.starts_at));
    const dayNumber = night.title.match(/Day (\d+)/)?.[1] ?? "";
    const { data: pool } = await supabase
      .from("prayer_commitments")
      .select("id, full_name, available_days, telegram_chat_id")
      .eq("reminder_channel", "telegram")
      .eq("status", "active")
      .not("telegram_chat_id", "is", null);
    const tonight = (pool ?? []).filter((p) => (p.available_days as number[]).includes(weekday));

    let sent = 0;
    let failed = 0;
    for (const p of tonight) {
      if (dryRun) continue;
      const { error: dupe } = await supabase.from("prayer_telegram_log").insert({ key: `remind:${night.id}:${p.id}`, commitment_id: p.id });
      if (dupe) continue; // already sent for this night
      const r = await sendText(
        p.telegram_chat_id as number,
        `Hello ${esc(firstNameOf(p.full_name))}, tonight is <b>Day ${dayNumber} of 21</b> of our Fasting &amp; Prayer.\n\nThe session is at <b>${timeLabel(night.starts_at)}</b> (Lagos time) in the channel: ${CHANNEL_URL}\n\nWhen it starts, tap here so we know you joined: ${SITE}/check-in/${night.id}\n\nWe are praying with you. 🙏`,
      );
      if (r.ok) sent += 1;
      else {
        failed += 1;
        await supabase.from("prayer_telegram_log").delete().eq("key", `remind:${night.id}:${p.id}`);
      }
      await delay(60);
    }
    return json({ action, dry_run: dryRun, night: night.title, eligible: tonight.length, sent, failed });
  } catch (err) {
    console.error("telegram-bot error:", err instanceof Error ? err.message : "error");
    return json({ error: "Something went wrong" }, 500);
  }
});

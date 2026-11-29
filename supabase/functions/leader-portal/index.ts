import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Powers the no-login leader page (/leader/<token>). The token in the link is
// the only credential: its SHA-256 hash is looked up in leader_access_tokens.
// A leader only ever sees the current service and the follow-up cases assigned
// to them, and can only close their own cases.
// Body: { token, action: "view" | "close_case", case_id? }

const SITE = "https://www.thediscoverylagos.org";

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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const token: string = typeof body.token === "string" ? body.token : "";
    const action: string = body.action ?? "view";
    if (token.length < 20 || token.length > 200) return json({ error: "This link is not valid" }, 401);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: access } = await supabase
      .from("leader_access_tokens")
      .select("id, profile_id, expires_at, revoked_at")
      .eq("token_hash", await sha256Hex(token))
      .maybeSingle();

    if (!access || access.revoked_at) return json({ error: "This link is not valid" }, 401);
    if (new Date(access.expires_at).getTime() < Date.now()) {
      return json({ error: "This link has expired. A new one comes with the next service email." }, 401);
    }

    // The person must still be a leader.
    const { data: role } = await supabase
      .from("user_roles")
      .select("user_id")
      .eq("user_id", access.profile_id)
      .eq("role", "leader")
      .maybeSingle();
    if (!role) return json({ error: "This link is no longer active" }, 403);

    const leaderId: string = access.profile_id;

    if (action === "close_case") {
      const { data: updated, error } = await supabase
        .from("follow_up_cases")
        .update({ status: "closed", updated_at: new Date().toISOString() })
        .eq("id", body.case_id)
        .eq("assigned_to", leaderId)
        .eq("status", "open")
        .select("id");
      if (error) throw error;
      if (!updated || updated.length === 0) return json({ error: "That case was not found" }, 404);
      return json({ ok: true });
    }

    if (action !== "view") return json({ error: "Unknown action" }, 400);

    await supabase
      .from("leader_access_tokens")
      .update({ last_used_at: new Date().toISOString() })
      .eq("id", access.id);

    const { data: leader } = await supabase.from("profiles").select("full_name").eq("id", leaderId).maybeSingle();

    // The current or next service: one that has not ended more than 8 hours ago.
    const windowStart = new Date(Date.now() - 8 * 3600_000).toISOString();
    const { data: service } = await supabase
      .from("services")
      .select("id, title, starts_at")
      .gte("ends_at", windowStart)
      .order("starts_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    let checkIns: { total: number; members: number; visitors: number } | null = null;
    if (service) {
      // A member has an account, or has checked in two or more times. Only someone on
      // their first visit is a first-time visitor.
      const { data: rows } = await supabase
        .from("attendance")
        .select("profile_id, visitor_id")
        .eq("service_id", service.id);
      const list = rows ?? [];
      const visitorIds = list.map((r) => r.visitor_id).filter((v): v is string => !!v);
      const tally: Record<string, number> = {};
      if (visitorIds.length > 0) {
        const { data: history } = await supabase.from("attendance").select("visitor_id").in("visitor_id", visitorIds);
        for (const h of history ?? []) tally[h.visitor_id as string] = (tally[h.visitor_id as string] ?? 0) + 1;
      }
      let members = 0;
      let visitors = 0;
      for (const r of list) {
        if (r.profile_id || (r.visitor_id && (tally[r.visitor_id as string] ?? 0) >= 2)) members += 1;
        else visitors += 1;
      }
      checkIns = { total: list.length, members, visitors };
    }

    const { data: cases } = await supabase
      .from("follow_up_cases")
      .select("id, created_at, profile_id, visitor_id, profiles(full_name, phone), visitors(full_name, phone)")
      .eq("assigned_to", leaderId)
      .eq("status", "open")
      .order("created_at", { ascending: false });

    const people = (cases ?? []).map((c) => {
      const profile = c.profiles as { full_name: string | null; phone: string | null } | null;
      const visitor = c.visitors as { full_name: string | null; phone: string | null } | null;
      return {
        id: c.id,
        name: profile?.full_name ?? visitor?.full_name ?? "Unknown",
        phone: profile?.phone ?? visitor?.phone ?? null,
        kind: c.profile_id ? "Member" : "Visitor",
        assigned_at: c.created_at,
      };
    });

    return json({
      leader: { name: leader?.full_name ?? "" },
      service: service
        ? { id: service.id, title: service.title, starts_at: service.starts_at, check_in_url: `${SITE}/check-in/${service.id}` }
        : null,
      check_ins: checkIns,
      cases: people,
    });
  } catch (err) {
    console.error("leader-portal error:", err);
    return json({ error: "Something went wrong" }, 500);
  }
});

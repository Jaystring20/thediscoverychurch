import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

// Compare phone numbers by their last ten digits, so 0803..., +234803... and 803... all match.
const lastTen = (phone: string) => phone.replace(/\D/g, "").slice(-10);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

// True when a member has no usable phone number saved.
const needsPhone = (m: { phone?: string | null }) => lastTen(m.phone || "").length < 10;

const HOUR = 60 * 60 * 1000;

// Check-in opens one hour before the service and closes 24 hours after it ends.
// Check-ins after the end time are recorded as late.
function windowState(startsAt: string, endsAt: string) {
  const now = Date.now();
  const start = new Date(startsAt).getTime();
  const end = new Date(endsAt).getTime();
  if (now < start - HOUR || now > end + 24 * HOUR) return { open: false, late: false };
  return { open: true, late: now > end };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, service_id, phone, identifier, full_name, email, consent } = await req.json();
    if (!service_id) return json({ error: "service_id required" }, 400);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: service, error: serviceError } = await supabase
      .from("services")
      .select("id, title, starts_at, ends_at")
      .eq("id", service_id)
      .maybeSingle();
    if (serviceError) throw serviceError;
    if (!service) return json({ error: "Service not found" }, 404);

    if (action === "info") {
      const state = windowState(service.starts_at, service.ends_at);
      return json({
        title: service.title,
        starts_at: service.starts_at,
        ends_at: service.ends_at,
        open: state.open,
      });
    }

    const state = windowState(service.starts_at, service.ends_at);
    if (!state.open) return json({ status: "closed" });

    if (action === "member") {
      // Members can check in with a phone number or an email address, because many
      // member profiles have no phone number saved.
      const typed = String(identifier ?? phone ?? "").trim();
      let member: { id: string; phone?: string | null } | null = null;
      if (typed.includes("@")) {
        const typedEmail = typed.toLowerCase().slice(0, 255);
        if (!EMAIL_PATTERN.test(typedEmail)) return json({ status: "invalid_email" }, 400);
        member = await findMemberByEmail(supabase, typedEmail);
      } else {
        const digits = lastTen(typed);
        if (digits.length < 10) return json({ status: "invalid_phone" }, 400);
        member = await findMemberByPhone(supabase, digits);
      }
      if (!member) {
        // Not a member with an account: someone who has been here before as a visitor is
        // recognised too, so nobody has to register twice.
        let returning: { id: string } | null = null;
        try {
          returning = await findReturningVisitor(supabase, typed);
        } catch (lookupError) {
          console.error("returning visitor lookup failed:", lookupError);
        }
        if (returning) {
          return checkIn(supabase, service.id, { profile_id: null, visitor_id: returning.id }, state.late, true);
        }
        return json({ status: "not_found" });
      }

      return checkIn(supabase, service.id, { profile_id: member.id, visitor_id: null }, state.late, false, needsPhone(member));
    }

    if (action === "visitor") {
      if (!full_name || !String(full_name).trim()) return json({ status: "name_required" }, 400);

      // An email address is required, so every visitor can be reached.
      const cleanEmail = email ? String(email).trim().toLowerCase().slice(0, 255) : "";
      if (!cleanEmail) return json({ status: "email_required" }, 400);
      if (!EMAIL_PATTERN.test(cleanEmail)) return json({ status: "invalid_email" }, 400);

      // A member who taps "I am new" is recognised by their email and checked in as a member.
      const memberByEmail = await findMemberByEmail(supabase, cleanEmail);
      if (memberByEmail) {
        return checkIn(supabase, service.id, { profile_id: memberByEmail.id, visitor_id: null }, state.late, false, needsPhone(memberByEmail));
      }

      const digits = lastTen(phone || "");
      if (digits) {
        // A registered member should check in with their phone, not as a new visitor.
        const member = await findMemberByPhone(supabase, digits);
        if (member) return checkIn(supabase, service.id, { profile_id: member.id, visitor_id: null }, state.late);
      }

      // Someone who checked in before with the same email is the same visitor,
      // so they are not saved twice. A consent given now is recorded.
      let { data: existing } = await supabase
        .from("visitors")
        .select("id, consent_messages, email, phone")
        .eq("email", cleanEmail)
        .or("group_tag.is.null,group_tag.neq.TEST")
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

      // Not found by email: the same person may be on file with only a phone number.
      if (!existing && digits.length >= 10) {
        try {
          const { data: phoneMatchId } = await supabase.rpc("find_visitor_by_phone", { digits });
          if (phoneMatchId) {
            const { data: byPhone } = await supabase
              .from("visitors")
              .select("id, consent_messages, email, phone")
              .eq("id", phoneMatchId)
              .maybeSingle();
            existing = byPhone;
          }
        } catch (lookupError) {
          console.error("phone lookup failed:", lookupError);
        }
      }

      let visitor: { id: string } | null = existing;
      if (existing) {
        // Fill in anything we were missing, and record a consent given now.
        const fill: Record<string, unknown> = {};
        if (!existing.email) fill.email = cleanEmail;
        if (!existing.phone && phone) fill.phone = String(phone).trim().slice(0, 20);
        if (consent === true && !existing.consent_messages) {
          fill.consent_messages = true;
          fill.consent_at = new Date().toISOString();
        }
        if (Object.keys(fill).length > 0) await supabase.from("visitors").update(fill).eq("id", existing.id);
      } else {
        const { data: created, error: visitorError } = await supabase
          .from("visitors")
          .insert({
            full_name: String(full_name).trim().slice(0, 100),
            phone: phone ? String(phone).trim().slice(0, 20) : null,
            email: cleanEmail,
            consent_messages: consent === true,
            consent_at: consent === true ? new Date().toISOString() : null,
          })
          .select("id")
          .single();
        if (visitorError || !created) throw visitorError ?? new Error("Visitor not saved");
        visitor = created;
      }

      return checkIn(supabase, service.id, { profile_id: null, visitor_id: visitor!.id }, state.late, !!existing);
    }

    if (action === "save_phone") {
      // A member who has just checked in with their email adds a phone number to their profile.
      const typedEmail = String(identifier ?? "").trim().toLowerCase().slice(0, 255);
      if (!EMAIL_PATTERN.test(typedEmail)) return json({ status: "invalid_email" }, 400);
      const digits = lastTen(String(phone ?? ""));
      if (digits.length < 10) return json({ status: "invalid_phone" }, 400);

      const member = await findMemberByEmail(supabase, typedEmail);
      if (!member) return json({ status: "not_found" }, 404);

      // Only someone who checked in for this service can add their number.
      const { data: attended } = await supabase
        .from("attendance")
        .select("id")
        .eq("service_id", service.id)
        .eq("profile_id", member.id)
        .limit(1);
      if (!attended || attended.length === 0) return json({ status: "not_checked_in" }, 403);

      // A number already saved is never overwritten.
      if (!needsPhone(member)) return json({ status: "already_has_phone" });

      // Two members never share a number, or phone check-in would stop working for both.
      const { data: others } = await supabase.from("profiles").select("id, phone").neq("id", member.id).not("phone", "is", null);
      if ((others || []).some((o: any) => lastTen(o.phone || "") === digits)) return json({ status: "phone_in_use" });

      const { error: updateError } = await supabase
        .from("profiles")
        .update({ phone: String(phone).trim().slice(0, 20) })
        .eq("id", member.id);
      if (updateError) throw updateError;
      return json({ status: "saved" });
    }

    return json({ error: "Unknown action" }, 400);
  } catch (err) {
    console.error("service-checkin error:", err);
    return json({ error: "Something went wrong" }, 500);
  }
});

async function findMemberByPhone(supabase: any, digits: string) {
  const { data: profiles, error } = await supabase
    .from("profiles")
    .select("id, phone")
    .not("phone", "is", null);
  if (error) throw error;

  const matches = (profiles || []).filter((p: any) => lastTen(p.phone || "") === digits);
  return matches.length === 1 ? matches[0] : null;
}

// The member with exactly this email address, if there is one.
async function findMemberByEmail(supabase: any, email: string) {
  const { data: profiles, error } = await supabase.from("profiles").select("id, email, phone").ilike("email", email);
  if (error) throw error;

  const matches = (profiles || []).filter((p: any) => String(p.email || "").trim().toLowerCase() === email);
  return matches.length === 1 ? matches[0] : null;
}

// A visitor on file with this email or phone number, if there is one.
async function findReturningVisitor(supabase: any, typed: string): Promise<{ id: string } | null> {
  if (typed.includes("@")) {
    const email = typed.toLowerCase();
    const { data } = await supabase
      .from("visitors")
      .select("id, email")
      .ilike("email", email)
      .or("group_tag.is.null,group_tag.neq.TEST")
      .order("created_at", { ascending: true })
      .limit(5);
    const match = (data || []).find((v: any) => String(v.email || "").trim().toLowerCase() === email);
    return match ? { id: match.id } : null;
  }
  const digits = lastTen(typed);
  if (digits.length < 10) return null;
  const { data: id } = await supabase.rpc("find_visitor_by_phone", { digits });
  return id ? { id } : null;
}

async function checkIn(
  supabase: any,
  serviceId: string,
  who: { profile_id: string | null; visitor_id: string | null },
  isLate: boolean,
  returning = false,
  askPhone = false
) {
  const { error } = await supabase.from("attendance").insert({
    service_id: serviceId,
    profile_id: who.profile_id,
    visitor_id: who.visitor_id,
    method: "qr",
    is_late: isLate,
  });

  if (error) {
    // 23505 = already checked in for this service.
    if (error.code === "23505") return json({ status: "already" });
    throw error;
  }
  return json({ status: "checked_in", late: isLate, returning, ask_phone: askPhone });
}

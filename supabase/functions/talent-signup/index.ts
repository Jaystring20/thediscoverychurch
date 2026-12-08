import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@2.0.0";

// Public Talent Pool form on the website.
//   { action: "cv_upload", filename }  -> a one-time link to upload a CV to the private bucket
//   { action: "submit", ...answers }   -> saves (or updates) the person's talent profile
// One profile per email address; a second submission updates the first.

const SITE = "https://www.thediscoverylagos.org";
const SENDER = "The Discovery Lagos <admin@thediscoverylagos.org>";
const BUCKET = "talent-cvs";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

const MEMBERSHIP = ["Active Member of The Discovery", "Regular Attendee / Community Member", "Alumni / Partner"];
const EMPLOYMENT = [
  "Employed Full-Time", "Employed Part-Time / Contract", "Self-Employed / Freelancer / Consultant",
  "Business Owner / Founder", "NYSC Corp Member", "Student / Intern", "Actively Job Hunting / In Transition",
];
const EXPERIENCE = [
  "Less than 1 year (Entry-level / Intern)", "1-3 years (Junior / Early Career)", "4-6 years (Mid-Level)",
  "7-10 years (Senior)", "10+ years (Executive / Leadership)",
];
const SIDE_WORK = [
  "Yes, actively taking side gigs/consulting", "Yes, open to select projects depending on bandwidth",
  "No, only open to full-time roles", "Not currently available for new commitments",
];
const OPPORTUNITIES = [
  "Full-Time Employment", "Part-Time / Contract Roles", "Freelance / Short-Term Gigs",
  "Speaking / Teaching / Panelist Opportunities", "Mentorship (Looking to mentor others)",
  "Mentorship (Looking to be mentored)", "Business Partnerships / Co-founding",
  "None right now (Just want to be listed in the community directory)",
];
const MODES = ["Remote", "Hybrid", "On-site"];

const text = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
const pick = (v: unknown, allowed: string[]) => (allowed.includes(String(v)) ? String(v) : "");
const pickMany = (v: unknown, allowed: string[]) =>
  [...new Set((Array.isArray(v) ? v : []).map(String))].filter((x) => allowed.includes(x));
const url = (v: unknown) => {
  const s = text(v, 300);
  if (!s) return null;
  const withScheme = /^https?:\/\//i.test(s) ? s : `https://${s}`;
  try {
    return new URL(withScheme).toString();
  } catch {
    return null;
  }
};
const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => ({}));
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    // ---- A one-time upload link for the CV ----
    if (body.action === "cv_upload") {
      const name = text(body.filename, 120).replace(/[^\w.\- ]+/g, "_") || "cv.pdf";
      if (!/\.(pdf|docx?|PDF|DOCX?)$/.test(name)) return json({ error: "Please upload a PDF or Word document" }, 400);
      const path = `${crypto.randomUUID()}/${name}`;
      const { data, error } = await supabase.storage.from(BUCKET).createSignedUploadUrl(path);
      if (error || !data) throw error ?? new Error("No upload link");
      return json({ path, token: data.token });
    }

    // ---- Pre-fill the form from the link in a "Check my profile" email ----
    if (body.action === "load") {
      const token = String(body.token ?? "");
      if (!/^[0-9a-f-]{36}$/i.test(token)) return json({ error: "This link is not valid" }, 400);
      const { data } = await supabase
        .from("talent_profiles")
        .select(
          "email, full_name, phone, city, country, membership_status, employment_status, industries, job_title, years_experience, skills, pitch, side_work, opportunity_types, work_modes, linkedin_url, portfolio_url, cv_path, endorser, consent_directory, consent_share",
        )
        .eq("refresh_token", token)
        .maybeSingle();
      if (!data) return json({ error: "We couldn't find that profile" }, 404);
      return json({ profile: data });
    }

    if (body.action !== "submit") return json({ error: "Unknown action" }, 400);

    // A filled-in hidden field means a bot. Pretend it worked.
    if (typeof body.website === "string" && body.website.trim() !== "") return json({ ok: true });

    const email = text(body.email, 255).toLowerCase();
    const membershipOther = text(body.membership_other, 100);
    const industryOther = text(body.industry_other, 100);
    const rawIndustries: unknown[] = Array.isArray(body.industries) ? body.industries : body.industry ? [body.industry] : [];
    const industries = [...new Set(rawIndustries.map((i) => text(i, 80)).filter(Boolean))]
      .map((i) => (i === "Other" ? (industryOther ? `Other: ${industryOther}` : "") : i))
      .filter(Boolean)
      .slice(0, 3);
    const skills = [...new Set((Array.isArray(body.skills) ? body.skills : []).map((s: unknown) => text(s, 60)).filter(Boolean))].slice(0, 10);

    const fields = {
      email,
      full_name: text(body.full_name, 100),
      phone: text(body.phone, 25),
      city: text(body.city, 80),
      country: text(body.country, 80),
      membership_status: body.membership_status === "Other" && membershipOther ? `Other: ${membershipOther}` : pick(body.membership_status, MEMBERSHIP),
      employment_status: pick(body.employment_status, EMPLOYMENT),
      industry: industries.join("; "),
      industries,
      job_title: text(body.job_title, 120),
      years_experience: pick(body.years_experience, EXPERIENCE),
      skills,
      pitch: text(body.pitch, 1000),
      side_work: pick(body.side_work, SIDE_WORK),
      opportunity_types: pickMany(body.opportunity_types, OPPORTUNITIES),
      work_modes: pickMany(body.work_modes, MODES),
      linkedin_url: url(body.linkedin_url),
      portfolio_url: url(body.portfolio_url),
      cv_path: /^[0-9a-f-]{36}\/[\w.\- ]+$/.test(String(body.cv_path ?? "")) ? String(body.cv_path) : null,
      endorser: text(body.endorser, 200) || null,
      consent_directory: body.consent_directory === true,
      consent_share: body.consent_share === true,
      updated_at: new Date().toISOString(),
      confirmed_at: new Date().toISOString(),
    };

    const missing: string[] = [];
    if (!EMAIL_PATTERN.test(email)) missing.push("a valid email");
    if (fields.full_name.length < 2) missing.push("your name");
    if (fields.phone.replace(/\D/g, "").length < 7) missing.push("your phone number");
    if (!fields.city || !fields.country) missing.push("your city and country");
    if (!fields.membership_status) missing.push("your membership status");
    if (!fields.employment_status) missing.push("your employment status");
    if (!fields.industry) missing.push("your industry");
    if (!fields.job_title) missing.push("your job title");
    if (!fields.years_experience) missing.push("your years of experience");
    if (skills.length === 0) missing.push("at least one skill");
    if (fields.pitch.length < 10) missing.push("what people can hire you for");
    if (!fields.side_work) missing.push("your side-work answer");
    if (fields.opportunity_types.length === 0) missing.push("the opportunities you are open to");
    if (fields.work_modes.length === 0) missing.push("your preferred work mode");
    if (!fields.consent_directory) missing.push("the data consent");
    if (missing.length > 0) return json({ error: `Please add ${missing.join(", ")}` }, 400);

    // Link to the member (by email) or an existing visitor record, if there is one.
    let profileId: string | null = null;
    let visitorId: string | null = null;
    const { data: members } = await supabase.from("profiles").select("id, email").ilike("email", email);
    const exact = (members ?? []).filter((m) => String(m.email ?? "").trim().toLowerCase() === email);
    if (exact.length === 1) profileId = exact[0].id as string;
    else {
      const { data: visitor } = await supabase
        .from("visitors")
        .select("id")
        .eq("email", email)
        .or("group_tag.is.null,group_tag.neq.TEST")
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();
      visitorId = (visitor?.id as string) ?? null;
    }

    const { data: already } = await supabase.from("talent_profiles").select("id, cv_path").ilike("email", email).maybeSingle();
    const row = { ...fields, profile_id: profileId, visitor_id: visitorId, cv_path: fields.cv_path ?? already?.cv_path ?? null };
    if (already) {
      const { error } = await supabase.from("talent_profiles").update(row).eq("id", already.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from("talent_profiles").insert(row);
      if (error) throw error;
    }

    // A short confirmation email. The form has already saved, so a failure here is only logged.
    try {
      const first = escapeHtml(fields.full_name.split(/\s+/)[0]);
      await new Resend(Deno.env.get("RESEND_API_KEY")!).emails.send({
        from: SENDER,
        to: [email],
        subject: already ? "Your Talent Pool profile is updated" : "You're in The Discovery Talent Pool",
        html: `<p>Hello ${first},</p>
<p>${already ? "We have updated your profile" : "Thank you for joining The Discovery Marketplace Talent Pool"}. As jobs, gigs, collaborations and mentoring opportunities come our way, we will match them with what you shared and reach out when something fits.</p>
<p>Want to change anything? Fill in the form again with the same email and it will update your profile: <a href="${SITE}/talent-pool">${SITE}/talent-pool</a></p>
<p>Join the pool. Get discovered. Level up.<br>The Discovery Lagos</p>`,
      });
    } catch (mailError) {
      console.error("talent-signup email failed:", mailError instanceof Error ? mailError.message : mailError);
    }

    return json({ ok: true, updated: !!already });
  } catch (err) {
    console.error("talent-signup error:", err);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
});

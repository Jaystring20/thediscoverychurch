import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, FileUp, Loader2, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import banner from "@/assets/talent-pool-banner.jpg";
import { MainLayout } from "@/components/layout/MainLayout";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";

// The Discovery Marketplace Talent Pool: a short, step-by-step form. Answers are kept in
// this browser as a draft until sent, so nobody loses their progress.

const MEMBERSHIP = ["Active Member of The Discovery", "Regular Attendee / Community Member", "Alumni / Partner", "Other"];
const EMPLOYMENT = [
  "Employed Full-Time",
  "Employed Part-Time / Contract",
  "Self-Employed / Freelancer / Consultant",
  "Business Owner / Founder",
  "NYSC Corp Member",
  "Student / Intern",
  "Actively Job Hunting / In Transition",
];
const INDUSTRIES = [
  "Tech & Software Development",
  "Product & Design",
  "Finance & Accounting",
  "Marketing, Media & Communications",
  "Human Resources & Operations",
  "Legal & Compliance",
  "Healthcare & Life Sciences",
  "Engineering & Construction",
  "Education & Training",
  "Creative Arts & Entertainment",
  "Consulting & Strategy",
  "Sales & Business Development",
  "Other",
];
const EXPERIENCE = [
  { value: "Less than 1 year (Entry-level / Intern)", label: "Less than 1 year", hint: "Entry-level / Intern" },
  { value: "1-3 years (Junior / Early Career)", label: "1 to 3 years", hint: "Junior / Early career" },
  { value: "4-6 years (Mid-Level)", label: "4 to 6 years", hint: "Mid-level" },
  { value: "7-10 years (Senior)", label: "7 to 10 years", hint: "Senior" },
  { value: "10+ years (Executive / Leadership)", label: "10+ years", hint: "Executive / Leadership" },
];
const SIDE_WORK = [
  "Yes, actively taking side gigs/consulting",
  "Yes, open to select projects depending on bandwidth",
  "No, only open to full-time roles",
  "Not currently available for new commitments",
];
const OPPORTUNITIES = [
  "Full-Time Employment",
  "Part-Time / Contract Roles",
  "Freelance / Short-Term Gigs",
  "Speaking / Teaching / Panelist Opportunities",
  "Mentorship (Looking to mentor others)",
  "Mentorship (Looking to be mentored)",
  "Business Partnerships / Co-founding",
  "None right now (Just want to be listed in the community directory)",
];
const MODES = ["Remote", "Hybrid", "On-site"];

// Suggested skills for each industry, so people can tap instead of type.
const SKILL_SUGGESTIONS: Record<string, string[]> = {
  "Tech & Software Development": ["React.js", "Python", "JavaScript", "Node.js", "Cloud (AWS/Azure)", "Data Analysis", "Mobile Apps", "Cybersecurity", "DevOps", "AI / Machine Learning", "Databases / SQL", "No-code Tools"],
  "Product & Design": ["UI/UX", "Product Management", "Figma", "User Research", "Brand Design", "Prototyping", "Design Systems", "Product Strategy", "Motion Design"],
  "Finance & Accounting": ["Financial Modeling", "Tax Advisory", "Bookkeeping", "Audit", "Investment Analysis", "Excel", "Budgeting", "Financial Reporting", "Risk Management"],
  "Marketing, Media & Communications": ["Content Strategy", "Social Media", "Copywriting", "SEO", "PR", "Video Editing", "Digital Ads", "Email Marketing", "Brand Strategy", "Community Management"],
  "Human Resources & Operations": ["Recruitment", "People Operations", "Payroll", "Project Management", "Supply Chain", "Training & Development", "Employee Relations", "Process Design"],
  "Legal & Compliance": ["Corporate Law", "Contract Drafting", "Regulatory Compliance", "Data Protection", "Litigation", "Intellectual Property", "Legal Research"],
  "Healthcare & Life Sciences": ["Clinical Care", "Public Health", "Pharmacy", "Health Research", "Counselling", "Nursing", "Nutrition", "Mental Health"],
  "Engineering & Construction": ["Civil Engineering", "AutoCAD", "Project Supervision", "Electrical Engineering", "Quantity Surveying", "Mechanical Engineering", "Architecture", "Health & Safety"],
  "Education & Training": ["Teaching", "Curriculum Design", "Coaching", "Public Speaking", "E-learning", "Tech Training / Bootcamps", "Mentoring", "Facilitation", "Instructional Design", "Tutoring"],
  "Creative Arts & Entertainment": ["Event Production", "Photography", "Music", "Graphic Design", "Film Making", "Writing", "Content Creation", "Sound Engineering", "Acting / Drama"],
  "Consulting & Strategy": ["Business Strategy", "Market Research", "Process Improvement", "Change Management", "Business Analysis", "Stakeholder Management"],
  "Sales & Business Development": ["B2B Sales", "Negotiation", "Partnerships", "CRM", "Account Management", "Lead Generation", "Customer Success"],
};
const MAX_INDUSTRIES = 3;
const MAX_SKILLS = 10;

// Mix suggestions from every chosen industry, taking turns so each one is represented up front.
function suggestedSkills(industries: string[], chosen: string[]) {
  const lists = industries.map((i) => SKILL_SUGGESTIONS[i] ?? []);
  const out: string[] = [];
  for (let n = 0; n < Math.max(0, ...lists.map((l) => l.length)); n++) {
    for (const l of lists) if (l[n] && !out.includes(l[n]) && !chosen.includes(l[n])) out.push(l[n]);
  }
  return out;
}

interface Answers {
  email: string;
  full_name: string;
  phone: string;
  city: string;
  country: string;
  membership_status: string;
  membership_other: string;
  employment_status: string;
  industries: string[];
  industry_other: string;
  job_title: string;
  years_experience: string;
  skills: string[];
  pitch: string;
  side_work: string;
  opportunity_types: string[];
  work_modes: string[];
  linkedin_url: string;
  portfolio_url: string;
  endorser: string;
  consent_directory: boolean;
  consent_share: boolean;
}

const EMPTY: Answers = {
  email: "",
  full_name: "",
  phone: "+234 ",
  city: "Lagos",
  country: "Nigeria",
  membership_status: "",
  membership_other: "",
  employment_status: "",
  industries: [],
  industry_other: "",
  job_title: "",
  years_experience: "",
  skills: [],
  pitch: "",
  side_work: "",
  opportunity_types: [],
  work_modes: [],
  linkedin_url: "",
  portfolio_url: "",
  endorser: "",
  consent_directory: false,
  consent_share: false,
};

const DRAFT_KEY = "talent-pool-draft";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const STEPS = ["About you", "Your career", "Your skills", "What you want", "Your work", "Consent"];

function loadDraft(): Answers {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return EMPTY;
    const saved = JSON.parse(raw);
    // Older drafts stored a single industry.
    if (!Array.isArray(saved.industries)) saved.industries = saved.industry ? [saved.industry] : [];
    delete saved.industry;
    return { ...EMPTY, ...saved };
  } catch {
    return EMPTY;
  }
}

// A tappable card for single or multiple choice.
function Choice({ selected, onClick, label, hint }: { selected: boolean; onClick: () => void; label: string; hint?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm transition ${
        selected ? "border-primary bg-primary/10 ring-1 ring-primary" : "hover:border-primary/50 hover:bg-muted/50"
      }`}
    >
      <span>
        <span className="font-medium">{label}</span>
        {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
      </span>
      {selected && <Check className="h-4 w-4 shrink-0 text-primary" />}
    </button>
  );
}

export default function TalentPool() {
  const [a, setA] = useState<Answers>(loadDraft);
  const [step, setStep] = useState(0);
  const [skillInput, setSkillInput] = useState("");
  const [cvPath, setCvPath] = useState<string | null>(null);
  const [cvName, setCvName] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<null | { updated: boolean }>(null);
  const [website, setWebsite] = useState(""); // hidden field for bots

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(a));
    } catch {
      // Drafts are a convenience only.
    }
  }, [a]);

  const set = <K extends keyof Answers>(key: K, value: Answers[K]) => setA((prev) => ({ ...prev, [key]: value }));
  const toggle = (key: "opportunity_types" | "work_modes", value: string) =>
    setA((prev) => {
      const list = prev[key];
      // "None right now" stands alone.
      if (key === "opportunity_types" && value.startsWith("None")) return { ...prev, [key]: list.includes(value) ? [] : [value] };
      const without = list.filter((v) => !v.startsWith("None"));
      return { ...prev, [key]: without.includes(value) ? without.filter((v) => v !== value) : [...without, value] };
    });

  const addSkill = (raw: string) => {
    const parts = raw.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length === 0) return;
    setA((prev) => {
      const next = [...prev.skills];
      for (const p of parts) if (next.length < MAX_SKILLS && !next.some((s) => s.toLowerCase() === p.toLowerCase())) next.push(p.slice(0, 60));
      return { ...prev, skills: next };
    });
    setSkillInput("");
  };

  // What is still missing on each step; empty means the step is complete.
  const missing = useMemo(() => {
    const m: string[][] = [[], [], [], [], [], []];
    if (!EMAIL_PATTERN.test(a.email.trim())) m[0].push("a valid email");
    if (a.full_name.trim().length < 2) m[0].push("your full name");
    if (a.phone.replace(/\D/g, "").length < 7) m[0].push("your WhatsApp number");
    if (!a.city.trim() || !a.country.trim()) m[0].push("your city and country");
    if (!a.membership_status || (a.membership_status === "Other" && !a.membership_other.trim())) m[0].push("your membership status");
    if (!a.employment_status) m[1].push("your employment status");
    if (a.industries.length === 0 || (a.industries.includes("Other") && !a.industry_other.trim())) m[1].push("your industry");
    if (!a.job_title.trim()) m[1].push("your job title");
    if (!a.years_experience) m[1].push("your years of experience");
    if (a.skills.length < 1) m[2].push("at least one skill");
    if (a.pitch.trim().length < 10) m[2].push("what people can hire you for");
    if (!a.side_work) m[2].push("your side-work answer");
    if (a.opportunity_types.length === 0) m[3].push("at least one type of opportunity");
    if (a.work_modes.length === 0) m[3].push("a work mode");
    if (!a.consent_directory) m[5].push("the privacy consent");
    return m;
  }, [a]);

  const next = () => {
    if (missing[step].length > 0) {
      toast.error(`Please add ${missing[step].join(", ")}`);
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const uploadCv = async (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      toast.error("That file is over 10 MB");
      return;
    }
    setUploading(true);
    const { data, error } = await supabase.functions.invoke("talent-signup", { body: { action: "cv_upload", filename: file.name } });
    if (error || data?.error) {
      setUploading(false);
      toast.error(data?.error ?? "Could not upload your CV");
      return;
    }
    const { error: upError } = await supabase.storage.from("talent-cvs").uploadToSignedUrl(data.path, data.token, file);
    setUploading(false);
    if (upError) {
      toast.error("Could not upload your CV. Please try a PDF under 10 MB.");
      return;
    }
    setCvPath(data.path);
    setCvName(file.name);
    toast.success("CV uploaded");
  };

  const submit = async () => {
    const firstGap = missing.findIndex((m) => m.length > 0);
    if (firstGap >= 0) {
      setStep(firstGap);
      toast.error(`Please add ${missing[firstGap].join(", ")}`);
      return;
    }
    setSubmitting(true);
    const { data, error } = await supabase.functions.invoke("talent-signup", {
      body: { action: "submit", ...a, cv_path: cvPath, website },
    });
    setSubmitting(false);
    if (error || data?.error) {
      toast.error(data?.error ?? "Something went wrong. Please try again.");
      return;
    }
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
    setDone({ updated: !!data?.updated });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const suggestions = suggestedSkills(a.industries, a.skills);
  const progress = Math.round(((step + 1) / STEPS.length) * 100);

  return (
    <MainLayout>
      <div className="min-h-screen bg-background">
        <section className="relative overflow-hidden pb-12 pt-24 md:pt-28">
          <div className="absolute inset-0" aria-hidden="true">
            <img src={banner} alt="" className="h-full w-full scale-110 object-cover opacity-60 blur-2xl" />
            <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/85 to-background" />
          </div>
          <div className="container relative z-10 mx-auto max-w-4xl px-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 text-center">
              <div className="overflow-hidden rounded-2xl border border-primary/20 shadow-2xl shadow-primary/20">
                <img
                  src={banner}
                  alt="The Discovery Marketplace Talent Pool"
                  width={1600}
                  height={900}
                  className="aspect-video w-full object-cover"
                />
              </div>
              <h1 className="sr-only">The Discovery Marketplace Talent Pool</h1>
              <p className="mx-auto max-w-2xl text-lg text-muted-foreground md:text-xl">
                As jobs, consulting gigs, collaborations and referrals come our way, we want to connect them to the gifted
                people in our community. Share what you do and what you are looking for. It takes about 3 minutes.
              </p>
            </motion.div>
          </div>
        </section>

        <section className="container mx-auto max-w-2xl px-4 pb-24">
          {done ? (
            <div className="space-y-4 glass-card rounded-2xl p-10 text-center">
              <CheckCircle2 className="mx-auto h-14 w-14 text-green-600" />
              <h2 className="text-2xl font-bold">
                {done.updated ? "Your profile is updated" : `You're in, ${a.full_name.trim().split(" ")[0]}!`}
              </h2>
              <p className="text-muted-foreground">
                We have saved your profile and sent you a confirmation email. When an opportunity matches what you shared,
                we will reach out.
              </p>
              <Button asChild variant="outline">
                <Link to="/">Back to the home page</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-6 glass-card rounded-2xl p-6 sm:p-8">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold">
                    Step {step + 1} of {STEPS.length}: {STEPS[step]}
                  </span>
                  <span className="text-muted-foreground">{progress}%</span>
                </div>
                <Progress value={progress} />
              </div>

              {/* Hidden field only bots fill in */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              {step === 0 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="tp-email">Email</Label>
                    <Input id="tp-email" type="email" autoComplete="email" value={a.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" />
                    <p className="text-xs text-muted-foreground">Already joined? Use the same email to update your profile.</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tp-name">Full name</Label>
                    <Input id="tp-name" autoComplete="name" value={a.full_name} onChange={(e) => set("full_name", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tp-phone">Phone number (WhatsApp)</Label>
                    <Input id="tp-phone" type="tel" autoComplete="tel" value={a.phone} onChange={(e) => set("phone", e.target.value)} />
                    <p className="text-xs text-muted-foreground">Include your country code, e.g. +234 or +44.</p>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="tp-city">City</Label>
                      <Input id="tp-city" value={a.city} onChange={(e) => set("city", e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tp-country">Country</Label>
                      <Input id="tp-country" value={a.country} onChange={(e) => set("country", e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>How are you connected to The Discovery?</Label>
                    <div className="grid gap-2">
                      {MEMBERSHIP.map((m) => (
                        <Choice key={m} label={m} selected={a.membership_status === m} onClick={() => set("membership_status", m)} />
                      ))}
                    </div>
                    {a.membership_status === "Other" && (
                      <Input placeholder="Tell us how" value={a.membership_other} onChange={(e) => set("membership_other", e.target.value)} />
                    )}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <Label>Current employment status</Label>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {EMPLOYMENT.map((e) => (
                        <Choice key={e} label={e} selected={a.employment_status === e} onClick={() => set("employment_status", e)} />
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Your industries</Label>
                    <p className="text-xs text-muted-foreground">
                      Pick up to {MAX_INDUSTRIES}. Work across a few fields? Choose them all and we will suggest skills from each.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {INDUSTRIES.map((i) => {
                        const on = a.industries.includes(i);
                        const full = !on && a.industries.length >= MAX_INDUSTRIES;
                        return (
                          <button
                            key={i}
                            type="button"
                            aria-pressed={on}
                            disabled={full}
                            onClick={() => set("industries", on ? a.industries.filter((x) => x !== i) : [...a.industries, i])}
                            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-40 ${
                              on ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary/50"
                            }`}
                          >
                            {on && <Check className="h-3.5 w-3.5" />}
                            {i}
                          </button>
                        );
                      })}
                    </div>
                    {a.industries.includes("Other") && (
                      <Input placeholder="Your industry" value={a.industry_other} onChange={(e) => set("industry_other", e.target.value)} />
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tp-title">Current job title or role</Label>
                    <Input
                      id="tp-title"
                      value={a.job_title}
                      onChange={(e) => set("job_title", e.target.value)}
                      placeholder="e.g. Product Designer, Corporate Lawyer, Supply Chain Analyst"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Years of experience</Label>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {EXPERIENCE.map((x) => (
                        <Choice key={x.value} label={x.label} hint={x.hint} selected={a.years_experience === x.value} onClick={() => set("years_experience", x.value)} />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="tp-skill">Your top skills (tap the suggestions or type your own, up to 10)</Label>
                    <div className="flex flex-wrap gap-2">
                      {a.skills.map((s) => (
                        <span key={s} className="flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-sm text-primary-foreground">
                          {s}
                          <button type="button" aria-label={`Remove ${s}`} onClick={() => set("skills", a.skills.filter((x) => x !== s))}>
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    {a.skills.length < MAX_SKILLS && (
                      <Input
                        id="tp-skill"
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === ",") {
                            e.preventDefault();
                            addSkill(skillInput);
                          }
                        }}
                        onBlur={() => addSkill(skillInput)}
                        placeholder="Type a skill and press Enter"
                      />
                    )}
                    {suggestions.length > 0 && a.skills.length < MAX_SKILLS && (
                      <div className="flex flex-wrap items-center gap-2">
                        <Sparkles className="h-4 w-4 text-primary" />
                        {suggestions.map((s) => (
                          <button key={s} type="button" onClick={() => addSkill(s)} className="rounded-full border border-dashed px-3 py-1 text-xs hover:border-primary">
                            + {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tp-pitch">What can people hire or recommend you for?</Label>
                    <Textarea
                      id="tp-pitch"
                      rows={4}
                      maxLength={600}
                      value={a.pitch}
                      onChange={(e) => set("pitch", e.target.value)}
                      placeholder="In 2 or 3 sentences: the problems you solve or the services you offer."
                    />
                    <p className="text-right text-xs text-muted-foreground">{a.pitch.length}/600</p>
                  </div>
                  <div className="space-y-2">
                    <Label>Do you offer freelance, consulting or side-project services outside your main job?</Label>
                    <div className="grid gap-2">
                      {SIDE_WORK.map((s) => (
                        <Choice key={s} label={s} selected={a.side_work === s} onClick={() => set("side_work", s)} />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <Label>What opportunities are you open to right now? Choose all that apply.</Label>
                    <div className="grid gap-2">
                      {OPPORTUNITIES.map((o) => (
                        <Choice key={o} label={o} selected={a.opportunity_types.includes(o)} onClick={() => toggle("opportunity_types", o)} />
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Preferred work mode. Choose all that apply.</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {MODES.map((m) => (
                        <Choice key={m} label={m} selected={a.work_modes.includes(m)} onClick={() => toggle("work_modes", m)} />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">All optional, but they help us recommend you with confidence.</p>
                  <div className="space-y-2">
                    <Label htmlFor="tp-linkedin">LinkedIn profile</Label>
                    <Input id="tp-linkedin" value={a.linkedin_url} onChange={(e) => set("linkedin_url", e.target.value)} placeholder="linkedin.com/in/your-name" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tp-portfolio">Portfolio, website, GitHub or Behance</Label>
                    <Input id="tp-portfolio" value={a.portfolio_url} onChange={(e) => set("portfolio_url", e.target.value)} placeholder="yourwebsite.com" />
                  </div>
                  <div className="space-y-2">
                    <Label>CV / Résumé (PDF or Word, up to 10 MB)</Label>
                    {cvName ? (
                      <div className="flex items-center justify-between rounded-lg border px-4 py-3 text-sm">
                        <span className="truncate">{cvName}</span>
                        <Button type="button" size="sm" variant="ghost" onClick={() => { setCvPath(null); setCvName(null); }}>
                          Remove
                        </Button>
                      </div>
                    ) : (
                      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed px-4 py-6 text-sm text-muted-foreground hover:border-primary">
                        {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <FileUp className="h-6 w-6" />}
                        {uploading ? "Uploading..." : "Tap to upload your CV"}
                        <input
                          type="file"
                          className="hidden"
                          accept=".pdf,.doc,.docx"
                          disabled={uploading}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) uploadCv(f);
                            e.target.value = "";
                          }}
                        />
                      </label>
                    )}
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="tp-endorser">Is there a team lead, small group leader or member of The Discovery who can vouch for your work ethic? (optional)</Label>
                    <Input id="tp-endorser" value={a.endorser} onChange={(e) => set("endorser", e.target.value)} placeholder="Their name" />
                  </div>
                  <div className="space-y-3 rounded-lg border bg-muted/30 p-4 text-sm">
                    <p className="font-semibold">Your data and privacy</p>
                    <p>
                      In line with the Nigeria Data Protection Act (NDPA) 2023, The Discovery collects your personal and
                      professional details only to keep our internal talent directory and to match you with relevant job,
                      freelance, consulting or mentorship opportunities.
                    </p>
                    <p>
                      <strong>Who sees your data:</strong> only authorised Talent Pool administrators at The Discovery. We
                      will <strong>never</strong> sell your data or share your contact details or CV with outside recruiters,
                      partners or organisations without first telling you or matching you to a specific opportunity.
                    </p>
                    <p>
                      <strong>Your rights:</strong> your data is kept securely while you are part of the directory, with a
                      check-in every 6 months. You can ask to see, correct, restrict or delete your data at any time by
                      emailing thediscoverymaryland@gmail.com.
                    </p>
                  </div>
                  <Choice
                    selected={a.consent_directory}
                    onClick={() => set("consent_directory", !a.consent_directory)}
                    label="I have read the privacy notice and agree to The Discovery collecting, storing and using my data for talent matching and opportunity referrals. (Required)"
                  />
                  <Choice
                    selected={a.consent_share}
                    onClick={() => set("consent_share", !a.consent_share)}
                    label="I agree to The Discovery sharing my profile and contact details with vetted recruiters, partners or community members when a relevant opportunity comes up. (Optional)"
                  />
                </div>
              )}

              <div className="flex items-center justify-between gap-3 pt-2">
                <Button type="button" variant="outline" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                {step < STEPS.length - 1 ? (
                  <Button type="button" onClick={next}>
                    Next
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button type="button" onClick={submit} disabled={submitting || uploading}>
                    {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Join the Talent Pool
                  </Button>
                )}
              </div>
              <p className="text-center text-xs text-muted-foreground">Your answers are saved on this device as you go.</p>
            </div>
          )}
        </section>
      </div>
    </MainLayout>
  );
}

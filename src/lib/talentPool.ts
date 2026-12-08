// Shared Talent Pool option lists and matching, used by the public form and the admin screens.
// Keep these in step with the lists in supabase/functions/talent-signup/index.ts.

export const INDUSTRIES = [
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

export const OPPORTUNITIES = [
  "Full-Time Employment",
  "Part-Time / Contract Roles",
  "Freelance / Short-Term Gigs",
  "Speaking / Teaching / Panelist Opportunities",
  "Mentorship (Looking to mentor others)",
  "Mentorship (Looking to be mentored)",
  "Business Partnerships / Co-founding",
  "None right now (Just want to be listed in the community directory)",
];

export const MODES = ["Remote", "Hybrid", "On-site"];

// Suggested skills for each industry, so people can tap instead of type.
export const SKILL_SUGGESTIONS: Record<string, string[]> = {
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

export interface MatchableTalent {
  industries: string[] | null;
  industry: string;
  skills: string[];
  opportunity_types: string[];
  work_modes: string[];
  status: string;
  confirmed_at?: string | null;
}
export interface MatchableOpportunity {
  opportunity_type: string;
  industries: string[];
  skills: string[];
  work_mode: string | null;
}
export interface MatchResult {
  score: number;
  reasons: string[];
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9+#]+/g, " ").trim();
// "React" matches "React.js"; "Data Analysis" matches "data analysis".
const sameSkill = (a: string, b: string) => {
  const x = norm(a);
  const y = norm(b);
  return x === y || (x.length > 2 && y.length > 2 && (x.includes(y) || y.includes(x)));
};

// Score how well a person fits an opportunity (0 to 100). People who are archived, already placed,
// or not open to this kind of opportunity score 0 so they are never suggested.
export function matchTalent(t: MatchableTalent, o: MatchableOpportunity): MatchResult {
  if (t.status === "archived" || t.status === "placed") return { score: 0, reasons: [] };
  const wantsIt = t.opportunity_types.includes(o.opportunity_type);
  const directoryOnly = t.opportunity_types.some((x) => x.startsWith("None"));
  if (!wantsIt || directoryOnly) return { score: 0, reasons: [] };

  const reasons: string[] = ["Open to " + o.opportunity_type.split(" (")[0].toLowerCase()];
  let score = 30;

  const theirIndustries = t.industries?.length ? t.industries : [t.industry];
  const sharedIndustries = o.industries.filter((i) => theirIndustries.includes(i));
  if (o.industries.length === 0) score += 15;
  else if (sharedIndustries.length > 0) {
    score += 25;
    reasons.push(sharedIndustries.join(", "));
  }

  const sharedSkills = o.skills.filter((s) => t.skills.some((ts) => sameSkill(s, ts)));
  if (o.skills.length === 0) score += 15;
  else {
    score += Math.round((35 * sharedSkills.length) / o.skills.length);
    if (sharedSkills.length) reasons.push(`${sharedSkills.length} of ${o.skills.length} skills: ${sharedSkills.join(", ")}`);
  }

  if (!o.work_mode || t.work_modes.includes(o.work_mode)) {
    score += 10;
    if (o.work_mode) reasons.push(o.work_mode);
  }
  // Profiles nobody has confirmed in 7+ months may be out of date, so they rank lower.
  if (t.confirmed_at && Date.now() - new Date(t.confirmed_at).getTime() > 213 * 86400000) {
    score -= 15;
    reasons.push("profile not confirmed in 7+ months");
  }
  return { score: Math.max(0, Math.min(100, score)), reasons };
}

import { useCallback, useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { ArrowLeft, Check, Copy, Loader2, Mail, Pencil, Plus, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { INDUSTRIES, MODES, OPPORTUNITIES, SKILL_SUGGESTIONS, matchTalent, type MatchableTalent } from "@/lib/talentPool";

const SITE = "https://www.thediscoverylagos.org";
const OPP_TYPES = OPPORTUNITIES.filter((o) => !o.startsWith("None"));
const OPP_STATUSES = ["draft", "open", "closed", "filled"] as const;
const MATCH_STATUSES = ["suggested", "notified", "interested", "shortlisted", "placed", "declined"] as const;
const MIN_SCORE = 50; // Below this, people are not suggested.
const MAX_NOTIFY = 50;

interface Opportunity {
  id: string;
  title: string;
  organisation: string | null;
  opportunity_type: string;
  industries: string[];
  skills: string[];
  work_mode: string | null;
  location: string | null;
  description: string;
  compensation: string | null;
  deadline: string | null;
  status: (typeof OPP_STATUSES)[number];
  created_at: string;
}
interface Talent extends MatchableTalent {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  job_title: string;
  city: string;
}
interface Match {
  id: string;
  opportunity_id: string;
  talent_id: string;
  score: number;
  status: (typeof MATCH_STATUSES)[number];
  notified_at: string | null;
  interested_at: string | null;
}

// Untyped access for the new tables (not in the generated types yet).
interface Query extends PromiseLike<{ data: unknown; error: unknown }> {
  order(column: string, options?: { ascending: boolean }): Query;
  eq(column: string, value: unknown): Query;
  select(columns: string): Query;
  single(): Query;
}
interface Db {
  from(table: string): {
    select(columns: string): Query;
    insert(row: Record<string, unknown>): Query;
    update(row: Record<string, unknown>): Query;
  };
}
const db = supabase as unknown as Db;

const EMPTY_FORM = {
  title: "",
  organisation: "",
  opportunity_type: OPP_TYPES[0],
  industries: [] as string[],
  skills: [] as string[],
  work_mode: "",
  location: "",
  compensation: "",
  deadline: "",
  description: "",
};
type Form = typeof EMPTY_FORM;

const statusColour: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  open: "bg-green-600 text-white",
  closed: "bg-slate-500 text-white",
  filled: "bg-primary text-primary-foreground",
  suggested: "bg-muted text-muted-foreground",
  notified: "bg-sky-600 text-white",
  interested: "bg-amber-500 text-black",
  shortlisted: "bg-violet-600 text-white",
  placed: "bg-green-600 text-white",
  declined: "bg-slate-400 text-white",
};

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs transition ${
        on ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary/50"
      }`}
    >
      {on && <Check className="h-3 w-3" />}
      {children}
    </button>
  );
}

// Post opportunities, see who in the Talent Pool fits, email them, and track responses.
export function TalentOpportunitiesManagement() {
  const [opps, setOpps] = useState<Opportunity[]>([]);
  const [talent, setTalent] = useState<Talent[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<null | { id: string | null; form: Form }>(null);
  const [skillInput, setSkillInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [o, t, m] = await Promise.all([
      db.from("talent_opportunities").select("*").order("created_at", { ascending: false }),
      db.from("talent_profiles").select("id, full_name, email, phone, job_title, city, industry, industries, skills, opportunity_types, work_modes, status, confirmed_at"),
      db.from("talent_matches").select("*"),
    ]);
    if (o.error || t.error || m.error) {
      console.error("Opportunities load failed:", o.error ?? t.error ?? m.error);
      toast.error("Could not load opportunities");
    }
    setOpps((o.data as Opportunity[]) ?? []);
    setTalent((t.data as Talent[]) ?? []);
    setMatches((m.data as Match[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const selected = opps.find((o) => o.id === selectedId) ?? null;

  // Everyone worth showing for the selected opportunity: good matches plus anyone already in the pipeline.
  const candidates = useMemo(() => {
    if (!selected) return [];
    const existing = new Map(matches.filter((m) => m.opportunity_id === selected.id).map((m) => [m.talent_id, m]));
    return talent
      .map((t) => ({ t, result: matchTalent(t, selected), match: existing.get(t.id) ?? null }))
      .filter((c) => c.match || c.result.score >= MIN_SCORE)
      .sort((a, b) => {
        // People who responded first, then by score.
        const rank = (c: typeof a) => (c.match && !["suggested", "notified"].includes(c.match.status) ? 1 : 0);
        return rank(b) - rank(a) || b.result.score - a.result.score;
      });
  }, [selected, talent, matches]);

  const countsFor = (id: string) => {
    const mine = matches.filter((m) => m.opportunity_id === id);
    const opp = opps.find((o) => o.id === id)!;
    return {
      matched: talent.filter((t) => matchTalent(t, opp).score >= MIN_SCORE).length,
      notified: mine.filter((m) => m.notified_at).length,
      interested: mine.filter((m) => ["interested", "shortlisted", "placed"].includes(m.status)).length,
    };
  };

  const startNew = () => {
    setEditing({ id: null, form: { ...EMPTY_FORM } });
    setSkillInput("");
  };
  const startEdit = (o: Opportunity) => {
    setEditing({
      id: o.id,
      form: {
        title: o.title,
        organisation: o.organisation ?? "",
        opportunity_type: o.opportunity_type,
        industries: o.industries,
        skills: o.skills,
        work_mode: o.work_mode ?? "",
        location: o.location ?? "",
        compensation: o.compensation ?? "",
        deadline: o.deadline ?? "",
        description: o.description,
      },
    });
    setSkillInput("");
  };
  const setField = <K extends keyof Form>(key: K, value: Form[K]) =>
    setEditing((e) => (e ? { ...e, form: { ...e.form, [key]: value } } : e));
  const toggleIn = (key: "industries" | "skills", value: string) =>
    setEditing((e) => {
      if (!e) return e;
      const list = e.form[key];
      return { ...e, form: { ...e.form, [key]: list.includes(value) ? list.filter((x) => x !== value) : [...list, value] } };
    });
  const addSkill = () => {
    const parts = skillInput.split(",").map((s) => s.trim()).filter(Boolean);
    setEditing((e) => (e ? { ...e, form: { ...e.form, skills: [...new Set([...e.form.skills, ...parts])].slice(0, 12) } } : e));
    setSkillInput("");
  };

  const save = async (publish: boolean) => {
    if (!editing) return;
    const f = editing.form;
    if (!f.title.trim() || f.description.trim().length < 10) {
      toast.error("Add a title and a short description");
      return;
    }
    setSaving(true);
    const row: Record<string, unknown> = {
      title: f.title.trim(),
      organisation: f.organisation.trim() || null,
      opportunity_type: f.opportunity_type,
      industries: f.industries,
      skills: f.skills,
      work_mode: f.work_mode || null,
      location: f.location.trim() || null,
      compensation: f.compensation.trim() || null,
      deadline: f.deadline || null,
      description: f.description.trim(),
      updated_at: new Date().toISOString(),
    };
    if (publish) row.status = "open";
    let id = editing.id;
    if (id) {
      const { error } = await db.from("talent_opportunities").update(row).eq("id", id);
      if (error) {
        console.error(error);
        toast.error("Could not save");
        setSaving(false);
        return;
      }
    } else {
      const { data: auth } = await supabase.auth.getUser();
      const { data, error } = await db
        .from("talent_opportunities")
        .insert({ ...row, status: publish ? "open" : "draft", created_by: auth.user?.id ?? null })
        .select("id")
        .single();
      if (error || !data) {
        console.error(error);
        toast.error("Could not save");
        setSaving(false);
        return;
      }
      id = (data as { id: string }).id;
    }
    setSaving(false);
    setEditing(null);
    toast.success(publish ? "Opportunity is open" : "Saved as a draft");
    await load();
    setSelectedId(id);
    setPicked(new Set());
  };

  const setOppStatus = async (o: Opportunity, status: string) => {
    const { error } = await db.from("talent_opportunities").update({ status, updated_at: new Date().toISOString() }).eq("id", o.id);
    if (error) toast.error("Could not update");
    else setOpps((list) => list.map((x) => (x.id === o.id ? { ...x, status: status as Opportunity["status"] } : x)));
  };

  const setMatchStatus = async (talentId: string, status: string, score: number) => {
    if (!selected) return;
    const existing = matches.find((m) => m.opportunity_id === selected.id && m.talent_id === talentId);
    const now = new Date().toISOString();
    const res = existing
      ? await db.from("talent_matches").update({ status, updated_at: now }).eq("id", existing.id)
      : await db.from("talent_matches").insert({ opportunity_id: selected.id, talent_id: talentId, score, status });
    if (res.error) toast.error("Could not update");
    else load();
  };

  const notify = async () => {
    if (!selected) return;
    const chosen = candidates.filter((c) => picked.has(c.t.id)).slice(0, MAX_NOTIFY);
    if (chosen.length === 0) return;
    setSending(true);
    const { data, error } = await supabase.functions.invoke("talent-opportunities", {
      body: {
        action: "notify",
        opportunity_id: selected.id,
        matches: chosen.map((c) => ({ talent_id: c.t.id, score: c.result.score })),
      },
    });
    setSending(false);
    if (error || data?.error) {
      toast.error(data?.error ?? "Could not send the emails");
      return;
    }
    toast.success(`Emailed ${data.sent} ${data.sent === 1 ? "person" : "people"}${data.failed ? ` (${data.failed} failed)` : ""}`);
    setPicked(new Set());
    load();
  };

  const copy = (text: string, what: string) => {
    navigator.clipboard.writeText(text).then(() => toast.success(`${what} copied`));
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // ---------- Create / edit ----------
  if (editing) {
    const f = editing.form;
    const suggestions = [...new Set(f.industries.flatMap((i) => SKILL_SUGGESTIONS[i] ?? []))].filter((s) => !f.skills.includes(s));
    const preview = talent.filter(
      (t) => matchTalent(t, { ...f, work_mode: f.work_mode || null }).score >= MIN_SCORE,
    ).length;
    return (
      <Card>
        <CardHeader>
          <CardTitle>{editing.id ? "Edit opportunity" : "New opportunity"}</CardTitle>
          <CardDescription>
            Fill in what the role needs. As you pick industries and skills, we count who in the pool fits.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="op-title">Title</Label>
              <Input id="op-title" value={f.title} onChange={(e) => setField("title", e.target.value)} placeholder="e.g. Frontend Developer (React)" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="op-org">Organisation (optional)</Label>
              <Input id="op-org" value={f.organisation} onChange={(e) => setField("organisation", e.target.value)} placeholder="Who is offering it" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Type</Label>
            <div className="flex flex-wrap gap-2">
              {OPP_TYPES.map((t) => (
                <Chip key={t} on={f.opportunity_type === t} onClick={() => setField("opportunity_type", t)}>
                  {t}
                </Chip>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Industries</Label>
            <div className="flex flex-wrap gap-2">
              {INDUSTRIES.filter((i) => i !== "Other").map((i) => (
                <Chip key={i} on={f.industries.includes(i)} onClick={() => toggleIn("industries", i)}>
                  {i}
                </Chip>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="op-skill">Skills needed</Label>
            {f.skills.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {f.skills.map((s) => (
                  <Badge key={s} variant="secondary" className="gap-1">
                    {s}
                    <button type="button" aria-label={`Remove ${s}`} onClick={() => toggleIn("skills", s)}>
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
            <Input
              id="op-skill"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === ",") {
                  e.preventDefault();
                  addSkill();
                }
              }}
              onBlur={addSkill}
              placeholder="Type a skill and press Enter"
            />
            {suggestions.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                {suggestions.map((s) => (
                  <button key={s} type="button" onClick={() => toggleIn("skills", s)} className="rounded-full border border-dashed px-3 py-1 text-xs hover:border-primary">
                    + {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Work mode</Label>
              <div className="flex flex-wrap gap-2">
                {["", ...MODES].map((m) => (
                  <Chip key={m || "any"} on={f.work_mode === m} onClick={() => setField("work_mode", m)}>
                    {m || "Any"}
                  </Chip>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="op-loc">Location (optional)</Label>
              <Input id="op-loc" value={f.location} onChange={(e) => setField("location", e.target.value)} placeholder="e.g. Lekki, Lagos" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="op-pay">Pay or budget (optional)</Label>
              <Input id="op-pay" value={f.compensation} onChange={(e) => setField("compensation", e.target.value)} placeholder="e.g. ₦400k to ₦600k monthly" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="op-deadline">Closing date (optional)</Label>
              <Input id="op-deadline" type="date" value={f.deadline} onChange={(e) => setField("deadline", e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="op-desc">Description</Label>
            <Textarea
              id="op-desc"
              rows={6}
              value={f.description}
              onChange={(e) => setField("description", e.target.value)}
              placeholder="What the work is, who it suits, and anything people should know before saying they're interested."
            />
          </div>

          <div className="rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-sm">
            <span className="font-semibold">{preview}</span> {preview === 1 ? "person" : "people"} in the Talent Pool fit this right now.
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onClick={() => setEditing(null)} disabled={saving}>
              Cancel
            </Button>
            <Button variant="outline" onClick={() => save(false)} disabled={saving}>
              Save as draft
            </Button>
            <Button onClick={() => save(true)} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editing.id ? "Save and keep open" : "Publish"}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // ---------- One opportunity and its matches ----------
  if (selected) {
    const publicLink = `${SITE}/talent-pool/opportunities/${selected.id}`;
    const notifiable = candidates.filter((c) => !c.match?.notified_at && !["declined", "placed"].includes(c.match?.status ?? ""));
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" onClick={() => setSelectedId(null)}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          All opportunities
        </Button>
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle>{selected.title}</CardTitle>
                <CardDescription>
                  {[selected.organisation, selected.opportunity_type, selected.work_mode, selected.location].filter(Boolean).join(" · ")}
                </CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                  value={selected.status}
                  onChange={(e) => setOppStatus(selected, e.target.value)}
                  aria-label="Opportunity status"
                >
                  {OPP_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s[0].toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
                <Button size="sm" variant="outline" onClick={() => startEdit(selected)}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit
                </Button>
                <Button size="sm" variant="outline" onClick={() => copy(publicLink, "Link")} disabled={selected.status !== "open"}>
                  <Copy className="mr-2 h-4 w-4" />
                  Copy link
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {selected.skills.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {selected.skills.map((s) => (
                  <Badge key={s} variant="secondary">
                    {s}
                  </Badge>
                ))}
              </div>
            )}
            {selected.status !== "open" && (
              <p className="text-muted-foreground">Set this to Open to show it on the website and email matches.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="text-lg">People who fit ({candidates.length})</CardTitle>
                <CardDescription>Ranked by how well their profile matches. Tick people and email them the opportunity.</CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setPicked(new Set(notifiable.slice(0, MAX_NOTIFY).map((c) => c.t.id)))}
                  disabled={notifiable.length === 0}
                >
                  Select not yet emailed ({Math.min(notifiable.length, MAX_NOTIFY)})
                </Button>
                <Button size="sm" onClick={notify} disabled={picked.size === 0 || sending || selected.status !== "open"}>
                  {sending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2 h-4 w-4" />}
                  Email {picked.size || ""} {picked.size === 1 ? "person" : "people"}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {candidates.length === 0 && (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Nobody in the pool fits yet. Try fewer skills, or share the public link so people can raise their hand.
              </p>
            )}
            {candidates.map(({ t, result, match }) => (
              <div key={t.id} className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-primary"
                  aria-label={`Select ${t.full_name}`}
                  checked={picked.has(t.id)}
                  onChange={() =>
                    setPicked((p) => {
                      const next = new Set(p);
                      if (next.has(t.id)) next.delete(t.id);
                      else next.add(t.id);
                      return next;
                    })
                  }
                />
                <div className="min-w-[12rem] flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{t.full_name}</span>
                    <span className="rounded bg-primary/10 px-1.5 py-0.5 text-xs font-semibold text-primary">{result.score}%</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t.job_title} · {t.city}
                  </p>
                  {result.reasons.length > 0 && <p className="text-xs text-muted-foreground">{result.reasons.join(" · ")}</p>}
                  {match?.notified_at && (
                    <p className="text-xs text-muted-foreground">Emailed {format(new Date(match.notified_at), "d MMM")}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <a href={`tel:${t.phone}`} className="text-xs text-primary underline-offset-2 hover:underline">
                    {t.phone}
                  </a>
                  <select
                    className={`h-8 rounded-md border-0 px-2 text-xs font-medium ${statusColour[match?.status ?? "suggested"]}`}
                    value={match?.status ?? "suggested"}
                    onChange={(e) => setMatchStatus(t.id, e.target.value, result.score)}
                    aria-label={`Status for ${t.full_name}`}
                  >
                    {MATCH_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s[0].toUpperCase() + s.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  // ---------- List ----------
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Opportunities</CardTitle>
              <CardDescription>
                Post a job, gig or mentoring need. We rank who in the pool fits, you email them, and they respond on the website.
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => copy(`${SITE}/talent-pool/opportunities`, "Board link")}>
                <Copy className="mr-2 h-4 w-4" />
                Copy board link
              </Button>
              <Button size="sm" onClick={startNew}>
                <Plus className="mr-2 h-4 w-4" />
                New opportunity
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {opps.length === 0 && (
        <p className="py-10 text-center text-sm text-muted-foreground">No opportunities yet. Post the first one.</p>
      )}
      {opps.map((o) => {
        const c = countsFor(o.id);
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => {
              setSelectedId(o.id);
              setPicked(new Set());
            }}
            className="flex w-full flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-4 text-left transition hover:border-primary/50"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{o.title}</span>
                <span className={`rounded px-1.5 py-0.5 text-xs font-medium ${statusColour[o.status]}`}>{o.status}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {[o.organisation, o.opportunity_type, o.work_mode].filter(Boolean).join(" · ")}
                {o.deadline && ` · closes ${format(new Date(o.deadline), "d MMM")}`}
              </p>
            </div>
            <div className="flex gap-4 text-center text-xs">
              <div>
                <div className="text-lg font-bold">{c.matched}</div>fit
              </div>
              <div>
                <div className="text-lg font-bold">{c.notified}</div>emailed
              </div>
              <div>
                <div className="text-lg font-bold text-amber-600">{c.interested}</div>interested
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

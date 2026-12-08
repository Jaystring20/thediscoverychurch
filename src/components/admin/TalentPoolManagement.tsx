import { useCallback, useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { Copy, Download, ExternalLink, FileText, Loader2, Phone, Search } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { TalentPoolOutreach } from "@/components/admin/TalentPoolOutreach";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const SITE = "https://www.thediscoverylagos.org";
const STATUSES = ["new", "reviewed", "active", "placed", "archived"] as const;

interface Talent {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  city: string;
  country: string;
  membership_status: string;
  employment_status: string;
  industry: string;
  industries: string[] | null;
  job_title: string;
  years_experience: string;
  skills: string[];
  pitch: string;
  side_work: string;
  opportunity_types: string[];
  work_modes: string[];
  linkedin_url: string | null;
  portfolio_url: string | null;
  cv_path: string | null;
  endorser: string | null;
  consent_share: boolean;
  status: (typeof STATUSES)[number];
  created_at: string;
}

// Untyped access for the new table (not in the generated types yet).
interface Query extends PromiseLike<{ data: unknown; error: unknown }> {
  order(column: string, options?: { ascending: boolean }): Query;
  eq(column: string, value: unknown): Query;
}
interface Db {
  from(table: string): {
    select(columns: string): Query;
    update(row: Record<string, unknown>): { eq(column: string, value: unknown): PromiseLike<{ error: unknown }> };
  };
}
const db = supabase as unknown as Db;

const shortExperience = (v: string) => v.split(" (")[0];

// Admin view of the Talent Pool: search by skill, filter, open CVs, set status, export.
export function TalentPoolManagement() {
  const [rows, setRows] = useState<Talent[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [industry, setIndustry] = useState("");
  const [opportunity, setOpportunity] = useState("");
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await db.from("talent_profiles").select("*").order("created_at", { ascending: false });
    if (error) {
      console.error("Talent load failed:", error);
      toast.error("Could not load the Talent Pool");
    } else setRows((data as Talent[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const industries = useMemo(() => [...new Set(rows.flatMap((r) => (r.industries?.length ? r.industries : [r.industry])))].sort(), [rows]);
  const opportunities = useMemo(() => [...new Set(rows.flatMap((r) => r.opportunity_types))].sort(), [rows]);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (industry && !(r.industries?.length ? r.industries : [r.industry]).includes(industry)) return false;
      if (opportunity && !r.opportunity_types.includes(opportunity)) return false;
      if (status && r.status !== status) return false;
      if (!q) return true;
      return [r.full_name, r.job_title, r.pitch, r.city, ...r.skills].some((v) => v.toLowerCase().includes(q));
    });
  }, [rows, search, industry, opportunity, status]);

  // Top skills across the pool, to see strengths and gaps at a glance.
  const topSkills = useMemo(() => {
    const count: Record<string, number> = {};
    for (const r of rows) for (const s of r.skills) count[s.toLowerCase()] = (count[s.toLowerCase()] ?? 0) + 1;
    return Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 12);
  }, [rows]);

  const setRowStatus = async (r: Talent, value: string) => {
    const { error } = await db.from("talent_profiles").update({ status: value, updated_at: new Date().toISOString() }).eq("id", r.id);
    if (error) {
      toast.error("Could not update the status");
      return;
    }
    setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, status: value as Talent["status"] } : x)));
  };

  const openCv = async (path: string) => {
    const { data, error } = await supabase.storage.from("talent-cvs").createSignedUrl(path, 300);
    if (error || !data) {
      toast.error("Could not open the CV");
      return;
    }
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${SITE}/talent-pool`);
      toast.success("Talent Pool link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  };

  const exportCsv = () => {
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const head = ["Name", "Email", "Phone", "City", "Country", "Membership", "Employment", "Industry", "Job title", "Experience", "Skills", "Pitch", "Side work", "Open to", "Work mode", "LinkedIn", "Portfolio", "Endorser", "Can share with partners", "Status", "Joined"];
    const lines = [
      head.join(","),
      ...shown.map((r) =>
        [r.full_name, r.email, r.phone, r.city, r.country, r.membership_status, r.employment_status, r.industry, r.job_title, r.years_experience, r.skills.join("; "), r.pitch, r.side_work, r.opportunity_types.join("; "), r.work_modes.join("; "), r.linkedin_url, r.portfolio_url, r.endorser, r.consent_share ? "Yes" : "No", r.status, r.created_at.slice(0, 10)]
          .map(esc)
          .join(","),
      ),
    ];
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "talent-pool.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const count = (s: string) => rows.filter((r) => r.status === s).length;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>The Discovery Marketplace Talent Pool</CardTitle>
          <CardDescription>
            Everyone who joined through the website form. Share the link anywhere: {SITE}/talent-pool
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-6">
            <div className="rounded-md border p-3">
              <div className="text-2xl font-bold">{rows.length}</div>
              <div className="text-xs text-muted-foreground">In the pool</div>
            </div>
            {STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => setStatus(status === s ? "" : s)}
                className={`rounded-md border p-3 text-left ${status === s ? "border-primary bg-primary/5" : ""}`}
              >
                <div className="text-2xl font-bold">{count(s)}</div>
                <div className="text-xs capitalize text-muted-foreground">{s}</div>
              </button>
            ))}
          </div>
          {topSkills.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">Top skills:</span>
              {topSkills.map(([s, n]) => (
                <button key={s} onClick={() => setSearch(s)}>
                  <Badge variant="outline">
                    {s} · {n}
                  </Badge>
                </button>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={copyLink}>
              <Copy className="mr-2 h-4 w-4" />
              Copy form link
            </Button>
            <Button size="sm" variant="outline" onClick={exportCsv} disabled={shown.length === 0}>
              <Download className="mr-2 h-4 w-4" />
              Export CSV ({shown.length})
            </Button>
          </div>
        </CardContent>
      </Card>

      <TalentPoolOutreach />

      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-[14rem] flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input className="pl-8" placeholder="Search skill, role, name or city" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="h-10 rounded-md border border-input bg-background px-2 text-sm" value={industry} onChange={(e) => setIndustry(e.target.value)}>
          <option value="">All industries</option>
          {industries.map((i) => (
            <option key={i} value={i}>
              {i}
            </option>
          ))}
        </select>
        <select className="h-10 rounded-md border border-input bg-background px-2 text-sm" value={opportunity} onChange={(e) => setOpportunity(e.target.value)}>
          <option value="">Any opportunity</option>
          {opportunities.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>

      {shown.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {rows.length === 0 ? "Nobody has joined yet. Share the form link to get started." : "Nobody matches these filters."}
        </p>
      ) : (
        <div className="space-y-3">
          {shown.map((r) => (
            <div key={r.id} className="rounded-lg border p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <button className="text-left" onClick={() => setOpen(open === r.id ? null : r.id)}>
                  <div className="font-semibold">{r.full_name}</div>
                  <div className="text-sm text-muted-foreground">
                    {r.job_title} · {r.industry} · {shortExperience(r.years_experience)} · {r.city}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {r.skills.map((s) => (
                      <Badge key={s} variant="secondary">
                        {s}
                      </Badge>
                    ))}
                  </div>
                </button>
                <select
                  className="h-9 rounded-md border border-input bg-background px-2 text-sm capitalize"
                  value={r.status}
                  onChange={(e) => setRowStatus(r, e.target.value)}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              {open === r.id && (
                <div className="mt-4 space-y-3 border-t pt-4 text-sm">
                  <p>{r.pitch}</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div><span className="text-muted-foreground">Employment:</span> {r.employment_status}</div>
                    <div><span className="text-muted-foreground">Membership:</span> {r.membership_status}</div>
                    <div><span className="text-muted-foreground">Side work:</span> {r.side_work}</div>
                    <div><span className="text-muted-foreground">Work mode:</span> {r.work_modes.join(", ")}</div>
                    <div className="sm:col-span-2"><span className="text-muted-foreground">Open to:</span> {r.opportunity_types.join(", ")}</div>
                    {r.endorser && <div><span className="text-muted-foreground">Can vouch:</span> {r.endorser}</div>}
                    <div><span className="text-muted-foreground">Share with partners:</span> {r.consent_share ? "Yes" : "No, ask first"}</div>
                    <div><span className="text-muted-foreground">Joined:</span> {format(new Date(r.created_at), "d MMM yyyy")}</div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button asChild size="sm" variant="outline">
                      <a href={`tel:${r.phone}`}>
                        <Phone className="mr-2 h-4 w-4" />
                        {r.phone}
                      </a>
                    </Button>
                    <Button asChild size="sm" variant="outline">
                      <a href={`mailto:${r.email}`}>{r.email}</a>
                    </Button>
                    {r.linkedin_url && (
                      <Button asChild size="sm" variant="outline">
                        <a href={r.linkedin_url} target="_blank" rel="noopener noreferrer">
                          LinkedIn <ExternalLink className="ml-1 h-3 w-3" />
                        </a>
                      </Button>
                    )}
                    {r.portfolio_url && (
                      <Button asChild size="sm" variant="outline">
                        <a href={r.portfolio_url} target="_blank" rel="noopener noreferrer">
                          Portfolio <ExternalLink className="ml-1 h-3 w-3" />
                        </a>
                      </Button>
                    )}
                    {r.cv_path && (
                      <Button size="sm" variant="outline" onClick={() => openCv(r.cv_path!)}>
                        <FileText className="mr-2 h-4 w-4" />
                        Open CV
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Phone, Download, CheckCheck } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

interface Person {
  person_id: string;
  kind: "member" | "visitor";
  profile_id: string | null;
  visitor_id: string | null;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  visits: number;
  last_visit: string | null;
  sundays_since: number;
  stage: string;
  care_reason: string | null;
  last_contacted_at: string | null;
  case_id: string | null;
  assigned_to: string | null;
  assigned_name: string | null;
}
interface Leader {
  id: string;
  full_name: string | null;
}

// Untyped access for the new view and table (not in the generated types yet).
interface Query extends PromiseLike<{ data: unknown; error: unknown }> {
  order(column: string, options?: { ascending: boolean }): Query;
}
interface Db {
  from(table: string): {
    select(columns: string): Query;
    insert(row: Record<string, unknown>): PromiseLike<{ error: unknown }>;
  };
}
const db = supabase as unknown as Db;

const STAGES: { key: string; label: string; hint: string }[] = [
  { key: "first_visit", label: "First visit", hint: "Came once" },
  { key: "returning", label: "Returning", hint: "Came twice" },
  { key: "regular", label: "Regular", hint: "Three or more" },
  { key: "slipping", label: "Slipping", hint: "Missed 2-3 Sundays" },
  { key: "lapsed", label: "Lapsed", hint: "Missed 4+ Sundays" },
];

const REASONS: Record<string, string> = {
  first_not_returned: "Came once, not back",
  slipping: "Missed 2-3 Sundays",
  lapsed: "Missed 4+ Sundays",
};

const stageVariant = (stage: string): "default" | "secondary" | "outline" | "destructive" =>
  stage === "lapsed" ? "destructive" : stage === "slipping" ? "default" : stage === "regular" ? "secondary" : "outline";

const RECENT_DAYS = 7;

// The admin's "people to care for" screen: where everyone is on the journey from first
// visit to regular, and who has gone quiet and needs a call.
export function PeopleToCare() {
  const { user } = useAuth();
  const [people, setPeople] = useState<Person[]>([]);
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [loading, setLoading] = useState(true);
  const [stageFilter, setStageFilter] = useState<string>("needs_care");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await db
      .from("person_journey")
      .select(
        "person_id, kind, profile_id, visitor_id, full_name, phone, email, visits, last_visit, sundays_since, stage, care_reason, last_contacted_at, case_id, assigned_to, assigned_name"
      )
      .order("sundays_since", { ascending: false });
    if (error) {
      console.error("Error loading journey:", error);
      toast.error("Could not load the care list");
    } else {
      setPeople(((data as Person[]) ?? []).filter((p) => p.stage !== "not_yet_seen"));
    }
    setLoading(false);
  }, []);

  const loadLeaders = useCallback(async () => {
    const { data: roles } = await supabase.from("user_roles").select("user_id").eq("role", "leader");
    const ids = (roles ?? []).map((r) => r.user_id);
    if (ids.length === 0) return setLeaders([]);
    const { data } = await supabase.from("profiles").select("id, full_name").in("id", ids);
    setLeaders((data as Leader[]) ?? []);
  }, []);

  useEffect(() => {
    load();
    loadLeaders();
  }, [load, loadLeaders]);

  const recentlyContacted = (p: Person) =>
    !!p.last_contacted_at && Date.now() - new Date(p.last_contacted_at).getTime() < RECENT_DAYS * 86_400_000;

  const needsCare = useMemo(() => people.filter((p) => p.care_reason && !recentlyContacted(p)), [people]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const p of people) c[p.stage] = (c[p.stage] ?? 0) + 1;
    return c;
  }, [people]);

  const shown = useMemo(() => {
    if (stageFilter === "needs_care") return needsCare;
    if (stageFilter === "all") return people;
    return people.filter((p) => p.stage === stageFilter);
  }, [people, needsCare, stageFilter]);

  const assign = async (p: Person, leaderId: string) => {
    if (!leaderId || !user) return;
    setBusyId(p.person_id);
    try {
      if (p.case_id) {
        const { error } = await supabase
          .from("follow_up_cases")
          .update({ assigned_to: leaderId, updated_at: new Date().toISOString() })
          .eq("id", p.case_id);
        if (error) throw error;
        await supabase.from("follow_up_events").insert({
          case_id: p.case_id,
          action: "reassigned",
          from_user: p.assigned_to,
          to_user: leaderId,
          actor: user.id,
        });
      } else {
        const { data: created, error } = await supabase
          .from("follow_up_cases")
          .insert(
            p.profile_id
              ? { profile_id: p.profile_id, assigned_to: leaderId, created_by: user.id }
              : { visitor_id: p.visitor_id, assigned_to: leaderId, created_by: user.id }
          )
          .select("id")
          .single();
        if (error || !created) throw error ?? new Error("no case");
        await supabase.from("follow_up_events").insert({
          case_id: created.id,
          action: "assigned",
          from_user: null,
          to_user: leaderId,
          actor: user.id,
        });
      }
      toast.success("Assigned. They will see it on their leader page.");
      await load();
    } catch (err) {
      console.error("Assign failed:", err);
      toast.error("Could not assign this person");
    }
    setBusyId(null);
  };

  const markContacted = async (p: Person) => {
    if (!user) return;
    setBusyId(p.person_id);
    const { error } = await db.from("care_log").insert({
      ...(p.profile_id ? { profile_id: p.profile_id } : { visitor_id: p.visitor_id }),
      note: notes[p.person_id]?.trim() || null,
      created_by: user.id,
    });
    setBusyId(null);
    if (error) {
      console.error("Care log failed:", error);
      toast.error("Could not save");
      return;
    }
    setNotes((prev) => ({ ...prev, [p.person_id]: "" }));
    toast.success("Marked as contacted");
    load();
  };

  const exportCsv = () => {
    const esc = (v: string | number | null) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [
      ["Name", "Type", "Stage", "Visits", "Last visit", "Sundays missed", "Phone", "Email", "Assigned to"].join(","),
      ...shown.map((p) =>
        [
          p.full_name,
          p.kind,
          p.stage,
          p.visits,
          p.last_visit ? p.last_visit.slice(0, 10) : "",
          p.sundays_since,
          p.phone,
          p.email,
          p.assigned_name,
        ]
          .map(esc)
          .join(",")
      ),
    ];
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "people-to-care-for.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">People to care for</h2>
        <p className="text-sm text-muted-foreground">
          Based on Sunday services only. A person counts as someone to care for when they came once and have not
          returned, or have missed two or more Sundays in a row.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <button
          onClick={() => setStageFilter("needs_care")}
          className={`rounded-md border p-3 text-left ${stageFilter === "needs_care" ? "border-primary bg-primary/5" : ""}`}
        >
          <div className="text-2xl font-bold">{needsCare.length}</div>
          <div className="text-xs font-medium">Need a call</div>
          <div className="text-xs text-muted-foreground">Not contacted this week</div>
        </button>
        {STAGES.map((s) => (
          <button
            key={s.key}
            onClick={() => setStageFilter(s.key)}
            className={`rounded-md border p-3 text-left ${stageFilter === s.key ? "border-primary bg-primary/5" : ""}`}
          >
            <div className="text-2xl font-bold">{counts[s.key] ?? 0}</div>
            <div className="text-xs font-medium">{s.label}</div>
            <div className="text-xs text-muted-foreground">{s.hint}</div>
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between gap-2">
        <button className="text-sm underline" onClick={() => setStageFilter("all")}>
          Show everyone ({people.length})
        </button>
        <Button size="sm" variant="outline" onClick={exportCsv} disabled={shown.length === 0}>
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {shown.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Nobody here right now.</p>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Person</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead>Last seen</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Leader</TableHead>
                <TableHead>Mark contacted</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((p) => (
                <TableRow key={p.person_id}>
                  <TableCell>
                    <div className="font-medium">{p.full_name ?? "Unknown"}</div>
                    <Badge variant="outline" className="mt-1">
                      {p.kind === "member" ? "Member" : "Visitor"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={stageVariant(p.stage)}>{STAGES.find((s) => s.key === p.stage)?.label ?? p.stage}</Badge>
                    {p.care_reason && (
                      <div className="mt-1 text-xs text-muted-foreground">{REASONS[p.care_reason]}</div>
                    )}
                    <div className="text-xs text-muted-foreground">
                      {p.visits} {p.visits === 1 ? "visit" : "visits"}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">
                    {p.last_visit ? formatDistanceToNow(new Date(p.last_visit), { addSuffix: true }) : "-"}
                    {p.sundays_since > 0 && (
                      <div className="text-xs text-muted-foreground">
                        {p.sundays_since} {p.sundays_since === 1 ? "Sunday" : "Sundays"} missed
                      </div>
                    )}
                    {p.last_contacted_at && (
                      <div className="text-xs text-muted-foreground">
                        Contacted {formatDistanceToNow(new Date(p.last_contacted_at), { addSuffix: true })}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-sm">
                    {p.phone ? (
                      <a href={`tel:${p.phone}`} className="flex items-center gap-1 text-primary">
                        <Phone className="h-3 w-3" />
                        {p.phone}
                      </a>
                    ) : (
                      <span className="text-muted-foreground">No phone</span>
                    )}
                    {p.email && <div className="text-xs text-muted-foreground">{p.email}</div>}
                  </TableCell>
                  <TableCell>
                    <select
                      className="flex h-9 w-full min-w-[9rem] rounded-md border border-input bg-background px-2 text-sm"
                      value={p.assigned_to ?? ""}
                      disabled={busyId === p.person_id}
                      onChange={(e) => assign(p, e.target.value)}
                    >
                      <option value="">{p.assigned_to ? "Reassign..." : "Assign a leader"}</option>
                      {leaders.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.full_name ?? "Leader"}
                        </option>
                      ))}
                    </select>
                  </TableCell>
                  <TableCell>
                    <div className="flex min-w-[10rem] gap-1">
                      <Input
                        placeholder="Note (optional)"
                        value={notes[p.person_id] ?? ""}
                        onChange={(e) => setNotes((prev) => ({ ...prev, [p.person_id]: e.target.value }))}
                      />
                      <Button
                        size="icon"
                        variant="outline"
                        title="Mark contacted"
                        disabled={busyId === p.person_id}
                        onClick={() => markContacted(p)}
                      >
                        <CheckCheck className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

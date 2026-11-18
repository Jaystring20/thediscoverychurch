import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Contact, Download, Loader2, Search } from "lucide-react";
import { toast } from "sonner";

// The contact views are new, so the generated types do not know them yet.
// This describes just the query calls used on this page.
interface FilterQuery extends PromiseLike<{ data: unknown; error: unknown; count?: number | null }> {
  eq(column: string, value: unknown): FilterQuery;
  contains(column: string, value: unknown[]): FilterQuery;
  or(filter: string): FilterQuery;
  order(column: string, options?: { ascending: boolean }): FilterQuery;
  range(from: number, to: number): FilterQuery;
}
interface ContactDb {
  from(table: string): { select(columns: string, options?: { count: "exact" }): FilterQuery };
}
const db = supabase as unknown as ContactDb;

interface ContactRow {
  id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  status: string;
  consent_messages: boolean;
  segment: string;
  programs: string[];
  program_count: number;
  email_ok: boolean;
  imported: boolean;
}

interface SegmentSummary {
  segment: string;
  total: number;
  withEmail: number;
}

const PAGE_SIZE = 50;
const SELECT_COLUMNS =
  "id, full_name, phone, email, status, consent_messages, segment, programs, program_count, email_ok, imported";

// Characters that have a special meaning inside a PostgREST filter string.
const escapeFilter = (term: string) => term.replace(/[,()%*]/g, " ").trim();

const SEGMENT_HELP: Record<string, string> = {
  "Member list": "On the Discovery members list",
  "First-timer": "Came as a first-timer to a service or event",
  "Event attendee": "Attended a program such as Spark Sunday, Future Force or Relationship Hangout",
  "Louder 2024 only": "Only appears on the Louder 2024 contact list",
  "Master list only": "Only on the general visitors master list",
};

function statusVariant(status: string): "default" | "secondary" | "outline" | "destructive" {
  if (status === "confirmed") return "default";
  if (status === "unsubscribed") return "destructive";
  return "outline";
}

// Everyone who is not a member: imported lists, check-ins and the student list.
// Admins can filter by segment or program, and download what they see.
export function ContactsManagement() {
  const [summary, setSummary] = useState<SegmentSummary[]>([]);
  const [programs, setPrograms] = useState<{ program: string; people: number }[]>([]);
  const [rows, setRows] = useState<ContactRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const [segment, setSegment] = useState("all");
  const [program, setProgram] = useState("all");
  const [status, setStatus] = useState("all");
  const [goodEmailOnly, setGoodEmailOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [term, setTerm] = useState("");
  const latest = useRef(0);

  // Wait a moment after typing before searching.
  useEffect(() => {
    const timer = setTimeout(() => setTerm(escapeFilter(query)), 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Go back to the first page whenever a filter changes.
  useEffect(() => {
    setPage(0);
  }, [segment, program, status, goodEmailOnly, term]);

  const loadSummary = useCallback(async () => {
    const [summaryRes, programRes] = await Promise.all([
      db.from("contact_overview").select("segment, email_ok").range(0, 9999),
      db.from("contact_program_counts").select("program, people").order("program"),
    ]);
    if (summaryRes.error || programRes.error) {
      console.error("Error loading contact summary:", summaryRes.error ?? programRes.error);
      toast.error("Could not load the contact summary");
      return;
    }
    const bySegment = new Map<string, SegmentSummary>();
    for (const r of (summaryRes.data ?? []) as { segment: string; email_ok: boolean }[]) {
      const entry = bySegment.get(r.segment) ?? { segment: r.segment, total: 0, withEmail: 0 };
      entry.total += 1;
      if (r.email_ok) entry.withEmail += 1;
      bySegment.set(r.segment, entry);
    }
    setSummary([...bySegment.values()].sort((a, b) => b.total - a.total));
    setPrograms((programRes.data ?? []) as { program: string; people: number }[]);
  }, []);

  const applyFilters = useCallback(
    (q: FilterQuery) => {
      let next = q;
      if (segment !== "all") next = next.eq("segment", segment);
      if (program !== "all") next = next.contains("programs", [program]);
      if (status !== "all") next = next.eq("status", status);
      if (goodEmailOnly) next = next.eq("email_ok", true);
      if (term.length >= 2) {
        next = next.or(`full_name.ilike.%${term}%,email.ilike.%${term}%,phone.ilike.%${term}%`);
      }
      return next;
    },
    [segment, program, status, goodEmailOnly, term]
  );

  const loadPage = useCallback(async () => {
    const requestId = ++latest.current;
    setLoading(true);
    const from = page * PAGE_SIZE;
    const { data, error, count } = await applyFilters(
      db.from("contact_overview").select(SELECT_COLUMNS, { count: "exact" })
    )
      .order("full_name", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (requestId !== latest.current) return;
    setLoading(false);
    if (error) {
      console.error("Error loading contacts:", error);
      toast.error("Could not load contacts");
      return;
    }
    setRows((data ?? []) as ContactRow[]);
    setTotal(count ?? 0);
  }, [applyFilters, page]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    loadPage();
  }, [loadPage]);

  const exportCsv = async () => {
    setExporting(true);
    const { data, error } = await applyFilters(db.from("contact_overview").select(SELECT_COLUMNS))
      .order("full_name", { ascending: true })
      .range(0, 9999);
    setExporting(false);
    if (error) {
      console.error("Error exporting contacts:", error);
      toast.error("Could not export contacts");
      return;
    }
    const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const header = ["Name", "Phone", "Email", "Segment", "Programs", "Status"];
    const exported = (data ?? []) as ContactRow[];
    const lines = exported.map((r) =>
      [r.full_name, r.phone, r.email, r.segment, r.programs.join("; "), r.status].map(cell).join(",")
    );
    const blob = new Blob([[header.map(cell).join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "contacts.csv";
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${exported.length} contacts`);
  };

  const grandTotal = useMemo(() => summary.reduce((n, s) => n + s.total, 0), [summary]);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Contact className="h-5 w-5" />
              Contacts
            </CardTitle>
            <CardDescription>
              Visitors and people from past programs, grouped into segments. {grandTotal.toLocaleString()} people in total.
              Nobody here has agreed to emails until they confirm.
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={exportCsv} disabled={exporting || total === 0}>
            {exporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
            Export {total.toLocaleString()} as CSV
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {summary.map((s) => (
            <button
              key={s.segment}
              type="button"
              onClick={() => setSegment(segment === s.segment ? "all" : s.segment)}
              className={`rounded-md border p-3 text-left transition-colors hover:bg-accent ${
                segment === s.segment ? "border-primary bg-accent" : ""
              }`}
            >
              <div className="text-2xl font-semibold">{s.total.toLocaleString()}</div>
              <div className="font-medium">{s.segment}</div>
              <div className="text-xs text-muted-foreground">
                {SEGMENT_HELP[s.segment] ?? "Other contacts"} · {s.withEmail.toLocaleString()} with a usable email
              </div>
            </button>
          ))}
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search name, email or phone"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoComplete="off"
            />
          </div>
          <select
            className="flex h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={program}
            onChange={(e) => setProgram(e.target.value)}
            aria-label="Program"
          >
            <option value="all">All programs</option>
            {programs.map((p) => (
              <option key={p.program} value={p.program}>
                {p.program} ({p.people})
              </option>
            ))}
          </select>
          <select
            className="flex h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Email status"
          >
            <option value="all">Any email status</option>
            <option value="unconfirmed">Not confirmed</option>
            <option value="confirmed">Confirmed</option>
            <option value="unsubscribed">Unsubscribed</option>
          </select>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={goodEmailOnly} onChange={(e) => setGoodEmailOnly(e.target.checked)} />
          Only people with a usable email address
        </label>

        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : rows.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground">No contacts match these filters.</div>
        ) : (
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Segment</TableHead>
                  <TableHead>Programs</TableHead>
                  <TableHead>Email status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.full_name}</TableCell>
                    <TableCell>{r.phone ?? <span className="text-muted-foreground">-</span>}</TableCell>
                    <TableCell>
                      {r.email ? (
                        <span className={r.email_ok ? "" : "text-destructive"}>
                          {r.email}
                          {!r.email_ok && <span className="ml-1 text-xs">(check spelling)</span>}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{r.segment}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {r.programs.slice(0, 2).map((p) => (
                          <Badge key={p} variant="outline">
                            {p}
                          </Badge>
                        ))}
                        {r.programs.length > 2 && <Badge variant="outline">+{r.programs.length - 2}</Badge>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(r.status)}>
                        {r.status === "unconfirmed" ? "Not confirmed" : r.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            {total.toLocaleString()} contacts · page {page + 1} of {pageCount}
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}>
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
              disabled={page + 1 >= pageCount}
            >
              Next
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

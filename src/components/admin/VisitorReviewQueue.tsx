import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Phone, UserCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { notifyLeaderOfAssignment, sendAssignmentSample } from "@/lib/notifyLeader";
import { format } from "date-fns";
import { toast } from "sonner";

interface Leader {
  id: string;
  full_name: string | null;
}

interface QueueRow {
  id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  consent_messages: boolean;
  first_visit: string;
  visits: number;
  welcome_sent: boolean;
}

interface QueueQuery extends PromiseLike<{ data: unknown; error: unknown }> {
  order(column: string, options?: { ascending: boolean }): QueueQuery;
}
interface QueueDb {
  from(table: string): { select(columns: string): QueueQuery };
}
const db = supabase as unknown as QueueDb;

// New visitors who checked in at a service and have no follow-up case yet.
// The admin picks a leader (which opens a case) or marks "no follow-up needed".
export function VisitorReviewQueue({
  leaders,
  userId,
  onChanged,
}: {
  leaders: Leader[];
  userId: string | null;
  onChanged: () => void;
}) {
  const [rows, setRows] = useState<QueueRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [leaderId, setLeaderId] = useState("");
  const [busy, setBusy] = useState(false);
  const [sampleTo, setSampleTo] = useState("");
  const [sampling, setSampling] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await db
      .from("visitor_review_queue")
      .select("id, full_name, phone, email, consent_messages, first_visit, visits, welcome_sent")
      .order("first_visit", { ascending: false });
    if (error) {
      console.error("Error loading review queue:", error);
      toast.error("Could not load new visitors");
    } else {
      setRows((data as QueueRow[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const allSelected = rows.length > 0 && selected.size === rows.length;

  const finish = async (message: string) => {
    toast.success(message);
    setSelected(new Set());
    await load();
    onChanged();
  };

  const assign = async (ids: string[]) => {
    if (!leaderId) {
      toast.error("Choose a leader first");
      return;
    }
    if (ids.length === 0) return;
    setBusy(true);
    let done = 0;
    const createdCaseIds: string[] = [];
    for (const visitorId of ids) {
      const { data: created, error } = await supabase
        .from("follow_up_cases")
        .insert({ visitor_id: visitorId, assigned_to: leaderId, created_by: userId })
        .select("id")
        .single();
      if (error || !created) {
        console.error("Error creating case:", error);
        continue;
      }
      await supabase.from("follow_up_events").insert({
        case_id: created.id,
        action: "assigned",
        from_user: null,
        to_user: leaderId,
        actor: userId,
      });
      createdCaseIds.push(created.id);
      done += 1;
    }
    setBusy(false);
    if (done === 0) {
      toast.error("Could not assign anyone");
      return;
    }
    const leader = leaders.find((l) => l.id === leaderId)?.full_name ?? "the leader";
    await finish(`${done} ${done === 1 ? "person" : "people"} assigned to ${leader}`);
    await notifyLeaderOfAssignment(leaderId, createdCaseIds);
  };

  const sendSample = async () => {
    const to = sampleTo.trim();
    if (!to.includes("@")) {
      toast.error("Type an email address first");
      return;
    }
    setSampling(true);
    await sendAssignmentSample(to, false);
    setSampling(false);
  };

  const dismiss = async (ids: string[]) => {
    if (ids.length === 0) return;
    setBusy(true);
    const { error } = await supabase
      .from("follow_up_cases")
      .insert(ids.map((visitorId) => ({ visitor_id: visitorId, status: "dismissed", created_by: userId })));
    setBusy(false);
    if (error) {
      console.error("Error dismissing visitors:", error);
      toast.error("Could not update the list");
      return;
    }
    await finish(`${ids.length} marked as no follow-up needed`);
  };

  return (
    <div className="space-y-3 rounded-md border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 font-semibold">
          <UserCheck className="h-5 w-5" />
          New visitors to review
          {rows.length > 0 && <Badge>{rows.length}</Badge>}
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          <select
            className="flex h-9 rounded-md border border-input bg-background px-2 text-sm"
            value={leaderId}
            onChange={(e) => setLeaderId(e.target.value)}
          >
            <option value="">Choose a leader</option>
            {leaders.map((l) => (
              <option key={l.id} value={l.id}>
                {l.full_name ?? "Leader"}
              </option>
            ))}
          </select>
          <Button size="sm" disabled={busy || selected.size === 0} onClick={() => assign([...selected])}>
            Assign selected ({selected.size})
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={busy || selected.size === 0}
            onClick={() => dismiss([...selected])}
          >
            No follow-up
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-6">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : rows.length === 0 ? (
        <p className="py-4 text-center text-sm text-muted-foreground">
          No new visitors waiting. People who check in as visitors appear here.
        </p>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all"
                    checked={allSelected}
                    onChange={() => setSelected(allSelected ? new Set() : new Set(rows.map((r) => r.id)))}
                  />
                </TableHead>
                <TableHead>Person</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>First visit</TableHead>
                <TableHead>Email</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>
                    <input
                      type="checkbox"
                      aria-label={`Select ${r.full_name}`}
                      checked={selected.has(r.id)}
                      onChange={() => toggle(r.id)}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{r.full_name}</div>
                    {r.visits > 1 && <Badge variant="outline">{r.visits} visits</Badge>}
                  </TableCell>
                  <TableCell>
                    {r.phone ? (
                      <a href={`tel:${r.phone}`} className="inline-flex items-center gap-1 text-primary underline">
                        <Phone className="h-4 w-4" />
                        {r.phone}
                      </a>
                    ) : (
                      <span className="text-muted-foreground">No phone</span>
                    )}
                  </TableCell>
                  <TableCell>{format(new Date(r.first_visit), "MMM d, yyyy")}</TableCell>
                  <TableCell>
                    {r.welcome_sent ? (
                      <Badge variant="secondary">Welcome sent</Badge>
                    ) : r.email && r.consent_messages ? (
                      <Badge variant="outline">Welcome pending</Badge>
                    ) : (
                      <span className="text-sm text-muted-foreground">No email consent</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button size="sm" disabled={busy || !leaderId} onClick={() => assign([r.id])}>
                        Assign
                      </Button>
                      <Button size="sm" variant="outline" disabled={busy} onClick={() => dismiss([r.id])}>
                        No follow-up
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t pt-3">
        <span className="text-sm text-muted-foreground">Leaders are emailed when you assign them people. See a sample:</span>
        <Input
          type="email"
          placeholder="your email"
          className="h-9 w-56"
          value={sampleTo}
          onChange={(e) => setSampleTo(e.target.value)}
        />
        <Button size="sm" variant="outline" disabled={sampling} onClick={sendSample}>
          {sampling ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send sample"}
        </Button>
      </div>
    </div>
  );
}

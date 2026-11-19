import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { HeartHandshake, Loader2, Phone, Plus, Search } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { MessageTestCard } from "@/components/admin/MessageTestCard";
import { VisitorReviewQueue } from "@/components/admin/VisitorReviewQueue";
import { notifyLeaderOfAssignment } from "@/lib/notifyLeader";

interface Person {
  id: string;
  full_name: string | null;
  phone: string | null;
}

interface CaseRow {
  id: string;
  status: "open" | "closed" | "dismissed";
  assigned_to: string | null;
  created_at: string;
  profile_id: string | null;
  visitor_id: string | null;
  profiles: Person | null;
  visitors: { full_name: string; phone: string | null } | null;
}

interface Leader {
  id: string;
  full_name: string | null;
}

// Follow-up cases. Admins see and assign all of them. Leaders see only the cases
// assigned to them, with a tap-to-call number, and can mark those cases closed.
export function FollowUpManagement({ isAdmin }: { isAdmin: boolean }) {
  const { user } = useAuth();
  const [cases, setCases] = useState<CaseRow[]>([]);
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [loading, setLoading] = useState(true);
  const [showOpenOnly, setShowOpenOnly] = useState(true);

  const fetchCases = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from("follow_up_cases")
      .select("id, status, assigned_to, created_at, profile_id, visitor_id, profiles(id, full_name, phone), visitors(full_name, phone)")
      .order("created_at", { ascending: false });
    query = query.neq("status", "dismissed");
    if (showOpenOnly) query = query.eq("status", "open");

    const { data, error } = await query;
    if (error) {
      console.error("Error fetching follow-up cases:", error);
      toast.error("Failed to load follow-up cases");
    } else {
      setCases((data as CaseRow[]) || []);
    }
    setLoading(false);
  }, [showOpenOnly]);

  const fetchLeaders = useCallback(async () => {
    if (!isAdmin) return;
    const { data: roles } = await supabase.from("user_roles").select("user_id").eq("role", "leader");
    const ids = (roles || []).map((r) => r.user_id);
    if (ids.length === 0) {
      setLeaders([]);
      return;
    }
    const { data: people } = await supabase.from("profiles").select("id, full_name").in("id", ids);
    setLeaders((people as Leader[]) || []);
  }, [isAdmin]);

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  useEffect(() => {
    fetchLeaders();
  }, [fetchLeaders]);

  const leaderName = (id: string | null) => {
    if (!id) return "Unassigned";
    return leaders.find((l) => l.id === id)?.full_name ?? "Leader";
  };

  const reassign = async (caseRow: CaseRow, toUser: string) => {
    if (!user || toUser === caseRow.assigned_to) return;
    const { error: updateError } = await supabase
      .from("follow_up_cases")
      .update({ assigned_to: toUser, updated_at: new Date().toISOString() })
      .eq("id", caseRow.id);
    if (updateError) {
      console.error("Error reassigning case:", updateError);
      toast.error("Could not reassign the case");
      return;
    }

    const { error: eventError } = await supabase.from("follow_up_events").insert({
      case_id: caseRow.id,
      action: caseRow.assigned_to ? "reassigned" : "assigned",
      from_user: caseRow.assigned_to,
      to_user: toUser,
      actor: user.id,
    });
    if (eventError) console.error("Error recording reassignment:", eventError);

    toast.success(`Case assigned to ${leaderName(toUser)}`);
    fetchCases();
    await notifyLeaderOfAssignment(toUser, [caseRow.id]);
  };

  const closeCase = async (caseRow: CaseRow) => {
    const { error } = await supabase
      .from("follow_up_cases")
      .update({ status: "closed", updated_at: new Date().toISOString() })
      .eq("id", caseRow.id);
    if (error) {
      console.error("Error closing case:", error);
      toast.error("Could not close the case");
      return;
    }
    toast.success("Case closed");
    fetchCases();
  };

  const personFor = (c: CaseRow) => ({
    name: c.profiles?.full_name ?? c.visitors?.full_name ?? "Unknown",
    phone: c.profiles?.phone ?? c.visitors?.phone ?? null,
    kind: c.profile_id ? "Member" : "Visitor",
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <HeartHandshake className="h-5 w-5" />
              Follow-up
            </CardTitle>
            <CardDescription>
              {isAdmin
                ? "Assign each person to one leader. Reassignments are recorded."
                : "The people assigned to you. Call them, then mark the case closed."}
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowOpenOnly((v) => !v)}>
              {showOpenOnly ? "Show closed too" : "Show open only"}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {isAdmin && <MessageTestCard />}
        {isAdmin && <VisitorReviewQueue leaders={leaders} userId={user?.id ?? null} onChanged={fetchCases} />}
        {isAdmin && <AddCaseForm leaders={leaders} onCreated={fetchCases} userId={user?.id ?? null} />}

        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : cases.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground">
            {isAdmin ? "No follow-up cases yet." : "Nobody is assigned to you right now."}
          </div>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Person</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Opened</TableHead>
                  {isAdmin && <TableHead>Leader</TableHead>}
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cases.map((c) => {
                  const person = personFor(c);
                  return (
                    <TableRow key={c.id}>
                      <TableCell>
                        <div className="font-medium">{person.name}</div>
                        <Badge variant="outline">{person.kind}</Badge>
                      </TableCell>
                      <TableCell>
                        {person.phone ? (
                          <a href={`tel:${person.phone}`} className="inline-flex items-center gap-1 text-primary underline">
                            <Phone className="h-4 w-4" />
                            {person.phone}
                          </a>
                        ) : (
                          <span className="text-muted-foreground">No phone</span>
                        )}
                      </TableCell>
                      <TableCell>{format(new Date(c.created_at), "MMM d, yyyy")}</TableCell>
                      {isAdmin && (
                        <TableCell>
                          <select
                            className="flex h-9 rounded-md border border-input bg-background px-2 text-sm"
                            value={c.assigned_to ?? ""}
                            onChange={(e) => reassign(c, e.target.value)}
                            disabled={c.status === "closed"}
                          >
                            <option value="" disabled>
                              Choose a leader
                            </option>
                            {leaders.map((l) => (
                              <option key={l.id} value={l.id}>
                                {l.full_name ?? "Leader"}
                              </option>
                            ))}
                          </select>
                        </TableCell>
                      )}
                      <TableCell>
                        <Badge variant={c.status === "open" ? "default" : "secondary"}>
                          {c.status === "open" ? "Open" : "Closed"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {c.status === "open" && (
                          <Button size="sm" variant="outline" onClick={() => closeCase(c)}>
                            Mark closed
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AddCaseForm({
  leaders,
  onCreated,
  userId,
}: {
  leaders: Leader[];
  onCreated: () => void;
  userId: string | null;
}) {
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<Person[]>([]);
  const [searching, setSearching] = useState(false);
  const [leaderId, setLeaderId] = useState("");

  const search = async () => {
    const term = query.trim();
    if (term.length < 2) {
      toast.error("Type at least two characters");
      return;
    }
    setSearching(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, phone")
      .ilike("full_name", `%${term}%`)
      .limit(10);
    setSearching(false);
    if (error) {
      console.error("Error searching people:", error);
      toast.error("Search failed");
      return;
    }
    setMatches((data as Person[]) || []);
  };

  const create = async (person: Person) => {
    if (!leaderId) {
      toast.error("Choose a leader first");
      return;
    }
    const { data: created, error } = await supabase
      .from("follow_up_cases")
      .insert({ profile_id: person.id, assigned_to: leaderId, created_by: userId })
      .select("id")
      .single();

    if (error || !created) {
      if (error?.code === "23505") toast.info(`${person.full_name ?? "This person"} already has a case`);
      else {
        console.error("Error creating case:", error);
        toast.error("Could not create the case");
      }
      return;
    }

    await supabase.from("follow_up_events").insert({
      case_id: created.id,
      action: "assigned",
      from_user: null,
      to_user: leaderId,
      actor: userId,
    });

    toast.success(`${person.full_name ?? "Person"} assigned`);
    setMatches([]);
    setQuery("");
    onCreated();
    await notifyLeaderOfAssignment(leaderId, [created.id]);
  };

  return (
    <div className="space-y-3 rounded-md border p-4">
      <h3 className="font-semibold">Add a follow-up</h3>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="flex gap-2">
          <Input
            placeholder="Member name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && search()}
          />
          <Button variant="outline" onClick={search} disabled={searching}>
            {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          </Button>
        </div>
        <select
          className="flex h-10 rounded-md border border-input bg-background px-3 text-sm"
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
      </div>
      {matches.length > 0 && (
        <ul className="divide-y rounded-md border">
          {matches.map((m) => (
            <li key={m.id} className="flex items-center justify-between p-3">
              <div>
                <div className="font-medium">{m.full_name ?? "No name"}</div>
                <div className="text-sm text-muted-foreground">{m.phone ?? "No phone"}</div>
              </div>
              <Button size="sm" onClick={() => create(m)} disabled={!leaderId}>
                <Plus className="h-4 w-4 mr-1" />
                Assign
              </Button>
            </li>
          ))}
        </ul>
      )}
      {leaders.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No leaders yet. Give a member the leader role on the Users tab first.
        </p>
      )}
    </div>
  );
}

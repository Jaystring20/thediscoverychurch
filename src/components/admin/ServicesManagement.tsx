import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { QRCodeSVG } from "qrcode.react";
import { CalendarCheck, Copy, Loader2, Plus, Printer, Search, UserPlus } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { ManualQrSend } from "@/components/admin/ManualQrSend";

const SERVICE_TYPES = [
  { value: "sunday", label: "Sunday service" },
  { value: "midweek", label: "Midweek" },
  { value: "camp", label: "Camp" },
  { value: "event", label: "Event" },
];

interface Branch {
  id: string;
  name: string;
}

interface Service {
  id: string;
  title: string;
  service_type: string;
  starts_at: string;
  ends_at: string;
  branch_id: string | null;
  attendance: { count: number }[];
}

interface AttendanceRow {
  id: string;
  method: string;
  is_late: boolean;
  checked_in_at: string;
  profiles: { full_name: string | null } | null;
  visitors: { full_name: string } | null;
}

interface MemberMatch {
  id: string;
  full_name: string | null;
  phone: string | null;
}

export function ServicesManagement() {
  const { user } = useAuth();
  const [services, setServices] = useState<Service[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    const [servicesRes, branchesRes] = await Promise.all([
      supabase
        .from("services")
        .select("id, title, service_type, starts_at, ends_at, branch_id, attendance(count)")
        .order("starts_at", { ascending: false })
        .limit(30),
      supabase.from("branches").select("id, name").order("name"),
    ]);

    if (servicesRes.error) {
      console.error("Error fetching services:", servicesRes.error);
      toast.error("Failed to load services");
    } else {
      setServices((servicesRes.data as Service[]) || []);
    }
    if (branchesRes.data) setBranches(branchesRes.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const selected = services.find((s) => s.id === selectedId) || null;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CalendarCheck className="h-5 w-5" />
                Services and attendance
              </CardTitle>
              <CardDescription>Create a service, then check people in as they arrive.</CardDescription>
            </div>
            <Button size="sm" onClick={() => setShowForm((v) => !v)}>
              <Plus className="h-4 w-4 mr-2" />
              New service
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {showForm && (
            <ServiceForm
              branches={branches}
              userId={user?.id ?? null}
              onCreated={() => {
                setShowForm(false);
                fetchServices();
              }}
            />
          )}

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : services.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No services yet. Create the first one.</div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Service</TableHead>
                    <TableHead>Starts</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Attendance</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {services.map((service) => (
                    <TableRow key={service.id} className={service.id === selectedId ? "bg-muted/50" : ""}>
                      <TableCell className="font-medium">{service.title}</TableCell>
                      <TableCell>{format(new Date(service.starts_at), "EEE, MMM d, yyyy HH:mm")}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {SERVICE_TYPES.find((t) => t.value === service.service_type)?.label ?? service.service_type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">{service.attendance?.[0]?.count ?? 0}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant={service.id === selectedId ? "secondary" : "outline"}
                          size="sm"
                          onClick={() => setSelectedId(service.id === selectedId ? null : service.id)}
                        >
                          {service.id === selectedId ? "Close" : "Check in"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {selected && (
        <CheckInPanel
          service={selected}
          userId={user?.id ?? null}
          onChanged={fetchServices}
        />
      )}

      {selected && <ManualQrSend serviceId={selected.id} serviceTitle={selected.title} />}
    </div>
  );
}

function ServiceForm({
  branches,
  userId,
  onCreated,
}: {
  branches: Branch[];
  userId: string | null;
  onCreated: () => void;
}) {
  const [title, setTitle] = useState("");
  const [serviceType, setServiceType] = useState("sunday");
  const [branchId, setBranchId] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!title || !startsAt || !endsAt) {
      toast.error("Add a title, a start time, and an end time");
      return;
    }
    const start = new Date(startsAt);
    const end = new Date(endsAt);
    if (end <= start) {
      toast.error("The end time must be after the start time");
      return;
    }

    setSaving(true);
    const { error } = await supabase.from("services").insert({
      title,
      service_type: serviceType,
      branch_id: branchId || null,
      starts_at: start.toISOString(),
      ends_at: end.toISOString(),
      created_by: userId,
    });
    setSaving(false);

    if (error) {
      console.error("Error creating service:", error);
      toast.error("Could not create the service");
      return;
    }
    toast.success("Service created");
    onCreated();
  };

  return (
    <div className="grid gap-4 rounded-md border p-4 md:grid-cols-2">
      <div className="space-y-2">
        <Label htmlFor="service-title">Title</Label>
        <Input id="service-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Sunday Service" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="service-type">Type</Label>
        <select
          id="service-type"
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={serviceType}
          onChange={(e) => setServiceType(e.target.value)}
        >
          {SERVICE_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="service-branch">Branch</Label>
        <select
          id="service-branch"
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={branchId}
          onChange={(e) => setBranchId(e.target.value)}
        >
          <option value="">All branches</option>
          {branches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-2">
          <Label htmlFor="service-start">Starts</Label>
          <Input id="service-start" type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="service-end">Ends</Label>
          <Input id="service-end" type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} />
        </div>
      </div>
      <div className="md:col-span-2 flex justify-end">
        <Button onClick={save} disabled={saving}>
          {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          Create service
        </Button>
      </div>
    </div>
  );
}

function CheckInPanel({
  service,
  userId,
  onChanged,
}: {
  service: Service;
  userId: string | null;
  onChanged: () => void;
}) {
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<MemberMatch[]>([]);
  const [searching, setSearching] = useState(false);
  const [visitorName, setVisitorName] = useState("");
  const [visitorPhone, setVisitorPhone] = useState("");
  const [visitorEmail, setVisitorEmail] = useState("");
  const [consent, setConsent] = useState(false);

  const isLate = (endsAt: string) => new Date() > new Date(endsAt);

  const checkInUrl = `${window.location.origin}/check-in/${service.id}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(checkInUrl);
      toast.success("Check-in link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  };

  const fetchRows = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("attendance")
      .select("id, method, is_late, checked_in_at, profiles(full_name), visitors(full_name)")
      .eq("service_id", service.id)
      .order("checked_in_at", { ascending: false });

    if (error) {
      console.error("Error fetching attendance:", error);
      toast.error("Failed to load attendance");
    } else {
      setRows((data as AttendanceRow[]) || []);
    }
    setLoading(false);
  }, [service.id]);

  useEffect(() => {
    setQuery("");
    setMatches([]);
    fetchRows();
  }, [fetchRows]);

  const searchMembers = async () => {
    const term = query.trim();
    if (term.length < 2) {
      toast.error("Type at least two characters");
      return;
    }
    setSearching(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, phone")
      .or(`full_name.ilike.%${term}%,phone.ilike.%${term}%`)
      .limit(10);
    setSearching(false);

    if (error) {
      console.error("Error searching members:", error);
      toast.error("Search failed");
      return;
    }
    setMatches((data as MemberMatch[]) || []);
  };

  const checkInMember = async (member: MemberMatch) => {
    const { error } = await supabase.from("attendance").insert({
      service_id: service.id,
      profile_id: member.id,
      visitor_id: null,
      method: "manual",
      is_late: isLate(service.ends_at),
      recorded_by: userId,
    });

    if (error) {
      if (error.code === "23505") {
        toast.info(`${member.full_name ?? "This person"} is already checked in`);
      } else {
        console.error("Error checking in member:", error);
        toast.error("Check-in failed");
      }
      return;
    }
    toast.success(`${member.full_name ?? "Member"} checked in`);
    setMatches([]);
    setQuery("");
    fetchRows();
    onChanged();
  };

  const checkInVisitor = async () => {
    if (!visitorName.trim()) {
      toast.error("Enter the visitor's name");
      return;
    }

    const { data: visitor, error: visitorError } = await supabase
      .from("visitors")
      .insert({
        full_name: visitorName.trim(),
        phone: visitorPhone.trim() || null,
        email: visitorEmail.trim() || null,
        consent_messages: consent,
        consent_at: consent ? new Date().toISOString() : null,
      })
      .select("id")
      .single();

    if (visitorError || !visitor) {
      console.error("Error creating visitor:", visitorError);
      toast.error("Could not save the visitor");
      return;
    }

    const { error } = await supabase.from("attendance").insert({
      service_id: service.id,
      profile_id: null,
      visitor_id: visitor.id,
      method: "manual",
      is_late: isLate(service.ends_at),
      recorded_by: userId,
    });

    if (error) {
      console.error("Error checking in visitor:", error);
      toast.error("Visitor saved, but check-in failed");
      return;
    }

    toast.success(`${visitorName.trim()} checked in`);
    setVisitorName("");
    setVisitorPhone("");
    setVisitorEmail("");
    setConsent(false);
    fetchRows();
    onChanged();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{service.title}</CardTitle>
        <CardDescription>
          {format(new Date(service.starts_at), "EEE, MMM d, yyyy HH:mm")} • {rows.length} checked in
          {isLate(service.ends_at) && " • after the service ended, check-ins are marked late"}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col items-center gap-4 rounded-md border p-4 sm:flex-row md:col-span-2">
          <QRCodeSVG value={checkInUrl} size={120} />
          <div className="space-y-2 text-center sm:text-left">
            <div className="font-medium">Scan to check in</div>
            <div className="break-all text-sm text-muted-foreground">{checkInUrl}</div>
            <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
              <Button size="sm" variant="outline" onClick={copyLink}>
                <Copy className="h-4 w-4 mr-2" />
                Copy link
              </Button>
              <Button size="sm" onClick={() => window.open(`/admin/print/${service.id}`, "_blank")}>
                <Printer className="h-4 w-4 mr-2" />
                Print sheet
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="font-semibold">Find a member</h3>
          <div className="flex gap-2">
            <Input
              placeholder="Name or phone"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && searchMembers()}
            />
            <Button variant="outline" onClick={searchMembers} disabled={searching}>
              {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            </Button>
          </div>
          {matches.length > 0 && (
            <ul className="divide-y rounded-md border">
              {matches.map((m) => (
                <li key={m.id} className="flex items-center justify-between p-3">
                  <div>
                    <div className="font-medium">{m.full_name ?? "No name"}</div>
                    <div className="text-sm text-muted-foreground">{m.phone ?? "No phone"}</div>
                  </div>
                  <Button size="sm" onClick={() => checkInMember(m)}>
                    Check in
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-3">
          <h3 className="font-semibold">New visitor</h3>
          <Input placeholder="Full name" value={visitorName} onChange={(e) => setVisitorName(e.target.value)} />
          <Input placeholder="Phone" value={visitorPhone} onChange={(e) => setVisitorPhone(e.target.value)} />
          <Input placeholder="Email" value={visitorEmail} onChange={(e) => setVisitorEmail(e.target.value)} />
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              className="mt-1"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            <span>The visitor agrees to receive messages from the church. Without this, we record attendance but send nothing.</span>
          </label>
          <Button onClick={checkInVisitor}>
            <UserPlus className="h-4 w-4 mr-2" />
            Save and check in
          </Button>
        </div>

        <div className="md:col-span-2">
          <h3 className="mb-3 font-semibold">Checked in</h3>
          {loading ? (
            <div className="flex justify-center py-6">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : rows.length === 0 ? (
            <div className="py-6 text-center text-muted-foreground">Nobody checked in yet</div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Who</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">
                        {row.profiles?.full_name ?? row.visitors?.full_name ?? "Unknown"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={row.profiles ? "default" : "secondary"}>
                          {row.profiles ? "Member" : "Visitor"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {row.method}
                        {row.is_late && <Badge variant="destructive" className="ml-2">Late</Badge>}
                      </TableCell>
                      <TableCell>{format(new Date(row.checked_in_at), "HH:mm")}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

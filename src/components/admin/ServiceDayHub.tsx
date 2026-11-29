import { useCallback, useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { format } from "date-fns";
import { Expand, Loader2, Radio, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { VisitorReviewQueue } from "@/components/admin/VisitorReviewQueue";

const SITE = "https://www.thediscoverylagos.org";
const POLL_MS = 15_000;

// Plain query shape, so tables and columns outside the generated types can be read.
interface Query extends PromiseLike<{ data: unknown; error: unknown }> {
  eq(column: string, value: unknown): Query;
  in(column: string, values: unknown[]): Query;
  gte(column: string, value: unknown): Query;
  order(column: string, options?: { ascending: boolean }): Query;
  limit(count: number): Query;
}
interface Db {
  from(table: string): { select(columns: string): Query };
}
const db = supabase as unknown as Db;

interface ServiceRow {
  id: string;
  title: string;
  starts_at: string;
  ends_at: string;
}

interface AttendanceRow {
  id: string;
  checked_in_at: string;
  is_late: boolean;
  profile_id: string | null;
  visitor_id: string | null;
  profiles: { full_name: string | null } | null;
  visitors: { full_name: string | null } | null;
}

interface NotificationRow {
  id: string;
  kind: string;
  status: string;
  to_address: string | null;
  reason: string | null;
  recipient_profile_id: string | null;
  created_at: string;
}

interface Leader {
  id: string;
  full_name: string | null;
}

const KIND_LABEL: Record<string, string> = {
  qr_created: "QR code",
  qr_reminder: "Reminder",
  manual: "Sent by an admin",
};

// A single screen for the day of a service: live check-ins, the QR code to show
// on a screen, whether the leaders were emailed, and new visitors to assign.
export function ServiceDayHub() {
  const { user } = useAuth();
  const [service, setService] = useState<ServiceRow | null>(null);
  const [attendance, setAttendance] = useState<AttendanceRow[]>([]);
  // How many services each visitor has checked in at, to tell first-timers from returning people.
  const [visitCounts, setVisitCounts] = useState<Record<string, number>>({});
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [fullScreen, setFullScreen] = useState(false);
  const [queueVersion, setQueueVersion] = useState(0);

  const load = useCallback(async () => {
    // The current or next service: one that did not end more than 8 hours ago.
    const windowStart = new Date(Date.now() - 8 * 3600_000).toISOString();
    const { data: found } = await db
      .from("services")
      .select("id, title, starts_at, ends_at")
      .gte("ends_at", windowStart)
      .order("starts_at", { ascending: true })
      .limit(1);
    const current = ((found as ServiceRow[] | null) ?? [])[0] ?? null;
    setService(current);

    if (current) {
      const [{ data: checkIns }, { data: sent }] = await Promise.all([
        db
          .from("attendance")
          .select("id, checked_in_at, is_late, profile_id, visitor_id, profiles(full_name), visitors(full_name)")
          .eq("service_id", current.id)
          .order("checked_in_at", { ascending: false }),
        db
          .from("service_notifications")
          .select("id, kind, status, to_address, reason, recipient_profile_id, created_at")
          .eq("service_id", current.id)
          .order("created_at", { ascending: true }),
      ]);
      const todays = (checkIns as AttendanceRow[] | null) ?? [];
      setAttendance(todays);

      const visitorIds = todays.map((a) => a.visitor_id).filter((v): v is string => !!v);
      if (visitorIds.length > 0) {
        const { data: history } = await db.from("attendance").select("visitor_id").in("visitor_id", visitorIds);
        const tally: Record<string, number> = {};
        for (const h of (history as { visitor_id: string }[] | null) ?? []) {
          tally[h.visitor_id] = (tally[h.visitor_id] ?? 0) + 1;
        }
        setVisitCounts(tally);
      } else {
        setVisitCounts({});
      }
      const notices = (sent as NotificationRow[] | null) ?? [];
      setNotifications(notices);

      const ids = [...new Set(notices.map((n) => n.recipient_profile_id).filter((v): v is string => !!v))];
      if (ids.length > 0) {
        const { data: people } = await db.from("profiles").select("id, full_name").in("id", ids);
        const map: Record<string, string> = {};
        for (const p of (people as { id: string; full_name: string | null }[] | null) ?? []) {
          map[p.id] = p.full_name ?? "Leader";
        }
        setNames(map);
      }
    } else {
      setAttendance([]);
      setNotifications([]);
    }

    setUpdatedAt(new Date());
    setLoading(false);
  }, []);

  const loadLeaders = useCallback(async () => {
    const { data: roles } = await supabase.from("user_roles").select("user_id").eq("role", "leader");
    const ids = (roles || []).map((r) => r.user_id);
    if (ids.length === 0) {
      setLeaders([]);
      return;
    }
    const { data: people } = await supabase.from("profiles").select("id, full_name").in("id", ids);
    setLeaders((people as Leader[]) || []);
  }, []);

  useEffect(() => {
    load();
    loadLeaders();
    const timer = setInterval(load, POLL_MS);
    return () => clearInterval(timer);
  }, [load, loadLeaders]);

  // Escape closes the full-screen QR code.
  useEffect(() => {
    if (!fullScreen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFullScreen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullScreen]);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const checkInUrl = service ? `${SITE}/check-in/${service.id}` : "";
  // A member has an account, or has checked in two or more times. Only someone on their
  // first visit is a first-time visitor.
  const isMember = (a: AttendanceRow) => !!a.profile_id || (!!a.visitor_id && (visitCounts[a.visitor_id] ?? 0) >= 2);
  const members = attendance.filter(isMember).length;
  const visitors = attendance.length - members;
  const late = attendance.filter((a) => a.is_late).length;

  const stats = [
    { label: "Checked in", value: attendance.length },
    { label: "Members", value: members },
    { label: "First-time visitors", value: visitors },
    { label: "Late", value: late },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Radio className="h-5 w-5 text-primary" />
                {service ? service.title : "Service Day"}
              </CardTitle>
              <CardDescription>
                {service
                  ? format(new Date(service.starts_at), "EEEE, MMMM d, yyyy 'at' HH:mm")
                  : "No service is scheduled yet. The Sunday service is created at 7:00 am Lagos time, or add one on the Services tab."}
              </CardDescription>
            </div>
            {updatedAt && (
              <span className="text-xs text-muted-foreground">
                Live, updated {format(updatedAt, "HH:mm:ss")}
              </span>
            )}
          </div>
        </CardHeader>
        {service && (
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="rounded-md border p-4 text-center">
                  <div className="text-4xl font-bold">{s.value}</div>
                  <div className="text-sm text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-col items-center gap-4 rounded-md border p-4 sm:flex-row">
              <div className="rounded-lg bg-white p-2">
                <QRCodeSVG value={checkInUrl} size={140} />
              </div>
              <div className="space-y-2 text-center sm:text-left">
                <div className="font-medium">Check-in QR code</div>
                <div className="break-all text-sm text-muted-foreground">{checkInUrl}</div>
                <Button size="sm" onClick={() => setFullScreen(true)}>
                  <Expand className="mr-2 h-4 w-4" />
                  Show full screen
                </Button>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {service && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Latest check-ins</CardTitle>
            </CardHeader>
            <CardContent>
              {attendance.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  Nobody has checked in yet. This list updates by itself.
                </p>
              ) : (
                <ul className="divide-y rounded-md border">
                  {attendance.slice(0, 12).map((a) => (
                    <li key={a.id} className="flex items-center justify-between gap-2 p-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">
                          {a.profiles?.full_name ?? a.visitors?.full_name ?? "Unknown"}
                        </span>
                        <Badge variant="outline">{isMember(a) ? "Member" : "First time"}</Badge>
                        {a.is_late && <Badge variant="secondary">Late</Badge>}
                      </div>
                      <span className="text-sm text-muted-foreground">{format(new Date(a.checked_in_at), "HH:mm")}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">QR emails to leaders</CardTitle>
              <CardDescription>
                Sent at 7:00 am, with a reminder at 1:00 pm. {leaders.length} {leaders.length === 1 ? "person has" : "people have"} the
                leader role.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {notifications.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No QR emails have been recorded for this service yet.
                </p>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Leader</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {notifications.map((n) => (
                        <TableRow key={n.id}>
                          <TableCell>
                            <div className="font-medium">
                              {n.recipient_profile_id ? names[n.recipient_profile_id] ?? "Leader" : "Leader"}
                            </div>
                            <div className="text-xs text-muted-foreground">{n.to_address ?? "No email address"}</div>
                          </TableCell>
                          <TableCell>{KIND_LABEL[n.kind] ?? n.kind}</TableCell>
                          <TableCell>
                            <Badge variant={n.status === "sent" ? "secondary" : n.status === "failed" ? "destructive" : "outline"}>
                              {n.status === "sent" ? "Sent" : n.status === "failed" ? "Failed" : "Skipped"}
                            </Badge>
                            {n.reason && <div className="text-xs text-muted-foreground">{n.reason}</div>}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      <VisitorReviewQueue key={queueVersion} leaders={leaders} userId={user?.id ?? null} onChanged={() => setQueueVersion((v) => v + 1)} />

      {fullScreen && service && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-white p-6 text-black">
          <Button
            variant="outline"
            size="icon"
            className="absolute right-4 top-4"
            aria-label="Close full screen"
            onClick={() => setFullScreen(false)}
          >
            <X className="h-5 w-5" />
          </Button>
          <h2 className="text-center text-3xl font-bold">Scan to check in</h2>
          <QRCodeSVG value={checkInUrl} size={Math.min(window.innerWidth, window.innerHeight) * 0.6} />
          <div className="text-center text-xl">{service.title}</div>
        </div>
      )}
    </div>
  );
}

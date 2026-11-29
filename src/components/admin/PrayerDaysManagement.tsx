import { useCallback, useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { Copy, Download, Flame, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const SITE = "https://www.thediscoverylagos.org";
const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Plain query shape, so views and tables outside the generated types can be read.
interface Query extends PromiseLike<{ data: unknown; error: unknown }> {
  eq(column: string, value: unknown): Query;
  in(column: string, values: unknown[]): Query;
  like(column: string, pattern: string): Query;
  order(column: string, options?: { ascending: boolean }): Query;
}
interface Db {
  from(table: string): { select(columns: string): Query };
}
const db = supabase as unknown as Db;

interface Night {
  id: string;
  title: string;
  starts_at: string;
  ends_at: string;
}

interface Commitment {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  available_days: number[];
  reminder_channel: "telegram" | "email";
  telegram_chat_id?: number | null;
  status: string;
  created_at: string;
  nights_attended: number;
  last_attended: string | null;
  attended_last_two: number;
  nights_so_far: number;
  consent: boolean;
}

// Which weekday (0 = Sunday) it is in Lagos right now.
const lagosWeekday = () => {
  const name = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", weekday: "short" }).format(new Date());
  return DAY_SHORT.indexOf(name);
};

const daysLabel = (days: number[]) => {
  const ordered = [1, 2, 3, 4, 5, 6, 0].filter((d) => days.includes(d));
  if (ordered.length === 7) return "Every night";
  return ordered.map((d) => DAY_SHORT[d]).join(", ") || "None";
};

// The 21 days at a glance: who said they can join, the check-in link for each night,
// and who has been attending, so the people who go quiet can be followed up.
export function PrayerDaysManagement() {
  const [nights, setNights] = useState<Night[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [people, setPeople] = useState<Commitment[]>([]);
  const [loading, setLoading] = useState(true);
  const [onlyMissed, setOnlyMissed] = useState(false);
  const [sampleTo, setSampleTo] = useState("");
  const [sending, setSending] = useState<string | null>(null);
  const [botBusy, setBotBusy] = useState(false);
  const [botName, setBotName] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data: nightRows } = await db
      .from("services")
      .select("id, title, starts_at, ends_at")
      .like("title", "Fasting & Prayer%")
      .order("starts_at", { ascending: true });
    const list = (nightRows as Night[] | null) ?? [];
    setNights(list);

    if (list.length > 0) {
      const { data: attendance } = await db
        .from("attendance")
        .select("service_id")
        .in("service_id", list.map((n) => n.id));
      const tally: Record<string, number> = {};
      for (const a of (attendance as { service_id: string }[] | null) ?? []) {
        tally[a.service_id] = (tally[a.service_id] ?? 0) + 1;
      }
      setCounts(tally);
    }

    const { data: overview } = await db
      .from("prayer_commitment_overview")
      .select(
        "id, full_name, email, phone, available_days, reminder_channel, status, created_at, nights_attended, last_attended, attended_last_two, nights_so_far, consent",
      )
      .order("created_at", { ascending: false });
    const { data: links } = await db.from("prayer_commitments").select("id, telegram_chat_id");
    const connected = new Set(
      ((links as { id: string; telegram_chat_id: number | null }[] | null) ?? [])
        .filter((l) => l.telegram_chat_id)
        .map((l) => l.id),
    );
    setPeople(((overview as Commitment[] | null) ?? []).map((p) => ({ ...p, telegram_chat_id: connected.has(p.id) ? 1 : null })));
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 30_000);
    return () => clearInterval(timer);
  }, [load]);

  const tonight = lagosWeekday();
  const availableTonight = people.filter((p) => p.status === "active" && p.available_days.includes(tonight)).length;
  const hasMissedTwo = (p: Commitment) => p.nights_so_far >= 2 && p.attended_last_two === 0;
  const missedCount = people.filter(hasMissedTwo).length;
  const emailTonight = people.filter(
    (p) => p.status === "active" && p.reminder_channel === "email" && p.consent && p.available_days.includes(tonight),
  ).length;
  const emailTotal = people.filter((p) => p.reminder_channel === "email" && p.consent).length;
  const shown = useMemo(() => (onlyMissed ? people.filter(hasMissedTwo) : people), [people, onlyMissed]);

  const copy = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${what} copied`);
    } catch {
      toast.error("Could not copy");
    }
  };

  const sendSample = async (kind: "reminder" | "missed") => {
    const to = sampleTo.trim();
    if (!to.includes("@")) {
      toast.error("Type your email address first");
      return;
    }
    setSending(kind);
    const { data, error } = await supabase.functions.invoke("prayer-reminders", {
      body: { action: "sample", kind, test_to: to },
    });
    setSending(null);
    if (error || data?.error) {
      toast.error(data?.error ?? "Could not send the sample");
      return;
    }
    toast.success(`Sample sent to ${to}`);
  };

  const exportCsv = () => {
    const header = ["Name", "Email", "Phone", "Nights available", "Reminder channel", "Nights attended", "Last attended"];
    const rows = shown.map((p) => [
      p.full_name,
      p.email,
      p.phone ?? "",
      daysLabel(p.available_days),
      p.reminder_channel,
      String(p.nights_attended),
      p.last_attended ? format(new Date(p.last_attended), "yyyy-MM-dd HH:mm") : "",
    ]);
    const csv = [header, ...rows].map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "21-days-commitments.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const stats = [
    { label: "Committed", value: people.length },
    { label: "Can join tonight", value: availableTonight },
    { label: "Missed the last two nights", value: missedCount },
    { label: "Prayer nights set up", value: nights.length },
  ];

  const connectBot = async () => {
    setBotBusy(true);
    const { data, error } = await supabase.functions.invoke("telegram-bot", { body: { action: "setup" } });
    setBotBusy(false);
    if (error || data?.error) {
      toast.error(data?.error ?? "Could not connect the bot");
      return;
    }
    setBotName(data.username ?? null);
    toast.success(`Telegram bot connected${data.username ? `: @${data.username}` : ""}`);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-primary" />
            21 Days Fasting &amp; Prayer
          </CardTitle>
          <CardDescription>
            30 November to 20 December. People sign up at{" "}
            <button className="underline" onClick={() => copy(`${SITE}/21-days`, "Sign-up link")}>
              {SITE}/21-days
            </button>
            . Sundays use the normal Sunday services.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-md border p-4 text-center">
                <div className="text-3xl font-bold">{s.value}</div>
                <div className="text-sm text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Email reminders</CardTitle>
          <CardDescription>
            A reminder goes out at about 7:30 pm Lagos time, Monday to Saturday, to people who chose Email, agreed to
            reminders and can join that night. A gentle follow-up goes out at about 8:00 am to anyone who has joined
            before but missed the last two nights they could join.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-md border p-4 text-center">
              <div className="text-3xl font-bold">{emailTonight}</div>
              <div className="text-sm text-muted-foreground">Will get tonight's reminder</div>
            </div>
            <div className="rounded-md border p-4 text-center">
              <div className="text-3xl font-bold">{emailTotal}</div>
              <div className="text-sm text-muted-foreground">Chose email and agreed to reminders</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              type="email"
              placeholder="your email"
              className="h-9 w-60"
              value={sampleTo}
              onChange={(e) => setSampleTo(e.target.value)}
            />
            <Button size="sm" variant="outline" disabled={sending !== null} onClick={() => sendSample("reminder")}>
              {sending === "reminder" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send sample reminder"}
            </Button>
            <Button size="sm" variant="outline" disabled={sending !== null} onClick={() => sendSample("missed")}>
              {sending === "missed" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send sample follow-up"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Telegram bot</CardTitle>
          <CardDescription>
            Connect the bot once. People who tap "Connect my Telegram" after signing up then get a private reminder
            before each night they can join.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          <Button size="sm" disabled={botBusy} onClick={connectBot}>
            {botBusy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Connect the bot
          </Button>
          {botName && <Badge variant="outline">@{botName}</Badge>}
          <span className="text-sm text-muted-foreground">
            {people.filter((p) => p.telegram_chat_id).length} connected
          </span>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Check-in link for each night</CardTitle>
          <CardDescription>
            Post the night's link in the Telegram channel when the session starts. It opens one hour before and stays
            open for a day.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Night</TableHead>
                  <TableHead>When (Lagos)</TableHead>
                  <TableHead>Checked in</TableHead>
                  <TableHead className="text-right">Link</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {nights.map((n) => (
                  <TableRow key={n.id}>
                    <TableCell className="font-medium">{n.title.replace("Fasting & Prayer, ", "")}</TableCell>
                    <TableCell>
                      {new Intl.DateTimeFormat("en-GB", {
                        timeZone: "Africa/Lagos",
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                        hour: "numeric",
                        minute: "2-digit",
                      }).format(new Date(n.starts_at))}
                    </TableCell>
                    <TableCell>{counts[n.id] ?? 0}</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" onClick={() => copy(`${SITE}/check-in/${n.id}`, "Check-in link")}>
                        <Copy className="mr-2 h-4 w-4" />
                        Copy link
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg">People who signed up</CardTitle>
            <div className="flex gap-2">
              <Button size="sm" variant={onlyMissed ? "default" : "outline"} onClick={() => setOnlyMissed((v) => !v)}>
                Missed the last two nights ({missedCount})
              </Button>
              <Button size="sm" variant="outline" onClick={exportCsv}>
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {shown.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              {people.length === 0
                ? "Nobody has signed up yet. Share the sign-up link."
                : "Nobody has missed the last two nights."}
            </p>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Person</TableHead>
                    <TableHead>Nights available</TableHead>
                    <TableHead>Reminders</TableHead>
                    <TableHead>Attended</TableHead>
                    <TableHead>Last night</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shown.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>
                        <div className="font-medium">{p.full_name}</div>
                        <div className="text-xs text-muted-foreground">{p.email}</div>
                        {p.phone && (
                          <a href={`tel:${p.phone}`} className="text-xs text-primary underline">
                            {p.phone}
                          </a>
                        )}
                      </TableCell>
                      <TableCell className="text-sm">{daysLabel(p.available_days)}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{p.reminder_channel === "telegram" ? "Telegram" : "Email"}</Badge>
                      </TableCell>
                      <TableCell>
                        {p.nights_attended}
                        {p.nights_so_far > 0 && <span className="text-muted-foreground"> of {p.nights_so_far}</span>}
                        {hasMissedTwo(p) && (
                          <Badge variant="destructive" className="ml-2">
                            Missed 2
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {p.last_attended ? format(new Date(p.last_attended), "MMM d, HH:mm") : "Not yet"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

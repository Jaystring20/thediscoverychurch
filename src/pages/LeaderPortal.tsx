import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Phone, Copy, CheckCircle2, ShieldAlert, Users } from "lucide-react";
import { toast } from "sonner";

interface PortalData {
  leader: { name: string };
  service: { id: string; title: string; starts_at: string; check_in_url: string } | null;
  check_ins: { total: number; members: number; visitors: number } | null;
  cases: { id: string; name: string; phone: string | null; kind: string; assigned_at: string }[];
}

const POLL_MS = 20_000;

// The no-login leader page, opened from the link in the leader's service email.
export default function LeaderPortal() {
  const { token } = useParams<{ token: string }>();
  const [data, setData] = useState<PortalData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [closing, setClosing] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!token) {
      setError("This link is not complete.");
      return;
    }
    const { data: result, error: invokeError } = await supabase.functions.invoke("leader-portal", {
      body: { token, action: "view" },
    });
    if (invokeError || result?.error) {
      // Keep showing the last good data if a refresh fails.
      setError((prev) => (data ? prev : result?.error ?? "We could not open your page. Please try again."));
      return;
    }
    setError(null);
    setData(result as PortalData);
  }, [token, data]);

  useEffect(() => {
    load();
    const timer = setInterval(load, POLL_MS);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const closeCase = async (caseId: string) => {
    setClosing(caseId);
    const { data: result, error: invokeError } = await supabase.functions.invoke("leader-portal", {
      body: { token, action: "close_case", case_id: caseId },
    });
    setClosing(null);
    if (invokeError || result?.error) {
      toast.error(result?.error ?? "Could not close this case");
      return;
    }
    toast.success("Marked as done");
    load();
  };

  const copyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Check-in link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  };

  if (error && !data) {
    return (
      <div className="min-h-screen bg-background px-4 py-16">
        <div className="mx-auto w-full max-w-md">
          <Card>
            <CardContent className="space-y-3 py-10 text-center">
              <ShieldAlert className="mx-auto h-10 w-10 text-destructive" />
              <p className="font-medium">{error}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const when = data.service
    ? new Date(data.service.starts_at).toLocaleString("en-GB", {
        timeZone: "Africa/Lagos",
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "numeric",
        minute: "2-digit",
      })
    : null;

  return (
    <div className="min-h-screen bg-background px-4 py-8">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold">The Discovery Lagos</h1>
          <p className="text-muted-foreground">Hello{data.leader.name ? `, ${data.leader.name}` : ""}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{data.service ? data.service.title : "Service check-in"}</CardTitle>
            {when && <p className="text-sm text-muted-foreground">{when}</p>}
          </CardHeader>
          <CardContent className="space-y-4">
            {data.service ? (
              <>
                <div className="flex justify-center rounded-lg bg-white p-4">
                  <QRCodeSVG value={data.service.check_in_url} size={240} includeMargin />
                </div>
                <Button variant="outline" className="w-full" onClick={() => copyLink(data.service!.check_in_url)}>
                  <Copy className="mr-2 h-4 w-4" />
                  Copy check-in link
                </Button>
                {data.check_ins && (
                  <div className="flex items-center justify-between rounded-md border p-3">
                    <div className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-primary" />
                      <span className="font-medium">Checked in</span>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">{data.check_ins.total}</div>
                      <div className="text-xs text-muted-foreground">
                        {data.check_ins.members} members, {data.check_ins.visitors} first-time visitors
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <p className="text-center text-sm text-muted-foreground">
                No service is scheduled yet. The QR code appears here once the next service is created.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              My follow-up
              {data.cases.length > 0 && <Badge>{data.cases.length}</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.cases.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">Nobody is assigned to you right now.</p>
            ) : (
              data.cases.map((c) => (
                <div key={c.id} className="space-y-3 rounded-md border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{c.name}</span>
                    <Badge variant="outline">{c.kind}</Badge>
                  </div>
                  <div className="flex gap-2">
                    {c.phone ? (
                      <Button asChild className="flex-1">
                        <a href={`tel:${c.phone}`}>
                          <Phone className="mr-2 h-4 w-4" />
                          Call {c.phone}
                        </a>
                      </Button>
                    ) : (
                      <span className="flex-1 self-center text-sm text-muted-foreground">No phone number</span>
                    )}
                    <Button variant="outline" disabled={closing === c.id} onClick={() => closeCase(c.id)}>
                      {closing === c.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-1 h-4 w-4" />}
                      Done
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          This page is private to you. Please do not forward the link.
        </p>
      </div>
    </div>
  );
}

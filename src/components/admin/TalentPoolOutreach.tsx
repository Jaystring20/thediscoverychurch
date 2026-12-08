import { useCallback, useEffect, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Copy, Download, Loader2, MailPlus, RefreshCw, Share2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const FORM_LINK = "https://www.thediscoverylagos.org/talent-pool";
const SHARE_MESSAGE = `✨ The Discovery Marketplace: Talent Pool ✨

Jobs, consulting gigs, collaborations and mentoring keep coming our way, and we want to connect them to the gifted people in our community.

Tell us what you do and what you're looking for. It takes about 3 minutes, and when something fits you, you hear first.

👉 ${FORM_LINK}

Join the pool. Get discovered. Level up.`;

interface Stats {
  can_invite: number;
  invited: number;
  due_refresh: number;
}

// Tools to grow the Talent Pool and keep it fresh: a share message, a QR code,
// a one-off invite to contacts who agreed to hear from us, and 6-monthly "is this still you?" emails.
export function TalentPoolOutreach() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [busy, setBusy] = useState<null | "invite" | "refresh">(null);
  const qrRef = useRef<HTMLCanvasElement>(null);

  const loadStats = useCallback(async () => {
    const { data, error } = await supabase.functions.invoke("talent-outreach", { body: { action: "stats" } });
    if (error || data?.error) console.error("Talent outreach stats failed:", error ?? data?.error);
    else setStats(data as Stats);
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const run = async (action: "invite" | "refresh") => {
    const n = action === "invite" ? Math.min(stats?.can_invite ?? 0, 50) : Math.min(stats?.due_refresh ?? 0, 50);
    const what = action === "invite" ? "an invite to join the Talent Pool" : 'a "Check my profile" email';
    if (!window.confirm(`Send ${what} to ${n} ${n === 1 ? "person" : "people"}?`)) return;
    setBusy(action);
    const { data, error } = await supabase.functions.invoke("talent-outreach", { body: { action } });
    setBusy(null);
    if (error || data?.error) {
      toast.error(data?.error ?? "Could not send the emails");
      return;
    }
    toast.success(`Sent ${data.sent}${data.failed ? ` (${data.failed} failed)` : ""}`);
    loadStats();
  };

  const copyMessage = () => navigator.clipboard.writeText(SHARE_MESSAGE).then(() => toast.success("Message copied. Paste it in WhatsApp or Instagram."));
  const shareMessage = () => {
    if (navigator.share) navigator.share({ title: "The Discovery Talent Pool", text: SHARE_MESSAGE }).catch(() => undefined);
    else copyMessage();
  };
  const downloadQr = () => {
    const canvas = qrRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "talent-pool-qr.png";
    a.click();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Grow the pool</CardTitle>
        <CardDescription>Share it on Sunday, invite people who already said yes to hearing from us, and keep profiles current.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 lg:grid-cols-[1fr_auto]">
        <div className="space-y-5">
          <div className="space-y-2">
            <p className="text-sm font-semibold">Share message</p>
            <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded-lg border bg-muted/40 p-3 font-sans text-xs leading-relaxed">{SHARE_MESSAGE}</pre>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={copyMessage}>
                <Copy className="mr-2 h-4 w-4" />
                Copy message
              </Button>
              <Button size="sm" variant="outline" onClick={shareMessage}>
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2 rounded-lg border p-4">
              <p className="text-sm font-semibold">Invite existing contacts</p>
              <p className="text-xs text-muted-foreground">
                Members, visitors who agreed to messages, and newsletter subscribers. Skips anyone who unsubscribed, is already in
                the pool, or was invited before.
              </p>
              <p className="text-2xl font-bold">
                {stats ? stats.can_invite : "–"} <span className="text-xs font-normal text-muted-foreground">to invite</span>
              </p>
              {stats && stats.invited > 0 && <p className="text-xs text-muted-foreground">{stats.invited} invited so far</p>}
              <Button size="sm" onClick={() => run("invite")} disabled={!stats || stats.can_invite === 0 || busy !== null}>
                {busy === "invite" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <MailPlus className="mr-2 h-4 w-4" />}
                Invite {stats ? Math.min(stats.can_invite, 50) : ""}
              </Button>
            </div>
            <div className="space-y-2 rounded-lg border p-4">
              <p className="text-sm font-semibold">6-month check-in</p>
              <p className="text-xs text-muted-foreground">
                Profiles not confirmed in 6 months get a "Is this still you?" email with their answers pre-filled. Sent automatically
                every Monday; send now if you like.
              </p>
              <p className="text-2xl font-bold">
                {stats ? stats.due_refresh : "–"} <span className="text-xs font-normal text-muted-foreground">due</span>
              </p>
              <Button size="sm" variant="outline" onClick={() => run("refresh")} disabled={!stats || stats.due_refresh === 0 || busy !== null}>
                {busy === "refresh" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
                Send now
              </Button>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-2 rounded-lg border p-4">
          <p className="text-sm font-semibold">QR for slides and flyers</p>
          <div className="rounded-lg bg-white p-3">
            <QRCodeCanvas ref={qrRef} value={FORM_LINK} size={512} style={{ width: 160, height: 160 }} marginSize={1} />
          </div>
          <Button size="sm" variant="outline" onClick={downloadQr}>
            <Download className="mr-2 h-4 w-4" />
            Download QR
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

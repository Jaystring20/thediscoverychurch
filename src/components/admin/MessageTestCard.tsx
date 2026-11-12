import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Send } from "lucide-react";

// Sends the welcome email to one address the admin types in. This is the only way
// to send an unapproved template, and it creates a labelled TEST record.
export function MessageTestCard() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);

  const sendTest = async () => {
    if (!email.trim()) return;
    setSending(true);
    const { data, error } = await supabase.functions.invoke("send-message", {
      body: { template: "welcome_confirm", test_to: email.trim() },
    });
    setSending(false);

    if (error || data?.error) {
      toast.error(data?.error ?? "The test email could not be sent");
      return;
    }
    if (data?.summary?.sent === 1) toast.success("Test email sent. Check the inbox.");
    else toast.error(data?.results?.[0]?.reason ?? "The test email was not sent");
  };

  return (
    <div className="space-y-3 rounded-md border p-4">
      <h3 className="font-semibold">Send a test welcome email</h3>
      <p className="text-sm text-muted-foreground">
        Sends the welcome email to one address, so you can check the wording and links. Test sends do not add anyone
        to the email list.
      </p>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="flex-1 space-y-2">
          <Label htmlFor="test-email">Test address</Label>
          <Input id="test-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <Button onClick={sendTest} disabled={sending || !email.trim()}>
          {sending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
          Send test
        </Button>
      </div>
    </div>
  );
}

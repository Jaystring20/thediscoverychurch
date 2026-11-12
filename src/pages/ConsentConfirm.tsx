import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Loader2 } from "lucide-react";

// Landing page for the "Keep me on the list" link in the welcome email.
export default function ConsentConfirm() {
  const { token } = useParams<{ token: string }>();
  const [state, setState] = useState<"loading" | "done" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const confirm = async () => {
      const { data, error } = await supabase.functions.invoke("consent-confirm", { body: { token } });
      if (error || data?.error) {
        setState("error");
        setMessage(data?.error ?? "We could not confirm this link. Please try again later.");
        return;
      }
      setState("done");
    };
    if (token) confirm();
    else {
      setState("error");
      setMessage("This link is not complete.");
    }
  }, [token]);

  return (
    <div className="min-h-screen bg-background px-4 py-16">
      <div className="mx-auto w-full max-w-md">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">The Discovery Lagos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-center">
            {state === "loading" && <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" />}
            {state === "done" && (
              <>
                <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
                <p className="text-lg font-semibold">Thank you. You are on the list.</p>
                <p className="text-sm text-muted-foreground">
                  You will hear from us about services, events, and the community. You can unsubscribe at any time
                  from any of our emails.
                </p>
              </>
            )}
            {state === "error" && <p className="text-muted-foreground">{message}</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

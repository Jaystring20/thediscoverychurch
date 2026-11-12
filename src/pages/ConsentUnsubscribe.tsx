import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Loader2 } from "lucide-react";

// Landing page for the unsubscribe link in every email.
export default function ConsentUnsubscribe() {
  const { token } = useParams<{ token: string }>();
  const [state, setState] = useState<"loading" | "done" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const unsubscribe = async () => {
      const { data, error } = await supabase.functions.invoke("consent-unsubscribe", { body: { token } });
      if (error || data?.error) {
        setState("error");
        setMessage(data?.error ?? "We could not process this link. Please try again later.");
        return;
      }
      setState("done");
    };
    if (token) unsubscribe();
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
                <p className="text-lg font-semibold">You have been unsubscribed.</p>
                <p className="text-sm text-muted-foreground">
                  You will not receive our emails any more. If this was a mistake, reply to the email you received or
                  come and see us at church.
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

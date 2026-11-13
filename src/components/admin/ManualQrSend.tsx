import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Mail, Search } from "lucide-react";
import { toast } from "sonner";

interface Person {
  id: string;
  full_name: string | null;
  email: string | null;
}

// Sends the check-in QR email for one service to one person, for example a leader
// who needs it before the service. Nothing is sent to anyone else.
export function ManualQrSend({ serviceId, serviceTitle }: { serviceId: string; serviceTitle: string }) {
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<Person[]>([]);
  const [searching, setSearching] = useState(false);
  const [sendingTo, setSendingTo] = useState<string | null>(null);

  const search = async () => {
    const term = query.trim();
    if (term.length < 2) {
      toast.error("Type at least two characters");
      return;
    }
    setSearching(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email")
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

  const sendTo = async (person: Person) => {
    setSendingTo(person.id);
    const { data, error } = await supabase.functions.invoke("sunday-service-automation", {
      body: { action: "manual", service_id: serviceId, profile_id: person.id },
    });
    setSendingTo(null);

    if (error || data?.error) {
      toast.error(data?.error ?? "The QR email could not be sent");
      return;
    }
    toast.success(`QR code sent to ${person.full_name ?? person.email}`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="h-5 w-5" />
          Send the QR code to a person
        </CardTitle>
        <CardDescription>
          Emails the check-in QR code for "{serviceTitle}" to one person, with the QR image attached.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="Person's name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && search()}
          />
          <Button variant="outline" onClick={search} disabled={searching}>
            {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          </Button>
        </div>

        {matches.length > 0 && (
          <ul className="divide-y rounded-md border">
            {matches.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 p-3">
                <div>
                  <div className="font-medium">{m.full_name ?? "No name"}</div>
                  <div className="text-sm text-muted-foreground">{m.email ?? "No email address"}</div>
                </div>
                {m.email ? (
                  <Button size="sm" onClick={() => sendTo(m)} disabled={sendingTo !== null}>
                    {sendingTo === m.id ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send QR"}
                  </Button>
                ) : (
                  <Badge variant="outline">Add an email first</Badge>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Loader2 } from "lucide-react";
import { format } from "date-fns";

interface ServiceInfo {
  title: string;
  starts_at: string;
  ends_at: string;
  open: boolean;
}

type Result =
  | { kind: "checked_in"; late: boolean; returning: boolean; askPhone: boolean; askEmail: boolean }
  | { kind: "already" }
  | { kind: "not_found" }
  | { kind: "is_member" }
  | { kind: "closed" }
  | { kind: "error"; message: string };

export default function CheckIn() {
  const { serviceId } = useParams<{ serviceId: string }>();
  const [service, setService] = useState<ServiceInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"member" | "visitor">("member");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const [phone, setPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);

  // After checking in, someone with a phone or email missing from their record is offered
  // a chance to add it. `identity` is what they checked in with.
  const [identity, setIdentity] = useState("");
  const [phoneToSave, setPhoneToSave] = useState("");
  const [emailToSave, setEmailToSave] = useState("");
  const [saving, setSaving] = useState<"phone" | "email" | null>(null);
  const [phoneDone, setPhoneDone] = useState(false);
  const [emailDone, setEmailDone] = useState(false);
  const [savedNote, setSavedNote] = useState("");
  const [contactMessage, setContactMessage] = useState("");

  useEffect(() => {
    const load = async () => {
      if (!serviceId) return;
      const { data, error } = await supabase.functions.invoke("service-checkin", {
        body: { action: "info", service_id: serviceId },
      });
      if (error || data?.error) {
        setResult({ kind: "error", message: "This service could not be found." });
      } else {
        setService(data as ServiceInfo);
      }
      setLoading(false);
    };
    load();
  }, [serviceId]);

  const submit = async (body: Record<string, unknown>) => {
    setSubmitting(true);
    setResult(null);
    const { data, error } = await supabase.functions.invoke("service-checkin", {
      body: { service_id: serviceId, ...body },
    });
    setSubmitting(false);

    if (error || !data) {
      setResult({ kind: "error", message: "Check-in failed. Please try again or ask a greeter." });
      return;
    }
    if (data.status === "checked_in") {
      const typed =
        typeof body.identifier === "string"
          ? body.identifier.trim()
          : typeof body.email === "string"
            ? body.email.trim()
            : "";
      setIdentity(typed);
      setResult({
        kind: "checked_in",
        late: data.late,
        returning: data.returning === true,
        askPhone: data.ask_phone === true && typed !== "",
        askEmail: data.ask_email === true && typed !== "",
      });
    }
    else if (data.status === "already") setResult({ kind: "already" });
    else if (data.status === "not_found") setResult({ kind: "not_found" });
    else if (data.status === "is_member") setResult({ kind: "is_member" });
    else if (data.status === "closed") setResult({ kind: "closed" });
    else setResult({ kind: "error", message: data.error || "Check-in failed. Please ask a greeter." });
  };

  const saveContact = async (field: "phone" | "email") => {
    setSaving(field);
    setContactMessage("");
    const { data, error } = await supabase.functions.invoke("service-checkin", {
      body: {
        action: "save_contact",
        service_id: serviceId,
        identifier: identity,
        field,
        value: (field === "phone" ? phoneToSave : emailToSave).trim(),
      },
    });
    setSaving(null);
    const noun = field === "phone" ? "number" : "email";
    if (error || !data) {
      setContactMessage(`We could not save your ${noun} right now. You can add it next time.`);
      return;
    }
    if (data.status === "saved" || data.status === "already_has_phone" || data.status === "already_has_email") {
      if (field === "phone") setPhoneDone(true);
      else setEmailDone(true);
      if (data.status === "saved") {
        setSavedNote(
          field === "phone"
            ? "Saved. You can check in with your phone from now on."
            : "Saved. Thank you, now we can stay in touch.",
        );
      }
    } else if (data.status === "phone_in_use") {
      setContactMessage("That number is already saved for another member. Please check it.");
    } else if (data.status === "email_in_use") {
      setContactMessage("That email is already saved for someone else. Please check it.");
    } else {
      setContactMessage(`We could not save your ${noun}. Please check it and try again.`);
    }
  };

  const submitMember = () => {
    if (!phone.trim()) return;
    submit({ action: "member", identifier: phone.trim() });
  };

  const emailValid = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.trim());

  const submitVisitor = () => {
    if (!fullName.trim() || !emailValid) return;
    submit({
      action: "visitor",
      full_name: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      consent,
    });
  };

  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Check in</CardTitle>
            {service && (
              <CardDescription>
                {service.title}
                <br />
                {format(new Date(service.starts_at), "EEEE, MMMM d, yyyy 'at' HH:mm")}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent className="space-y-6">
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : result?.kind === "error" && !service ? (
              <p className="text-center text-muted-foreground">{result.message}</p>
            ) : service && !service.open ? (
              <p className="text-center text-muted-foreground">
                Check-in is not open for this service. It opens one hour before the start time.
              </p>
            ) : result?.kind === "checked_in" ? (
              <div className="space-y-2 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
                <p className="text-lg font-semibold">
                  {result.returning ? "Welcome back, you are checked in" : "You are checked in"}
                </p>
                {result.late && (
                  <p className="text-sm text-muted-foreground">Checked in after the service ended.</p>
                )}
                <p className="text-sm text-muted-foreground">Welcome to The Discovery.</p>

                {result.askPhone && !phoneDone && (
                  <div className="mt-4 space-y-2 rounded-md border p-3 text-left">
                    <p className="text-sm font-medium">Make check-in quicker next time</p>
                    <p className="text-xs text-muted-foreground">
                      Add your phone number and you can check in with it from now on. This is optional.
                    </p>
                    <Input
                      type="tel"
                      inputMode="tel"
                      placeholder="080 0000 0000"
                      value={phoneToSave}
                      onChange={(e) => setPhoneToSave(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <Button
                        className="flex-1"
                        disabled={saving !== null || phoneToSave.replace(/\D/g, "").length < 10}
                        onClick={() => saveContact("phone")}
                      >
                        {saving === "phone" && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save my number
                      </Button>
                      <Button variant="outline" onClick={() => setPhoneDone(true)}>
                        Not now
                      </Button>
                    </div>
                  </div>
                )}
                {result.askEmail && !emailDone && (
                  <div className="mt-4 space-y-2 rounded-md border p-3 text-left">
                    <p className="text-sm font-medium">Add your email</p>
                    <p className="text-xs text-muted-foreground">
                      We do not have an email for you yet. Add one so we can welcome you and stay in touch. This is
                      optional.
                    </p>
                    <Input
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="you@email.com"
                      value={emailToSave}
                      onChange={(e) => setEmailToSave(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <Button
                        className="flex-1"
                        disabled={saving !== null || !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(emailToSave.trim())}
                        onClick={() => saveContact("email")}
                      >
                        {saving === "email" && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save my email
                      </Button>
                      <Button variant="outline" onClick={() => setEmailDone(true)}>
                        Not now
                      </Button>
                    </div>
                  </div>
                )}
                {contactMessage && <p className="text-xs text-muted-foreground">{contactMessage}</p>}
                {savedNote && <p className="text-sm text-green-700">{savedNote}</p>}
              </div>
            ) : result?.kind === "already" ? (
              <p className="text-center font-medium">You have already checked in for this service.</p>
            ) : result?.kind === "closed" ? (
              <p className="text-center text-muted-foreground">Check-in is closed for this service.</p>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant={mode === "member" ? "default" : "outline"}
                    onClick={() => {
                      setMode("member");
                      setResult(null);
                    }}
                  >
                    I have been here before
                  </Button>
                  <Button
                    variant={mode === "visitor" ? "default" : "outline"}
                    onClick={() => {
                      setMode("visitor");
                      setResult(null);
                    }}
                  >
                    This is my first time
                  </Button>
                </div>

                {result?.kind === "not_found" && (
                  <p className="rounded-md bg-muted p-3 text-sm">
                    We could not find that phone number or email. Try the other one. If this is your first time, tap
                    &quot;This is my first time&quot; and we will register you.
                  </p>
                )}
                {result?.kind === "is_member" && (
                  <p className="rounded-md bg-muted p-3 text-sm">
                    This phone number is already registered. Tap &quot;I am a member&quot; to check in.
                  </p>
                )}
                {result?.kind === "error" && (
                  <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{result.message}</p>
                )}

                {mode === "member" ? (
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor="member-phone">Phone number or email you used before</Label>
                      <Input
                        id="member-phone"
                        type="text"
                        autoCapitalize="none"
                        autoCorrect="off"
                        placeholder="080 0000 0000 or you@email.com"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                    <Button className="w-full" onClick={submitMember} disabled={submitting || !phone.trim()}>
                      {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      Check in
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor="visitor-name">Full name</Label>
                      <Input id="visitor-name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="visitor-phone">Phone number</Label>
                      <Input
                        id="visitor-phone"
                        type="tel"
                        inputMode="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="visitor-email">Email</Label>
                      <Input
                        id="visitor-email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">
                        Required. Please use an address you check, so we can welcome you and stay in touch.
                      </p>
                    </div>
                    <label className="flex items-start gap-2 text-sm">
                      <input
                        type="checkbox"
                        className="mt-1"
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                      />
                      <span>
                        I agree to receive a welcome email, service reminders and messages from The Discovery Lagos by
                        email. I can opt out at any time using the unsubscribe link in every email.
                      </span>
                    </label>
                    <Button className="w-full" onClick={submitVisitor} disabled={submitting || !fullName.trim() || !emailValid}>
                      {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      Check in
                    </Button>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Flame, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { MainLayout } from "@/components/layout/MainLayout";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const TELEGRAM_URL = "https://t.me/TheDiscoverySound";

// Weekday number (1 = Monday ... 6 = Saturday, 0 = Sunday) and when it holds, Lagos time.
const NIGHTS = [
  { day: 1, label: "Monday", time: "8:00 pm to 9:00 pm" },
  { day: 2, label: "Tuesday", time: "8:00 pm to 9:00 pm" },
  { day: 3, label: "Wednesday", time: "8:00 pm to 9:00 pm" },
  { day: 4, label: "Thursday", time: "8:00 pm to 9:00 pm" },
  { day: 5, label: "Friday", time: "8:00 pm to 9:00 pm" },
  { day: 6, label: "Saturday", time: "6:00 pm to 7:00 pm" },
  { day: 0, label: "Sunday", time: "Sunday services" },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

// Where people say which nights of the 21 days they can join.
export default function TwentyOneDays() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5, 6, 0]);
  const [channel, setChannel] = useState<"telegram" | "email">("telegram");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // hidden field for bots
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [telegramUrl, setTelegramUrl] = useState<string | null>(null);

  const emailValid = EMAIL_PATTERN.test(email.trim());
  const canSubmit = fullName.trim().length >= 2 && emailValid && days.length > 0 && !submitting;

  const toggleDay = (day: number) =>
    setDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));

  const submit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    const { data, error } = await supabase.functions.invoke("prayer-signup", {
      body: {
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        available_days: days,
        reminder_channel: channel,
        consent,
        website,
      },
    });
    setSubmitting(false);
    if (error || data?.error) {
      toast.error(data?.error ?? "Something went wrong. Please try again.");
      return;
    }
    setTelegramUrl(typeof data?.telegram_url === "string" ? data.telegram_url : null);
    setDone(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <MainLayout>
      <div className="container mx-auto max-w-2xl space-y-8 px-4 py-24">
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Flame className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">21 Days Fasting &amp; Prayer</h1>
          <p className="text-xl text-muted-foreground">Endued With Power</p>
          <p className="text-muted-foreground">30 November to 20 December 2026</p>
          <img
            src="/21-days-fasting-prayer.jpg"
            alt="21 Days Fasting and Prayer, Endued With Power, 30 November to 20 December 2026"
            className="mx-auto w-full max-w-md rounded-lg shadow"
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>The sessions</CardTitle>
            <CardDescription>Lagos time. They hold on Telegram.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-1 text-sm">
              <li>
                <strong>Monday to Friday:</strong> 8:00 pm to 9:00 pm
              </li>
              <li>
                <strong>Saturday:</strong> 6:00 pm to 7:00 pm
              </li>
              <li>
                <strong>Sunday:</strong> the Sunday services
              </li>
            </ul>
            <Button asChild className="w-full">
              <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
                <Send className="mr-2 h-4 w-4" />
                Join the Telegram channel
              </a>
            </Button>
          </CardContent>
        </Card>

        {done ? (
          <Card>
            <CardContent className="space-y-4 py-10 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
              <h2 className="text-xl font-semibold">You are in, {fullName.trim().split(" ")[0]}</h2>
              <p className="text-muted-foreground">
                We have saved the nights you can join. Join the Telegram channel so you do not miss a session. Each
                night has a check-in link there.
              </p>
              {telegramUrl && channel === "telegram" && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Tap here to get your reminders on Telegram:</p>
                  <Button asChild>
                    <a href={telegramUrl} target="_blank" rel="noopener noreferrer">
                      <Send className="mr-2 h-4 w-4" />
                      Connect my Telegram
                    </a>
                  </Button>
                </div>
              )}
              <Button asChild variant={telegramUrl && channel === "telegram" ? "outline" : "default"}>
                <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
                  <Send className="mr-2 h-4 w-4" />
                  Open the Telegram channel
                </a>
              </Button>
              <p className="text-sm text-muted-foreground">
                <Link to="/events" className="underline">
                  Back to events
                </Link>
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Tell us which nights you can join</CardTitle>
              <CardDescription>
                This is not a registration. It helps us stay with you through the 21 days.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="pd-name">Full name</Label>
                <Input id="pd-name" value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pd-email">Email</Label>
                <Input
                  id="pd-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pd-phone">Phone number (optional)</Label>
                <Input
                  id="pd-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Nights I can join</Label>
                  <button
                    type="button"
                    className="text-sm text-primary underline"
                    onClick={() => setDays(days.length === NIGHTS.length ? [] : NIGHTS.map((n) => n.day))}
                  >
                    {days.length === NIGHTS.length ? "Clear all" : "Select all"}
                  </button>
                </div>
                <div className="space-y-2 rounded-md border p-3">
                  {NIGHTS.map((n) => (
                    <label key={n.day} className="flex items-center gap-3 text-sm">
                      <input
                        type="checkbox"
                        checked={days.includes(n.day)}
                        onChange={() => toggleDay(n.day)}
                        className="h-4 w-4"
                      />
                      <span className="font-medium">{n.label}</span>
                      <span className="text-muted-foreground">{n.time}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Remind me on</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Button type="button" variant={channel === "telegram" ? "default" : "outline"} onClick={() => setChannel("telegram")}>
                    Telegram
                  </Button>
                  <Button type="button" variant={channel === "email" ? "default" : "outline"} onClick={() => setChannel("email")}>
                    Email
                  </Button>
                </div>
              </div>

              <label className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                <span>
                  I agree to receive reminders and updates from The Discovery Lagos about the 21 days. I can opt out at
                  any time.
                </span>
              </label>

              {/* Hidden from people; bots tend to fill it in. */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="pd-website">Website</label>
                <input id="pd-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
              </div>

              <Button className="w-full" disabled={!canSubmit} onClick={submit}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save my nights
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  );
}

import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Briefcase, CalendarClock, CheckCircle2, Loader2, MapPin, Wallet } from "lucide-react";
import { toast } from "sonner";
import { MainLayout } from "@/components/layout/MainLayout";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import banner from "@/assets/talent-pool-banner.jpg";

interface Opportunity {
  id: string;
  title: string;
  organisation: string | null;
  opportunity_type: string;
  industries: string[];
  skills: string[];
  work_mode: string | null;
  location: string | null;
  description: string;
  compensation: string | null;
  deadline: string | null;
  created_at: string;
}

// Untyped access for the new table (not in the generated types yet).
interface Query extends PromiseLike<{ data: unknown; error: unknown }> {
  eq(column: string, value: unknown): Query;
  order(column: string, options?: { ascending: boolean }): Query;
  maybeSingle(): Query;
}
const db = supabase as unknown as { from(t: string): { select(c: string): Query } };

const EMAIL_KEY = "talent-pool-email";
const typeLabel = (t: string) => t.split(" (")[0];

function Hero({ title, sub }: { title: string; sub: string }) {
  return (
    <section className="relative overflow-hidden pb-10 pt-24 md:pt-28">
      <div className="absolute inset-0" aria-hidden="true">
        <img src={banner} alt="" className="h-full w-full scale-110 object-cover opacity-60 blur-2xl" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/85 to-background" />
      </div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="container relative z-10 mx-auto max-w-3xl space-y-4 px-4 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">The Discovery Marketplace</p>
        <h1 className="font-display text-4xl font-bold md:text-5xl">
          <span className="gradient-text">{title}</span>
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-muted-foreground">{sub}</p>
      </motion.div>
    </section>
  );
}

function Meta({ o }: { o: Opportunity }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <Briefcase className="h-4 w-4" />
        {typeLabel(o.opportunity_type)}
      </span>
      {(o.work_mode || o.location) && (
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-4 w-4" />
          {[o.work_mode, o.location].filter(Boolean).join(" · ")}
        </span>
      )}
      {o.compensation && (
        <span className="inline-flex items-center gap-1.5">
          <Wallet className="h-4 w-4" />
          {o.compensation}
        </span>
      )}
      {o.deadline && (
        <span className="inline-flex items-center gap-1.5">
          <CalendarClock className="h-4 w-4" />
          Closes {format(new Date(o.deadline), "d MMM yyyy")}
        </span>
      )}
    </div>
  );
}

// Public board of open Talent Pool opportunities, and each opportunity's page with "I'm interested".
export default function TalentOpportunities() {
  const { id } = useParams();
  return <MainLayout>{id ? <Detail id={id} /> : <Board />}</MainLayout>;
}

function Board() {
  const [list, setList] = useState<Opportunity[] | null>(null);

  useEffect(() => {
    db.from("talent_opportunities")
      .select("*")
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .then(({ data }) => setList((data as Opportunity[]) ?? []));
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Hero title="Opportunities" sub="Jobs, gigs, collaborations and mentoring shared with our community. See something that fits? Raise your hand." />
      <section className="container mx-auto max-w-3xl space-y-4 px-4 pb-24">
        {list === null && (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        )}
        {list?.length === 0 && (
          <div className="glass-card space-y-3 rounded-2xl p-8 text-center">
            <p className="font-semibold">No open opportunities right now</p>
            <p className="text-sm text-muted-foreground">Join the Talent Pool and we will email you when one fits your profile.</p>
          </div>
        )}
        {list?.map((o) => (
          <Link
            key={o.id}
            to={`/talent-pool/opportunities/${o.id}`}
            className="glass-card group block space-y-3 rounded-2xl p-6 transition hover:border-primary/50"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold">{o.title}</h2>
                {o.organisation && <p className="text-sm text-muted-foreground">{o.organisation}</p>}
              </div>
              <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-primary transition group-hover:translate-x-1" />
            </div>
            <Meta o={o} />
            {o.skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {o.skills.slice(0, 6).map((s) => (
                  <Badge key={s} variant="secondary">
                    {s}
                  </Badge>
                ))}
              </div>
            )}
          </Link>
        ))}
        <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-6">
          <div>
            <p className="font-semibold">Not in the Talent Pool yet?</p>
            <p className="text-sm text-muted-foreground">Join so we can match you to what comes next.</p>
          </div>
          <Button asChild>
            <Link to="/talent-pool">Join the pool</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

function Detail({ id }: { id: string }) {
  const [params] = useSearchParams();
  const token = params.get("t");
  const [o, setO] = useState<Opportunity | null | undefined>(undefined);
  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem(EMAIL_KEY) ?? "";
    } catch {
      return "";
    }
  });
  const [busy, setBusy] = useState(false);
  const [needProfile, setNeedProfile] = useState(false);
  const [result, setResult] = useState<null | "interested" | "declined" | "shortlisted" | "placed">(null);

  useEffect(() => {
    db.from("talent_opportunities")
      .select("*")
      .eq("id", id)
      .eq("status", "open")
      .maybeSingle()
      .then(({ data }) => setO((data as Opportunity) ?? null));
  }, [id]);

  const respond = async (interested: boolean) => {
    if (!token && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.trim())) {
      toast.error("Enter the email you joined the Talent Pool with");
      return;
    }
    setBusy(true);
    setNeedProfile(false);
    const { data, error } = await supabase.functions.invoke("talent-opportunities", {
      body: { action: "respond", opportunity_id: id, token, email: email.trim(), interested },
    });
    setBusy(false);
    if (error || data?.error) {
      toast.error(data?.error ?? "Something went wrong. Please try again.");
      return;
    }
    if (data.need_profile) {
      setNeedProfile(true);
      return;
    }
    try {
      if (email.trim()) localStorage.setItem(EMAIL_KEY, email.trim());
    } catch {
      // Remembering the email is a convenience only.
    }
    setResult(data.status);
  };

  if (o === undefined) {
    return (
      <div className="flex min-h-screen justify-center pt-40">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (o === null) {
    return (
      <div className="min-h-screen bg-background">
        <Hero title="This one has closed" sub="The opportunity you're looking for is no longer open. Have a look at what else is on the board." />
        <div className="flex justify-center pb-24">
          <Button asChild>
            <Link to="/talent-pool/opportunities">See open opportunities</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <section className="relative overflow-hidden pb-8 pt-24 md:pt-28">
        <div className="absolute inset-0" aria-hidden="true">
          <img src={banner} alt="" className="h-full w-full scale-110 object-cover opacity-50 blur-2xl" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/90 to-background" />
        </div>
        <div className="container relative z-10 mx-auto max-w-3xl space-y-4 px-4">
          <Link to="/talent-pool/opportunities" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft className="h-4 w-4" />
            All opportunities
          </Link>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
            <h1 className="font-display text-3xl font-bold md:text-5xl">{o.title}</h1>
            {o.organisation && <p className="text-lg text-muted-foreground">{o.organisation}</p>}
            <Meta o={o} />
          </motion.div>
        </div>
      </section>

      <section className="container mx-auto grid max-w-3xl gap-6 px-4 pb-24">
        <div className="glass-card space-y-4 rounded-2xl p-6 sm:p-8">
          <p className="whitespace-pre-line leading-relaxed">{o.description}</p>
          {o.skills.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-semibold">Skills that help</p>
              <div className="flex flex-wrap gap-1.5">
                {o.skills.map((s) => (
                  <Badge key={s} variant="secondary">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="glass-card space-y-4 rounded-2xl p-6 sm:p-8">
          {result === "interested" || result === "shortlisted" || result === "placed" ? (
            <div className="space-y-2 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
              <p className="text-lg font-semibold">We've got your interest</p>
              <p className="text-sm text-muted-foreground">
                The team will look at your Talent Pool profile and reach out with next steps.
              </p>
            </div>
          ) : result === "declined" ? (
            <div className="space-y-2 text-center">
              <p className="text-lg font-semibold">Thanks for letting us know</p>
              <p className="text-sm text-muted-foreground">We'll keep matching you to other opportunities.</p>
              <Button asChild variant="outline">
                <Link to="/talent-pool/opportunities">See other opportunities</Link>
              </Button>
            </div>
          ) : (
            <>
              <div>
                <p className="text-lg font-semibold">Does this fit you?</p>
                <p className="text-sm text-muted-foreground">
                  Say you're interested and we'll share your Talent Pool profile with the team handling it.
                </p>
              </div>
              {!token && (
                <div className="space-y-1.5">
                  <Label htmlFor="op-email">Your Talent Pool email</Label>
                  <Input id="op-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
                </div>
              )}
              {needProfile && (
                <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
                  We couldn't find that email in the Talent Pool. Join first (it takes about 3 minutes), then come back here.
                  <div className="mt-3">
                    <Button asChild size="sm">
                      <Link to="/talent-pool">Join the Talent Pool</Link>
                    </Button>
                  </div>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => respond(true)} disabled={busy}>
                  {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  I'm interested
                </Button>
                {token && (
                  <Button variant="ghost" onClick={() => respond(false)} disabled={busy}>
                    Not for me
                  </Button>
                )}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Loader2, CheckCircle2, Users, BedDouble, Swords, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const INDUSTRIES = [
  "Technology", "Finance & Banking", "Education", "Healthcare",
  "Creative Arts & Media", "Law", "Engineering", "Agriculture",
  "Ministry & Non-Profit", "Real Estate", "Consulting", "Other",
];

const CAMPUSES = [
  { label: "Lagos (Maryland)", slug: "lagos" },
  { label: "UI, Ibadan", slug: "ui" },
  { label: "Bodija, Ibadan", slug: "bodija" },
  { label: "Ring Road, Ibadan", slug: "ring-road" },
  { label: "Ago-Iwoye", slug: "ago-iwoye" },
  { label: "Ekiti", slug: "ekiti" },
];

interface Assignments {
  dorm_room: string | null;
  activity_team: string | null;
  industry: string | null;
}

interface SubmittedProfile {
  name: string;
  email: string;
  campus: string;
  gender: string;
  industry: string;
  assignments: Assignments | null;
}

const AssignmentCard = ({ icon: Icon, label, value }: { icon: any; label: string; value: string | null }) => (
  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
      <Icon className="h-4 w-4 text-primary" />
    </div>
    <div>
      <span className="text-muted-foreground block text-xs uppercase tracking-wider">{label}</span>
      <span className="font-semibold text-sm">{value || "Pending"}</span>
    </div>
  </div>
);

const SuccessState = ({ submitted }: { submitted: SubmittedProfile }) => (
  <Card className="bg-card/60 backdrop-blur-md border-primary/30 overflow-hidden max-w-lg mx-auto">
    <div className="bg-primary/10 p-4 text-center">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring" }}>
        <CheckCircle2 className="h-10 w-10 text-primary mx-auto mb-2" />
      </motion.div>
      <h3 className="text-xl font-display font-bold text-primary">Profile Submitted!</h3>
      <p className="text-sm text-muted-foreground mt-1">
        Your camp profile has been recorded and assignments are ready.
      </p>
    </div>
    <CardContent className="p-6 space-y-4">
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <span className="text-muted-foreground block text-xs uppercase tracking-wider">Name</span>
          <span className="font-medium">{submitted.name}</span>
        </div>
        <div>
          <span className="text-muted-foreground block text-xs uppercase tracking-wider">Email</span>
          <span className="font-medium">{submitted.email}</span>
        </div>
        <div>
          <span className="text-muted-foreground block text-xs uppercase tracking-wider">Campus</span>
          <span className="font-medium">{submitted.campus}</span>
        </div>
        <div>
          <span className="text-muted-foreground block text-xs uppercase tracking-wider">Gender</span>
          <span className="font-medium">{submitted.gender}</span>
        </div>
      </div>

      {submitted.assignments && (submitted.assignments.dorm_room || submitted.assignments.activity_team) ? (
        <div className="space-y-2 pt-2">
          <h4 className="text-sm font-semibold text-center">Your Assignments</h4>
          <AssignmentCard icon={BedDouble} label="Dorm Room" value={submitted.assignments.dorm_room} />
          <AssignmentCard icon={Swords} label="Activity Team" value={submitted.assignments.activity_team} />
          <AssignmentCard icon={Briefcase} label="Industry Group" value={submitted.assignments.industry} />
        </div>
      ) : (
        <div className="bg-muted/50 rounded-lg p-3 text-center mt-4">
          <p className="text-sm text-muted-foreground">
            🏕️ Assignments will be available once rooms and teams are configured. Check back using the lookup tool below.
          </p>
        </div>
      )}
    </CardContent>
  </Card>
);

export const CamperProfileForm = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");
  const [campus, setCampus] = useState("");
  const [industry, setIndustry] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedProfile | null>(null);
  const [allBranches, setAllBranches] = useState<{ id: string; name: string; slug: string }[]>([]);

  useEffect(() => {
    const fetchBranches = async () => {
      const { data } = await supabase.from("branches_public").select("id, name, slug");
      if (data) setAllBranches(data.filter((b): b is { id: string; name: string; slug: string } => !!b.id && !!b.name && !!b.slug));
    };
    fetchBranches();
  }, []);

  const handleSubmit = async () => {
    if (!name.trim() || !email.trim() || !gender || !campus) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      toast({ title: "Please enter a valid email address", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      // Check for duplicate registration
      const { data: existing } = await supabase
        .from("camp_registrants" as any)
        .select("id")
        .eq("email", email.trim().toLowerCase())
        .maybeSingle();

      const ADMIN_BYPASS_EMAIL = "thediscoverymaryland@gmail.com";
      if (existing && email.trim().toLowerCase() !== ADMIN_BYPASS_EMAIL) {
        toast({ title: "You have already registered for camp!", description: "Check your assignments using the lookup tool below.", variant: "destructive" });
        setIsSubmitting(false);
        return;
      }

      const branch = allBranches.find((b) => b.slug === campus);

      const { data: insertedData, error } = await supabase.from("camp_registrants" as any).insert({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim() || null,
        gender,
        campus_slug: campus,
        branch_id: branch?.id || null,
        industry: industry || null,
      } as any).select("id").single();

      if (error) throw error;

      const registrantId = (insertedData as any)?.id;

      // Auto-assign via edge function
      let assignments: Assignments | null = null;
      if (registrantId) {
        try {
          const { data: assignData, error: assignError } = await supabase.functions.invoke(
            "auto-assign-camper",
            { body: { registrant_id: registrantId } }
          );
          if (!assignError && assignData) {
            assignments = {
              dorm_room: assignData.dorm_room || null,
              activity_team: assignData.activity_team || null,
              industry: assignData.industry || null,
            };
          }
        } catch {
          // Assignment failed silently — camper still registered
        }
      }

      setSubmitted({
        name: name.trim(),
        email: email.trim(),
        campus: CAMPUSES.find((c) => c.slug === campus)?.label || campus,
        gender: gender === "male" ? "Male" : "Female",
        industry: industry || "Not specified",
        assignments,
      });

      toast({ title: "Camp profile submitted! 🎉" });
    } catch (err: any) {
      toast({ title: "Error submitting profile", description: err.message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return <SuccessState submitted={submitted} />;
  }

  return (
    <Card className="bg-card/60 backdrop-blur-md border-primary/20 max-w-lg mx-auto">
      <CardContent className="p-8 space-y-4">
        <div>
          <label className="text-sm font-medium mb-1.5 block">Full Name *</label>
          <Input placeholder="Enter your full name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
        </div>
        <div>
          <label className="text-sm font-medium mb-1.5 block">Email Address *</label>
          <Input type="email" placeholder="your@email.com" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} />
        </div>
        <div>
          <label className="text-sm font-medium mb-1.5 block">Phone Number</label>
          <Input type="tel" placeholder="+234..." value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} />
        </div>
        <div>
          <label className="text-sm font-medium mb-1.5 block">Gender *</label>
          <Select value={gender} onValueChange={setGender}>
            <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="female">Female</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-sm font-medium mb-1.5 block">Campus *</label>
          <Select value={campus} onValueChange={setCampus}>
            <SelectTrigger><SelectValue placeholder="Select your campus" /></SelectTrigger>
            <SelectContent>
              {CAMPUSES.map((c) => (
                <SelectItem key={c.slug} value={c.slug}>{c.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-sm font-medium mb-1.5 block">Industry / Niche</label>
          <Select value={industry} onValueChange={setIndustry}>
            <SelectTrigger><SelectValue placeholder="Select your industry" /></SelectTrigger>
            <SelectContent>
              {INDUSTRIES.map((ind) => (
                <SelectItem key={ind} value={ind}>{ind}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button className="w-full gap-2" size="lg" onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Submitting...</>
          ) : (
            <><Users className="h-4 w-4" /> Complete Camp Profile</>
          )}
        </Button>
      </CardContent>
    </Card>
  );
};

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Loader2, CheckCircle2, Users, BedDouble, Swords, Briefcase, Upload, FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
  { label: "Odo Ona Elewe, Ibadan", slug: "odo-ona-elewe" },
  { label: "Ago-Iwoye", slug: "ago-iwoye" },
  { label: "Ekiti", slug: "ekiti" },
];

const ACCEPTED_FILE_TYPES = ".jpg,.jpeg,.png,.pdf";
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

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
      <h3 className="text-xl font-display font-bold text-primary">Registration Complete!</h3>
      <p className="text-sm text-muted-foreground mt-1">
        You're all set for ADVANCE Camp. Your assignments are below.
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

export const CampRegistrationForm = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");
  const [campus, setCampus] = useState("");
  const [industry, setIndustry] = useState("");
  const [expectations, setExpectations] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedProfile | null>(null);
  const [allBranches, setAllBranches] = useState<{ id: string; name: string; slug: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchBranches = async () => {
      const { data } = await supabase.from("branches_public").select("id, name, slug");
      if (data) setAllBranches(data.filter((b): b is { id: string; name: string; slug: string } => !!b.id && !!b.name && !!b.slug));
    };
    fetchBranches();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      toast({ title: "File too large", description: "Maximum file size is 5MB.", variant: "destructive" });
      e.target.value = "";
      return;
    }

    const validTypes = ["image/jpeg", "image/png", "image/jpg", "application/pdf"];
    if (!validTypes.includes(file.type)) {
      toast({ title: "Invalid file type", description: "Please upload a JPG, PNG, or PDF file.", variant: "destructive" });
      e.target.value = "";
      return;
    }

    setReceiptFile(file);
  };

  const removeFile = () => {
    setReceiptFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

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
      // Check for duplicate registration BEFORE receipt check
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

      if (!receiptFile) {
        toast({ title: "Please upload your payment receipt", variant: "destructive" });
        setIsSubmitting(false);
        return;
      }

      // 1. Upload receipt to storage
      const sanitizedName = receiptFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath = `receipts/${Date.now()}_${sanitizedName}`;

      const { error: uploadError } = await supabase.storage
        .from("camp-receipts")
        .upload(filePath, receiptFile);

      if (uploadError) throw new Error(`Receipt upload failed: ${uploadError.message}`);

      // 2. Insert registrant
      const branch = allBranches.find((b) => b.slug === campus);

      const { data: insertedData, error } = await supabase.from("camp_registrants" as any).insert({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim() || null,
        gender,
        campus_slug: campus,
        branch_id: branch?.id || null,
        industry: industry || null,
        expectations: expectations.trim() || null,
        receipt_url: filePath,
      } as any).select("id").single();

      if (error) throw error;

      const registrantId = (insertedData as any)?.id;

      // 3. Auto-assign via edge function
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

      toast({ title: "Registration complete! 🎉" });
    } catch (err: any) {
      toast({ title: "Error submitting registration", description: err.message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return <SuccessState submitted={submitted} />;
  }

  return (
    <Card className="bg-card/60 backdrop-blur-md border-primary/20 max-w-lg mx-auto">
      <CardContent className="p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mx-auto">
          <Users className="h-6 w-6 text-muted-foreground" />
        </div>
        <h3 className="text-xl font-display font-bold">Registration Closed</h3>
        <p className="text-muted-foreground text-sm">
          Camp registration is currently closed. Thank you for your interest!
        </p>
      </CardContent>
    </Card>
  );
};

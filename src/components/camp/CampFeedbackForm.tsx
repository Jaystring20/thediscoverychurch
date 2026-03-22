import { useState } from "react";
import { Star, Loader2, CheckCircle2, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface StarRatingProps {
  value: number;
  onChange: (v: number) => void;
  label: string;
}

const StarRating = ({ value, onChange, label }: StarRatingProps) => (
  <div className="space-y-1.5">
    <Label className="text-sm font-medium">{label}</Label>
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className="p-0.5 transition-transform hover:scale-110"
        >
          <Star
            className={`h-7 w-7 ${star <= value ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`}
          />
        </button>
      ))}
    </div>
  </div>
);

export const CampFeedbackForm = () => {
  const [step, setStep] = useState<"lookup" | "form" | "success" | "already">("lookup");
  const [email, setEmail] = useState("");
  const [lookingUp, setLookingUp] = useState(false);
  const [registrantId, setRegistrantId] = useState("");
  const [registrantName, setRegistrantName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Ratings
  const [overall, setOverall] = useState(0);
  const [accommodation, setAccommodation] = useState(0);
  const [food, setFood] = useState(0);
  const [sessions, setSessions] = useState(0);
  const [activities, setActivities] = useState(0);
  const [wouldAttend, setWouldAttend] = useState("");
  const [favoritePart, setFavoritePart] = useState("");
  const [improvements, setImprovements] = useState("");
  const [additionalComments, setAdditionalComments] = useState("");

  const handleLookup = async () => {
    if (!email.trim()) return;
    setLookingUp(true);
    try {
      const { data, error } = await supabase
        .from("camp_registrants")
        .select("id, name")
        .eq("email", email.trim().toLowerCase())
        .maybeSingle();

      if (error || !data) {
        toast({ title: "Email not found", description: "This email is not registered for camp meeting.", variant: "destructive" });
        setLookingUp(false);
        return;
      }

      // Check if already submitted
      const { data: existing } = await supabase
        .from("camp_feedback" as any)
        .select("id")
        .eq("registrant_id", data.id)
        .maybeSingle();

      if (existing) {
        setRegistrantName(data.name);
        setStep("already");
        setLookingUp(false);
        return;
      }

      setRegistrantId(data.id);
      setRegistrantName(data.name);
      setStep("form");
    } catch {
      toast({ title: "Error looking up email", variant: "destructive" });
    }
    setLookingUp(false);
  };

  const handleSubmit = async () => {
    if (overall === 0) {
      toast({ title: "Please rate your overall experience", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await supabase.from("camp_feedback" as any).insert({
        registrant_id: registrantId,
        overall_rating: overall,
        accommodation_rating: accommodation || null,
        food_rating: food || null,
        sessions_rating: sessions || null,
        activities_rating: activities || null,
        would_attend_again: wouldAttend || null,
        favorite_part: favoritePart.trim() || null,
        improvements: improvements.trim() || null,
        additional_comments: additionalComments.trim() || null,
      } as any);

      if (error) {
        if (error.code === "23505") {
          setStep("already");
        } else {
          toast({ title: "Error submitting feedback", description: error.message, variant: "destructive" });
        }
        setSubmitting(false);
        return;
      }

      setStep("success");
    } catch {
      toast({ title: "Error submitting feedback", variant: "destructive" });
    }
    setSubmitting(false);
  };

  if (step === "success") {
    return (
      <div className="text-center py-12 space-y-4">
        <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto" />
        <h3 className="text-2xl font-bold">Thank You, {registrantName}!</h3>
        <p className="text-muted-foreground max-w-md mx-auto">
          Your feedback has been submitted successfully. We appreciate you taking the time to share your experience!
        </p>
      </div>
    );
  }

  if (step === "already") {
    return (
      <div className="text-center py-12 space-y-4">
        <MessageSquare className="h-16 w-16 text-primary mx-auto" />
        <h3 className="text-2xl font-bold">Already Submitted</h3>
        <p className="text-muted-foreground max-w-md mx-auto">
          Hi {registrantName}, you've already submitted your feedback. Thank you for sharing your experience!
        </p>
      </div>
    );
  }

  if (step === "lookup") {
    return (
      <div className="max-w-md mx-auto space-y-4">
        <div className="text-center space-y-2">
          <h3 className="text-xl font-bold">Camp Meeting Feedback</h3>
          <p className="text-sm text-muted-foreground">
            Enter the email you registered with to share your feedback
          </p>
        </div>
        <div className="flex gap-2">
          <Input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLookup()}
          />
          <Button onClick={handleLookup} disabled={lookingUp || !email.trim()}>
            {lookingUp ? <Loader2 className="h-4 w-4 animate-spin" /> : "Continue"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="text-center space-y-1">
        <h3 className="text-xl font-bold">Hi {registrantName}! 👋</h3>
        <p className="text-sm text-muted-foreground">
          We'd love to hear about your camp meeting experience
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Rate Your Experience</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <StarRating label="Overall Experience *" value={overall} onChange={setOverall} />
          <StarRating label="Accommodation" value={accommodation} onChange={setAccommodation} />
          <StarRating label="Food & Meals" value={food} onChange={setFood} />
          <StarRating label="Sessions & Teaching" value={sessions} onChange={setSessions} />
          <StarRating label="Activity Teams" value={activities} onChange={setActivities} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Tell Us More</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label>Would you attend again?</Label>
            <RadioGroup value={wouldAttend} onValueChange={setWouldAttend} className="flex gap-4">
              <div className="flex items-center gap-2">
                <RadioGroupItem value="yes" id="attend-yes" />
                <Label htmlFor="attend-yes" className="font-normal">Yes</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="maybe" id="attend-maybe" />
                <Label htmlFor="attend-maybe" className="font-normal">Maybe</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="no" id="attend-no" />
                <Label htmlFor="attend-no" className="font-normal">No</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="favorite">What was your favorite part?</Label>
            <Textarea
              id="favorite"
              placeholder="e.g. The worship sessions were amazing..."
              value={favoritePart}
              onChange={(e) => setFavoritePart(e.target.value)}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="improvements">What could be improved?</Label>
            <Textarea
              id="improvements"
              placeholder="Any suggestions for next time..."
              value={improvements}
              onChange={(e) => setImprovements(e.target.value)}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="comments">Any additional comments?</Label>
            <Textarea
              id="comments"
              placeholder="Anything else you'd like to share..."
              value={additionalComments}
              onChange={(e) => setAdditionalComments(e.target.value)}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSubmit} disabled={submitting || overall === 0} className="w-full" size="lg">
        {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
        Submit Feedback
      </Button>
    </div>
  );
};

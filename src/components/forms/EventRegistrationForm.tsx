import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "react-router-dom";
import { 
  User, Mail, Phone, Briefcase, Calendar, CheckCircle2, 
  Loader2, Send, Sparkles, ShieldCheck 
} from "lucide-react";
import { trackInitiateRegistration, trackCompleteRegistration } from "@/hooks/useMetaPixel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const registrationSchema = z.object({
  fullName: z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name must be less than 100 characters"),
  email: z.string().trim().email("Please enter a valid email").max(255, "Email must be less than 255 characters"),
  phone: z.string().trim().min(10, "Phone number must be at least 10 digits").max(15, "Phone number must be less than 15 digits"),
  ageRange: z.string().min(1, "Please select your age range"),
  careerStage: z.string().min(1, "Please select your career stage"),
  industry: z.string().trim().min(2, "Please enter your industry/field").max(100, "Industry must be less than 100 characters"),
  attendingDays: z.array(z.string()).min(1, "Please select at least one day"),
  interests: z.array(z.string()).optional(),
  heardFrom: z.string().min(1, "Please tell us how you heard about the event"),
  dataConsent: z.boolean().refine((val) => val === true, {
    message: "You must agree to the privacy policy to register",
  }),
});

type RegistrationFormData = z.infer<typeof registrationSchema>;

const ageRanges = [
  { value: "18-22", label: "18-22 years" },
  { value: "23-25", label: "23-25 years" },
  { value: "26-28", label: "26-28 years" },
  { value: "29-30", label: "29-30 years" },
  { value: "30+", label: "30+ years" },
];

const careerStages = [
  { value: "student", label: "Student" },
  { value: "fresh-graduate", label: "Fresh Graduate (0-1 year)" },
  { value: "early-career", label: "Early Career (1-3 years)" },
  { value: "mid-career", label: "Mid Career (3-5 years)" },
  { value: "established", label: "Established (5+ years)" },
  { value: "entrepreneur", label: "Entrepreneur/Business Owner" },
  { value: "transitioning", label: "Career Transitioning" },
];

const eventDays = [
  { id: "day1", label: "Day 1: Career Conference (Jan 24)" },
  { id: "day2", label: "Day 2: Anniversary Service (Jan 25)" },
];

const interestOptions = [
  { id: "pitch-competition", label: "Business Pitch Competition" },
  { id: "cac-registration", label: "CAC Registration Support" },
  { id: "linkedin-optimization", label: "LinkedIn Optimization Lab" },
  { id: "mentorship", label: "Career Mentorship Program" },
  { id: "speed-networking", label: "Speed Networking" },
];

const heardFromOptions = [
  { value: "social-media", label: "Social Media" },
  { value: "friend", label: "Friend/Family" },
  { value: "church", label: "Church Announcement" },
  { value: "website", label: "Website" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "other", label: "Other" },
];

interface EventRegistrationFormProps {
  onSuccess?: () => void;
}

export const EventRegistrationForm = ({ onSuccess }: EventRegistrationFormProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { toast } = useToast();
  const hasTrackedInteraction = useRef(false);

  const form = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      ageRange: "",
      careerStage: "",
      industry: "",
      attendingDays: [],
      interests: [],
      heardFrom: "",
      dataConsent: false,
    },
  });

  // Helper functions to convert IDs to readable labels
  const getEventDayLabels = (dayIds: string[]): string[] => {
    const dayMap: Record<string, string> = {};
    eventDays.forEach(day => { dayMap[day.id] = day.label; });
    return dayIds.map(id => dayMap[id] || id);
  };

  const getInterestLabels = (interestIds: string[]): string[] => {
    const interestMap: Record<string, string> = {};
    interestOptions.forEach(opt => { interestMap[opt.id] = opt.label; });
    return interestIds.map(id => interestMap[id] || id);
  };

  const getHeardFromLabel = (value: string): string => {
    const option = heardFromOptions.find(opt => opt.value === value);
    return option?.label || value;
  };

  const getCareerStageLabel = (value: string): string => {
    const stage = careerStages.find(s => s.value === value);
    return stage?.label || value;
  };

  const onSubmit = async (data: RegistrationFormData) => {
    setIsSubmitting(true);
    
    try {
      // Track registration initiation
      if (!hasTrackedInteraction.current) {
        trackInitiateRegistration("Future Force: Marketplace Impact 2026");
        hasTrackedInteraction.current = true;
      }
      const { data: response, error } = await supabase.functions.invoke('submit-event-registration', {
        body: {
          fullName: data.fullName,
          email: data.email,
          phone: data.phone,
          ageRange: data.ageRange,
          careerStage: getCareerStageLabel(data.careerStage),
          industry: data.industry,
          attendingDays: getEventDayLabels(data.attendingDays),
          interests: getInterestLabels(data.interests || []),
          heardFrom: getHeardFromLabel(data.heardFrom),
          eventName: "Future Force: Marketplace Impact 2026",
          registrationDate: new Date().toISOString(),
        },
      });

      if (error) throw error;

      setIsSuccess(true);
      
      // Track successful registration
      trackCompleteRegistration("Future Force: Marketplace Impact 2026");
      
      toast({
        title: "Registration Successful! 🎉",
        description: "You're all set for Future Force! Check your email for confirmation.",
      });
      
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error("Registration error:", error);
      toast({
        title: "Registration Failed",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-12"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
          className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center"
        >
          <CheckCircle2 className="w-10 h-10 text-primary-foreground" />
        </motion.div>
        <h3 className="text-2xl font-display font-bold mb-2 text-foreground">
          You're Registered!
        </h3>
        <p className="text-muted-foreground mb-6">
          Welcome to the Joshua Generation. See you on January 24-25, 2026!
        </p>
        <div className="flex items-center justify-center gap-2 text-sm text-accent">
          <Sparkles className="w-4 h-4" />
          <span>Check your email for event details</span>
        </div>
      </motion.div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        {/* Personal Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" />
                  Full Name
                </FormLabel>
                <FormControl>
                  <Input 
                    placeholder="John Doe" 
                    {...field} 
                    className="bg-background/50 border-border/50 focus:border-primary"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground flex items-center gap-2">
                  <Mail className="w-4 h-4 text-primary" />
                  Email Address
                </FormLabel>
                <FormControl>
                  <Input 
                    type="email" 
                    placeholder="john@example.com" 
                    {...field} 
                    className="bg-background/50 border-border/50 focus:border-primary"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground flex items-center gap-2">
                  <Phone className="w-4 h-4 text-primary" />
                  Phone Number
                </FormLabel>
                <FormControl>
                  <Input 
                    placeholder="+234 800 000 0000" 
                    {...field} 
                    className="bg-background/50 border-border/50 focus:border-primary"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="ageRange"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary" />
                  Age Range
                </FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="bg-background/50 border-border/50 focus:border-primary">
                      <SelectValue placeholder="Select age range" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {ageRanges.map((range) => (
                      <SelectItem key={range.value} value={range.value}>
                        {range.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Career Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="careerStage"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-primary" />
                  Career Stage
                </FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="bg-background/50 border-border/50 focus:border-primary">
                      <SelectValue placeholder="Select career stage" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {careerStages.map((stage) => (
                      <SelectItem key={stage.value} value={stage.value}>
                        {stage.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="industry"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground">Industry/Field</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="e.g., Tech, Finance, Creative" 
                    {...field} 
                    className="bg-background/50 border-border/50 focus:border-primary"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Event Days Selection */}
        <FormField
          control={form.control}
          name="attendingDays"
          render={() => (
            <FormItem>
              <FormLabel className="text-foreground">Which day(s) will you attend?</FormLabel>
              <div className="grid grid-cols-1 gap-3 mt-2">
                {eventDays.map((day) => (
                  <FormField
                    key={day.id}
                    control={form.control}
                    name="attendingDays"
                    render={({ field }) => (
                      <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value?.includes(day.id)}
                            onCheckedChange={(checked) => {
                              return checked
                                ? field.onChange([...field.value, day.id])
                                : field.onChange(field.value?.filter((value) => value !== day.id));
                            }}
                            className="border-primary data-[state=checked]:bg-primary"
                          />
                        </FormControl>
                        <FormLabel className="text-sm font-normal text-foreground cursor-pointer">
                          {day.label}
                        </FormLabel>
                      </FormItem>
                    )}
                  />
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Interests */}
        <FormField
          control={form.control}
          name="interests"
          render={() => (
            <FormItem>
              <FormLabel className="text-foreground">Activities you're interested in (optional)</FormLabel>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                {interestOptions.map((interest) => (
                  <FormField
                    key={interest.id}
                    control={form.control}
                    name="interests"
                    render={({ field }) => (
                      <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value?.includes(interest.id)}
                            onCheckedChange={(checked) => {
                              return checked
                                ? field.onChange([...(field.value || []), interest.id])
                                : field.onChange(field.value?.filter((value) => value !== interest.id));
                            }}
                            className="border-accent data-[state=checked]:bg-accent"
                          />
                        </FormControl>
                        <FormLabel className="text-sm font-normal text-foreground cursor-pointer">
                          {interest.label}
                        </FormLabel>
                      </FormItem>
                    )}
                  />
                ))}
              </div>
            </FormItem>
          )}
        />

        {/* How did you hear about us */}
        <FormField
          control={form.control}
          name="heardFrom"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-foreground">How did you hear about this event?</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger className="bg-background/50 border-border/50 focus:border-primary">
                    <SelectValue placeholder="Select an option" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {heardFromOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Data Consent */}
        <FormField
          control={form.control}
          name="dataConsent"
          render={({ field }) => (
            <FormItem className="rounded-lg border border-border/50 bg-muted/30 p-4">
              <div className="flex items-start space-x-3">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    className="mt-1 border-primary data-[state=checked]:bg-primary"
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel className="text-sm font-normal text-foreground cursor-pointer">
                    <ShieldCheck className="w-4 h-4 text-primary inline mr-1" />
                    I consent to The Discovery collecting and processing my personal data for event registration and communication purposes. I have read and agree to the{" "}
                    <Link 
                      to="/privacy-policy" 
                      target="_blank" 
                      className="text-primary hover:underline font-medium"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </FormLabel>
                  <p className="text-xs text-muted-foreground">
                    Your data is secure and will only be used for event-related communications. You can withdraw consent at any time.
                  </p>
                </div>
              </div>
              <FormMessage className="mt-2" />
            </FormItem>
          )}
        />

        {/* Submit Button */}
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-6 text-lg rounded-xl bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-primary-foreground font-semibold shadow-lg hover:shadow-primary/30 transition-all duration-300"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Registering...
              </>
            ) : (
              <>
                <Send className="mr-2 h-5 w-5" />
                Complete Registration
              </>
            )}
          </Button>
        </motion.div>

        <p className="text-xs text-center text-muted-foreground">
          By registering, you agree to receive event updates via email and SMS.
        </p>
      </form>
    </Form>
  );
};

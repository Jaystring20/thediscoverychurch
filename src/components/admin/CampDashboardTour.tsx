import { useState, useEffect, useCallback, type RefObject } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Users, BedDouble, Swords, Briefcase, Tent, X } from "lucide-react";

interface TourStep {
  title: string;
  description: string;
  icon: React.ReactNode;
  tabValue: string | null; // null for welcome step
}

const TOUR_STEPS: TourStep[] = [
  {
    title: "Welcome to your Camp Dashboard!",
    description: "Let's walk through the key sections so you can manage camp logistics like a pro. This will only take a moment.",
    icon: <Tent className="h-5 w-5" />,
    tabValue: null,
  },
  {
    title: "Registrants",
    description: "View all camp registrants here. Use filters to narrow by gender, campus, or industry. Export to CSV anytime.",
    icon: <Users className="h-5 w-5" />,
    tabValue: "registrants",
  },
  {
    title: "Dorms",
    description: "Manage dorm room assignments. Use 'Auto-Assign' to intelligently place campers ensuring no same-campus roommates.",
    icon: <BedDouble className="h-5 w-5" />,
    tabValue: "dorms",
  },
  {
    title: "Teams",
    description: "Activity teams are balanced by gender and campus. Auto-assign or manually adjust members across teams.",
    icon: <Swords className="h-5 w-5" />,
    tabValue: "teams",
  },
  {
    title: "Industry",
    description: "Industry networking groups connect campers in similar professional fields for meaningful conversations.",
    icon: <Briefcase className="h-5 w-5" />,
    tabValue: "industry",
  },
];

const STORAGE_KEY = "camp-tour-completed";

interface CampDashboardTourProps {
  tabRefs: Record<string, RefObject<HTMLButtonElement>>;
  onTabChange?: (tab: string) => void;
  restartTrigger?: number;
}

export function CampDashboardTour({ tabRefs, onTabChange, restartTrigger = 0 }: CampDashboardTourProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const completed = localStorage.getItem(STORAGE_KEY);
    if (!completed) {
      // Small delay so the page renders first
      const timer = setTimeout(() => setIsVisible(true), 600);
      return () => clearTimeout(timer);
    }
  }, []);

  // Handle restart trigger
  useEffect(() => {
    if (restartTrigger > 0) {
      setCurrentStep(0);
      setIsVisible(true);
    }
  }, [restartTrigger]);

  const completeTour = useCallback(() => {
    setIsVisible(false);
    localStorage.setItem(STORAGE_KEY, "true");
  }, []);

  const goNext = useCallback(() => {
    if (currentStep < TOUR_STEPS.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      const tabValue = TOUR_STEPS[nextStep].tabValue;
      if (tabValue && onTabChange) {
        onTabChange(tabValue);
      }
    } else {
      completeTour();
    }
  }, [currentStep, onTabChange, completeTour]);

  const goBack = useCallback(() => {
    if (currentStep > 0) {
      const prevStep = currentStep - 1;
      setCurrentStep(prevStep);
      const tabValue = TOUR_STEPS[prevStep].tabValue;
      if (tabValue && onTabChange) {
        onTabChange(tabValue);
      }
    }
  }, [currentStep, onTabChange]);

  if (!isVisible) return null;

  const step = TOUR_STEPS[currentStep];
  const isWelcome = step.tabValue === null;
  const isLast = currentStep === TOUR_STEPS.length - 1;

  // Get anchor position for tab-based steps
  const getTooltipPosition = () => {
    if (isWelcome || !step.tabValue) return null;
    const ref = tabRefs[step.tabValue];
    if (!ref?.current) return null;
    const rect = ref.current.getBoundingClientRect();
    return {
      top: rect.bottom + 12,
      left: Math.max(16, rect.left + rect.width / 2 - 160),
    };
  };

  const position = getTooltipPosition();

  return createPortal(
    <AnimatePresence mode="wait">
      {isVisible && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9998] bg-black/40"
            onClick={completeTour}
          />

          {/* Tooltip card */}
          <motion.div
            key={`step-${currentStep}`}
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="fixed z-[9999] w-[340px] max-w-[calc(100vw-32px)]"
            style={
              isWelcome
                ? { top: "50%", left: "50%", transform: "translate(-50%, -50%)" }
                : position
                ? { top: position.top, left: position.left }
                : { top: "50%", left: "50%", transform: "translate(-50%, -50%)" }
            }
          >
            {/* Arrow for anchored tooltips */}
            {!isWelcome && position && (
              <div
                className="absolute -top-2 w-4 h-4 bg-popover rotate-45 border-l border-t border-border"
                style={{ left: "50%", marginLeft: "-8px" }}
              />
            )}

            <div className="bg-popover border border-border rounded-xl shadow-xl p-5 relative">
              {/* Close button */}
              <button
                onClick={completeTour}
                className="absolute top-3 right-3 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Step indicator */}
              <div className="flex gap-1.5 mb-4">
                {TOUR_STEPS.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full flex-1 transition-colors ${
                      i <= currentStep ? "bg-primary" : "bg-muted"
                    }`}
                  />
                ))}
              </div>

              {/* Icon + title */}
              <div className="flex items-center gap-2 mb-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary">
                  {step.icon}
                </div>
                <h3 className="font-semibold text-foreground text-base">{step.title}</h3>
              </div>

              {/* Description */}
              <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                {step.description}
              </p>

              {/* Actions */}
              <div className="flex items-center justify-between">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={completeTour}
                  className="text-xs text-muted-foreground"
                >
                  Skip Tour
                </Button>
                <div className="flex gap-2">
                  {currentStep > 0 && (
                    <Button variant="outline" size="sm" onClick={goBack}>
                      Back
                    </Button>
                  )}
                  <Button size="sm" onClick={goNext}>
                    {isLast ? "Finish" : "Next"}
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}

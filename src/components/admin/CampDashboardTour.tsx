import { useState, useEffect, useCallback, useRef, type RefObject } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Users, BedDouble, Swords, Briefcase, Tent, X } from "lucide-react";

interface TourStep {
  title: string;
  description: string;
  icon: React.ReactNode;
  tabValue: string | null;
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

interface Position {
  top: number;
  left: number;
  arrowLeft: number;
}

interface CampDashboardTourProps {
  tabRefs: Record<string, RefObject<HTMLButtonElement>>;
  onTabChange?: (tab: string) => void;
  restartTrigger?: number;
}

export function CampDashboardTour({ tabRefs, onTabChange, restartTrigger = 0 }: CampDashboardTourProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [position, setPosition] = useState<Position | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const completed = localStorage.getItem(STORAGE_KEY);
    if (!completed) {
      const timer = setTimeout(() => setIsVisible(true), 600);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    if (restartTrigger > 0) {
      setCurrentStep(0);
      setIsVisible(true);
    }
  }, [restartTrigger]);

  // Recalculate position on step change, resize, and scroll
  const updatePosition = useCallback(() => {
    const step = TOUR_STEPS[currentStep];
    if (!step.tabValue) {
      setPosition(null);
      return;
    }
    const ref = tabRefs[step.tabValue];
    if (!ref?.current) {
      setPosition(null);
      return;
    }
    const rect = ref.current.getBoundingClientRect();
    const tooltipWidth = 340;
    const padding = 16;
    const viewportWidth = window.innerWidth;

    // Center tooltip under the tab, but clamp to viewport
    let left = rect.left + rect.width / 2 - tooltipWidth / 2;
    left = Math.max(padding, Math.min(left, viewportWidth - tooltipWidth - padding));

    // Arrow points to center of the tab
    const arrowLeft = rect.left + rect.width / 2 - left;

    setPosition({
      top: rect.bottom + 12,
      left,
      arrowLeft: Math.max(20, Math.min(arrowLeft, tooltipWidth - 20)),
    });
  }, [currentStep, tabRefs]);

  useEffect(() => {
    if (!isVisible) return;
    // Small delay so the tab switch renders before measuring
    const raf = requestAnimationFrame(() => updatePosition());
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isVisible, updatePosition]);

  const completeTour = useCallback(() => {
    setIsVisible(false);
    localStorage.setItem(STORAGE_KEY, "true");
  }, []);

  const goNext = useCallback(() => {
    if (currentStep < TOUR_STEPS.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      const tabValue = TOUR_STEPS[nextStep].tabValue;
      if (tabValue && onTabChange) onTabChange(tabValue);
    } else {
      completeTour();
    }
  }, [currentStep, onTabChange, completeTour]);

  const goBack = useCallback(() => {
    if (currentStep > 0) {
      const prevStep = currentStep - 1;
      setCurrentStep(prevStep);
      const tabValue = TOUR_STEPS[prevStep].tabValue;
      if (tabValue && onTabChange) onTabChange(tabValue);
    }
  }, [currentStep, onTabChange]);

  // Keyboard navigation
  useEffect(() => {
    if (!isVisible) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") completeTour();
      else if (e.key === "ArrowRight" || e.key === "Enter") goNext();
      else if (e.key === "ArrowLeft") goBack();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isVisible, completeTour, goNext, goBack]);

  if (!isVisible) return null;

  const step = TOUR_STEPS[currentStep];
  const isWelcome = step.tabValue === null;
  const isLast = currentStep === TOUR_STEPS.length - 1;

  // Spotlight the active tab
  const getSpotlightStyle = () => {
    if (isWelcome || !step.tabValue) return null;
    const ref = tabRefs[step.tabValue];
    if (!ref?.current) return null;
    const rect = ref.current.getBoundingClientRect();
    const pad = 4;
    return {
      top: rect.top - pad,
      left: rect.left - pad,
      width: rect.width + pad * 2,
      height: rect.height + pad * 2,
    };
  };

  const spotlight = getSpotlightStyle();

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
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[9998] bg-black/50 backdrop-blur-[2px]"
            onClick={completeTour}
          />

          {/* Spotlight cutout on active tab */}
          {spotlight && (
            <motion.div
              key={`spotlight-${currentStep}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed z-[9998] rounded-lg ring-2 ring-primary/60 shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]"
              style={{
                top: spotlight.top,
                left: spotlight.left,
                width: spotlight.width,
                height: spotlight.height,
                backgroundColor: "transparent",
                pointerEvents: "none",
              }}
            />
          )}

          {/* Tooltip card */}
          <motion.div
            ref={tooltipRef}
            key={`step-${currentStep}`}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="fixed z-[9999] w-[340px] max-w-[calc(100vw-32px)]"
            style={
              isWelcome || !position
                ? { top: "50%", left: "50%", transform: "translate(-50%, -50%)" }
                : { top: position.top, left: position.left }
            }
          >
            {/* Arrow */}
            {!isWelcome && position && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.05, duration: 0.15 }}
                className="absolute -top-[7px] w-3.5 h-3.5 bg-popover rotate-45 border-l border-t border-border"
                style={{ left: position.arrowLeft, marginLeft: -7 }}
              />
            )}

            <div className="bg-popover border border-border rounded-xl shadow-2xl p-5 relative overflow-hidden">
              {/* Subtle gradient accent */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/60 via-primary to-primary/60 rounded-t-xl" />

              {/* Close button */}
              <button
                onClick={completeTour}
                className="absolute top-3 right-3 text-muted-foreground hover:text-foreground transition-colors rounded-full p-0.5 hover:bg-muted"
                aria-label="Close tour"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Step indicator */}
              <div className="flex gap-1.5 mb-4 mt-1">
                {TOUR_STEPS.map((_, i) => (
                  <motion.div
                    key={i}
                    className="h-1.5 rounded-full flex-1"
                    animate={{
                      backgroundColor: i <= currentStep ? "hsl(var(--primary))" : "hsl(var(--muted))",
                    }}
                    transition={{ duration: 0.3 }}
                  />
                ))}
              </div>

              {/* Icon + title */}
              <div className="flex items-center gap-2.5 mb-2">
                <motion.div
                  key={`icon-${currentStep}`}
                  initial={{ rotate: -10, scale: 0.8 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10 text-primary"
                >
                  {step.icon}
                </motion.div>
                <h3 className="font-semibold text-foreground text-base">{step.title}</h3>
              </div>

              {/* Description */}
              <motion.p
                key={`desc-${currentStep}`}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05, duration: 0.2 }}
                className="text-sm text-muted-foreground leading-relaxed mb-5"
              >
                {step.description}
              </motion.p>

              {/* Actions */}
              <div className="flex items-center justify-between">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={completeTour}
                  className="text-xs text-muted-foreground hover:text-foreground"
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

              {/* Keyboard hint */}
              <p className="text-[10px] text-muted-foreground/60 text-center mt-3 select-none">
                Use ← → arrows or Esc to close
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}

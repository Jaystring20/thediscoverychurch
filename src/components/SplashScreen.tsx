import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import logoWhite from "@/assets/logo-white.svg";
import logoLemon from "@/assets/logo-lemon.svg";
import { useTheme } from "@/contexts/ThemeContext";
import { ChevronRight, Users, Calendar, Heart } from "lucide-react";
import { Button } from "./ui/button";

interface SplashScreenProps {
  onComplete: () => void;
}

const slides = [
  {
    icon: Heart,
    title: "Discover Your Purpose",
    description: "Join a vibrant community of believers passionate about faith, growth, and transformation.",
  },
  {
    icon: Users,
    title: "Connect & Grow",
    description: "Find your missional community and grow together through Prayer, Play, Eat, Grow, and Go.",
  },
  {
    icon: Calendar,
    title: "Experience Life Together",
    description: "Attend events, watch sermons, and be part of something bigger than yourself.",
  },
];

export const SplashScreen = ({ onComplete }: SplashScreenProps) => {
  const [isVisible, setIsVisible] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [canSkip, setCanSkip] = useState(false);
  const { theme } = useTheme();

  const logo = theme === "dark" ? logoWhite : logoLemon;

  // Enable skip button after 3 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setCanSkip(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  // Auto-advance slides every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => {
        if (prev < slides.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Auto-complete after 10 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      handleComplete();
    }, 10000);
    return () => clearTimeout(timer);
  }, []);

  const handleComplete = () => {
    setIsVisible(false);
    setTimeout(onComplete, 500);
  };

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide((prev) => prev + 1);
    } else {
      handleComplete();
    }
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-between bg-background py-12 px-6"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          {/* Animated background gradients */}
          <div className="absolute inset-0 overflow-hidden">
            <motion.div
              className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-primary/20 via-transparent to-transparent rounded-full blur-3xl"
              animate={{
                scale: [1, 1.2, 1],
                rotate: [0, 90, 0],
              }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-secondary/20 via-transparent to-transparent rounded-full blur-3xl"
              animate={{
                scale: [1.2, 1, 1.2],
                rotate: [0, -90, 0],
              }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-accent/10 to-pink-500/10 rounded-full blur-3xl"
              animate={{
                scale: [1, 1.3, 1],
              }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>

          {/* Logo at top */}
          <motion.div
            className="relative z-10"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div className="absolute inset-0 blur-2xl bg-primary/30 scale-150" />
            <img
              src={logo}
              alt="The Discovery"
              className="relative h-12 md:h-16 w-auto"
            />
          </motion.div>

          {/* Carousel content */}
          <div className="relative z-10 flex-1 flex flex-col items-center justify-center w-full max-w-md">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide}
                className="flex flex-col items-center text-center gap-6"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
              >
                {/* Icon */}
                <motion.div
                  className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center"
                  animate={{
                    scale: [1, 1.05, 1],
                  }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  {(() => {
                    const IconComponent = slides[currentSlide].icon;
                    return <IconComponent className="w-12 h-12 text-primary" />;
                  })()}
                </motion.div>

                {/* Title */}
                <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                  {slides[currentSlide].title}
                </h2>

                {/* Description */}
                <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
                  {slides[currentSlide].description}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Dot indicators */}
            <div className="flex gap-3 mt-10">
              {slides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentSlide
                      ? "bg-primary w-8"
                      : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>

          {/* Bottom actions */}
          <motion.div
            className="relative z-10 w-full max-w-md flex flex-col gap-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            {/* Next / Get Started button */}
            <Button
              onClick={nextSlide}
              className="w-full py-6 text-lg font-semibold"
              size="lg"
            >
              {currentSlide === slides.length - 1 ? "Get Started" : "Next"}
              <ChevronRight className="ml-2 w-5 h-5" />
            </Button>

            {/* Skip button */}
            <AnimatePresence>
              {canSkip && (
                <motion.button
                  onClick={handleComplete}
                  className="text-muted-foreground hover:text-foreground transition-colors text-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  Skip intro
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Bottom branding */}
          <motion.div
            className="absolute bottom-4 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.5 }}
          >
            <p className="text-xs text-muted-foreground/60">
              An expression of Global Harvest Churches Worldwide
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

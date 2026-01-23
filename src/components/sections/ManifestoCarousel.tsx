import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Target, Mic2, Brain, Rocket, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

const manifesto = [
  {
    icon: Target,
    title: "Your Assignment, Not Just Your Job",
    description: "You're not just building careers; you're carrying divine assignments into secular spaces.",
    accent: "from-primary to-accent",
    bgGradient: "from-primary/20 via-accent/10 to-transparent"
  },
  {
    icon: Mic2,
    title: "Your Pulpit is Your Position",
    description: "The marketplace isn't separate from your calling—it IS your pulpit.",
    accent: "from-accent to-secondary",
    bgGradient: "from-accent/20 via-secondary/10 to-transparent"
  },
  {
    icon: Brain,
    title: "AI Meets Almighty Intelligence",
    description: "AI is a tool; Almighty Intelligence (God's wisdom) is your edge.",
    accent: "from-secondary to-primary",
    bgGradient: "from-secondary/20 via-primary/10 to-transparent"
  },
  {
    icon: Rocket,
    title: "Occupy, Don't Just Occupy Space",
    description: "The Joshua Generation doesn't just work jobs; they occupy territories for Kingdom impact.",
    accent: "from-primary via-accent to-secondary",
    bgGradient: "from-primary/20 via-accent/10 to-transparent"
  }
];

const AUTOPLAY_INTERVAL = 5000; // 5 seconds per slide

export const ManifestoCarousel = () => {
  const [current, setCurrent] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % manifesto.length);
    setProgress(0);
  }, []);

  const prev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + manifesto.length) % manifesto.length);
    setProgress(0);
  }, []);

  const goToSlide = useCallback((index: number) => {
    setCurrent(index);
    setProgress(0);
  }, []);

  // Auto-advance and progress bar
  useEffect(() => {
    if (!isPlaying) return;

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          next();
          return 0;
        }
        return prev + (100 / (AUTOPLAY_INTERVAL / 50));
      });
    }, 50);

    return () => clearInterval(progressInterval);
  }, [isPlaying, next]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        prev();
        setIsPlaying(false);
      } else if (e.key === "ArrowRight") {
        next();
        setIsPlaying(false);
      } else if (e.key === " ") {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [next, prev]);

  const currentItem = manifesto[current];
  const IconComponent = currentItem.icon;

  return (
    <div className="relative max-w-4xl mx-auto">
      {/* Story-style progress indicators */}
      <div className="flex gap-2 mb-8">
        {manifesto.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className="relative flex-1 h-1.5 rounded-full bg-muted/30 overflow-hidden group cursor-pointer"
          >
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-primary via-accent to-secondary rounded-full"
              initial={false}
              animate={{
                scaleX: index < current ? 1 : index === current ? progress / 100 : 0
              }}
              style={{ transformOrigin: "left" }}
              transition={{ duration: 0.1 }}
            />
            <div className="absolute inset-0 bg-primary/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        ))}
      </div>

      {/* Main carousel card */}
      <div 
        className="relative min-h-[400px] md:min-h-[450px]"
        onMouseEnter={() => setIsPlaying(false)}
        onMouseLeave={() => setIsPlaying(true)}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 100, rotateY: 15, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, rotateY: 0, scale: 1 }}
            exit={{ opacity: 0, x: -100, rotateY: -15, scale: 0.9 }}
            transition={{ 
              duration: 0.5, 
              ease: [0.25, 0.46, 0.45, 0.94],
              rotateY: { duration: 0.6 }
            }}
            className="absolute inset-0"
          >
            {/* Background gradient that changes with slide */}
            <motion.div 
              className={`absolute inset-0 bg-gradient-to-br ${currentItem.bgGradient} rounded-3xl blur-3xl opacity-50`}
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 4, repeat: Infinity }}
            />

            {/* Card content */}
            <div className="relative glass-card-strong rounded-3xl p-8 md:p-12 h-full flex flex-col items-center justify-center text-center glow-border">
              {/* Animated icon */}
              <motion.div
                className={`w-24 h-24 md:w-32 md:h-32 rounded-3xl bg-gradient-to-br ${currentItem.accent} flex items-center justify-center mb-8 shadow-2xl relative`}
                animate={{
                  rotate: [0, 5, -5, 0],
                  scale: [1, 1.05, 1],
                  boxShadow: [
                    "0 0 30px hsl(var(--primary) / 0.3)",
                    "0 0 60px hsl(var(--primary) / 0.5)",
                    "0 0 30px hsl(var(--primary) / 0.3)"
                  ]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <IconComponent className="w-12 h-12 md:w-16 md:h-16 text-primary-foreground" />
                
                {/* Orbiting particles */}
                <motion.div
                  className="absolute w-3 h-3 bg-accent rounded-full"
                  animate={{
                    rotate: 360,
                    x: [50, 50],
                    y: [0, 0]
                  }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  style={{ 
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    marginTop: "-6px",
                    marginLeft: "44px"
                  }}
                />
              </motion.div>

              {/* Slide number indicator */}
              <motion.span
                className="text-sm font-semibold text-muted-foreground mb-4 uppercase tracking-widest"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                Principle {current + 1} of {manifesto.length}
              </motion.span>

              {/* Title */}
              <motion.h3
                className="text-2xl md:text-4xl font-display font-bold mb-6 bg-gradient-to-r from-foreground via-primary to-accent bg-clip-text text-transparent"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                {currentItem.title}
              </motion.h3>

              {/* Description */}
              <motion.p
                className="text-lg md:text-xl text-muted-foreground max-w-2xl leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                {currentItem.description}
              </motion.p>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation arrows */}
        <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between pointer-events-none px-4 md:-mx-16">
          <Button
            variant="outline"
            size="icon"
            onClick={() => { prev(); setIsPlaying(false); }}
            className="rounded-full w-12 h-12 border-primary/30 bg-background/80 backdrop-blur-sm hover:border-primary hover:bg-primary/10 pointer-events-auto shadow-lg"
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => { next(); setIsPlaying(false); }}
            className="rounded-full w-12 h-12 border-primary/30 bg-background/80 backdrop-blur-sm hover:border-primary hover:bg-primary/10 pointer-events-auto shadow-lg"
          >
            <ChevronRight className="h-6 w-6" />
          </Button>
        </div>
      </div>

      {/* Bottom controls */}
      <div className="flex items-center justify-center gap-4 mt-8">
        {/* Play/Pause button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsPlaying(!isPlaying)}
          className="rounded-full w-10 h-10 hover:bg-primary/10"
        >
          {isPlaying ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4" />
          )}
        </Button>

        {/* Dot indicators */}
        <div className="flex gap-3">
          {manifesto.map((_, index) => (
            <button
              key={index}
              onClick={() => { goToSlide(index); setIsPlaying(false); }}
              className={`relative h-3 rounded-full transition-all duration-300 ${
                index === current 
                  ? 'w-10 bg-gradient-to-r from-primary via-accent to-secondary' 
                  : 'w-3 bg-muted hover:bg-primary/50'
              }`}
            >
              {index === current && (
                <motion.div
                  className="absolute inset-0 rounded-full bg-primary/30"
                  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              )}
            </button>
          ))}
        </div>

        {/* Keyboard hint */}
        <span className="hidden md:flex items-center gap-1 text-xs text-muted-foreground ml-4">
          <kbd className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground">←</kbd>
          <kbd className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground">→</kbd>
          <span className="ml-1">to navigate</span>
        </span>
      </div>
    </div>
  );
};

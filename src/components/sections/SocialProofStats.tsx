import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { Users, MapPin, Calendar, Heart, Sparkles, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { useInView } from "framer-motion";
import { useRef } from "react";

const stats = [
  {
    icon: Users,
    value: 2500,
    suffix: "+",
    label: "Active Members",
    description: "Growing community",
    color: "from-primary to-secondary",
  },
  {
    icon: MapPin,
    value: 5,
    suffix: "",
    label: "Branches",
    description: "Across Nigeria",
    color: "from-accent to-primary",
  },
  {
    icon: Calendar,
    value: 150,
    suffix: "+",
    label: "Events Hosted",
    description: "Life-changing gatherings",
    color: "from-secondary to-accent",
  },
  {
    icon: Heart,
    value: 500,
    suffix: "+",
    label: "Lives Changed",
    description: "Transformed by grace",
    color: "from-highlight to-primary",
  },
];

function AnimatedCounter({ value, suffix }: { value: number; suffix: string }) {
  const [displayValue, setDisplayValue] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  useEffect(() => {
    if (isInView) {
      const duration = 2000;
      const startTime = Date.now();
      
      const updateCounter = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        setDisplayValue(Math.floor(value * easeOutQuart));
        
        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        }
      };
      
      requestAnimationFrame(updateCounter);
    }
  }, [isInView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {displayValue.toLocaleString()}{suffix}
    </span>
  );
}

export const SocialProofStats = () => {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-primary/5 to-background" />
      
      {/* Animated orbs */}
      <motion.div 
        className="absolute top-20 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl"
        animate={{ 
          x: [0, 50, 0], 
          y: [0, -30, 0],
          scale: [1, 1.2, 1] 
        }}
        transition={{ duration: 10, repeat: Infinity }}
      />
      <motion.div 
        className="absolute bottom-20 right-1/4 w-80 h-80 bg-accent/10 rounded-full blur-3xl"
        animate={{ 
          x: [0, -50, 0], 
          y: [0, 30, 0],
          scale: [1.2, 1, 1.2] 
        }}
        transition={{ duration: 12, repeat: Infinity }}
      />

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <motion.div 
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary mb-6"
            whileHover={{ scale: 1.05 }}
          >
            <TrendingUp className="h-4 w-4" />
            <span className="text-sm font-medium">Growing Impact</span>
          </motion.div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            The Movement is <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary">Growing</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Join thousands of young people discovering authentic faith across Nigeria
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 60, rotateX: -30 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15, duration: 0.6, type: "spring", stiffness: 100 }}
            >
              <motion.div
                className="relative group h-full"
                whileHover={{ 
                  y: -12, 
                  scale: 1.05,
                  rotateY: 5,
                }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
              >
                {/* Card */}
                <div className="relative h-full bg-card/40 backdrop-blur-xl border border-border/50 rounded-2xl p-8 text-center overflow-hidden">
                  {/* Gradient glow */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
                  
                  {/* Icon */}
                  <motion.div 
                    className={`w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br ${stat.color} p-0.5`}
                    whileHover={{ rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 0.5 }}
                  >
                    <div className="w-full h-full bg-card rounded-2xl flex items-center justify-center">
                      <stat.icon className="h-7 w-7 text-primary" />
                    </div>
                  </motion.div>

                  {/* Value */}
                  <div className="text-4xl md:text-5xl font-bold mb-2">
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                  </div>

                  {/* Label */}
                  <h3 className="text-lg font-semibold mb-1">{stat.label}</h3>
                  <p className="text-sm text-muted-foreground">{stat.description}</p>

                  {/* Sparkle decoration */}
                  <motion.div 
                    className="absolute top-4 right-4 text-highlight/50"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                  >
                    <Sparkles className="h-5 w-5" />
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

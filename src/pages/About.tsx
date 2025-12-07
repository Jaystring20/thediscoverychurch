import { motion, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { useRef } from "react";
import {
  Heart,
  Target,
  Eye,
  Sparkles,
  ArrowRight,
  Users,
  Zap,
  BookOpen,
  Shield,
  Star,
  Circle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { MainLayout } from "@/components/layout/MainLayout";
import { LeadershipTeam } from "@/components/sections/LeadershipTeam";

const coreValues = [
  {
    title: "Discipleship",
    icon: BookOpen,
    color: "from-gray-800 to-gray-900 dark:from-gray-700 dark:to-gray-800",
    accentColor: "group-hover:shadow-gray-500/30",
    description:
      "We are a community of believers committed to following Christ's teachings and examples, and helping others become followers of Christ.",
  },
  {
    title: "Love",
    icon: Heart,
    color: "from-secondary to-teal-500",
    accentColor: "group-hover:shadow-secondary/30",
    description:
      "We exude the love of God, and this flows through every aspect of our ministry, caring for people in our immediate and external communities.",
  },
  {
    title: "Dynamism",
    icon: Zap,
    color: "from-highlight to-lime-400",
    accentColor: "group-hover:shadow-highlight/30",
    description:
      "We are youthful at heart and are flexible enough to identify with the times to draw young people to Christ.",
  },
  {
    title: "Authenticity",
    icon: Shield,
    color: "from-primary to-accent",
    accentColor: "group-hover:shadow-primary/30",
    description:
      "We are true in our faith, resolute in our beliefs and absolutely Bible based in all that we do.",
  },
];

const pillars = [
  {
    title: "Our Belief",
    icon: Heart,
    color: "from-highlight to-lime-400",
    bgGlow: "bg-highlight/20",
    description:
      "We believe that everyone is loved and accepted by God without exception.",
  },
  {
    title: "Our Purpose",
    icon: Target,
    color: "from-primary to-accent",
    bgGlow: "bg-primary/20",
    description:
      "To disciple young people to become like Christ so that they can influence culture.",
  },
  {
    title: "Our Vision",
    icon: Eye,
    color: "from-secondary to-teal-500",
    bgGlow: "bg-secondary/20",
    description:
      "To become a global movement of young individuals inspiring people to follow Christ for authentic fellowship with God and others.",
  },
];

// Floating particle component
const FloatingParticle = ({ delay, duration, x, y, size }: { delay: number; duration: number; x: string; y: string; size: number }) => (
  <motion.div
    className="absolute rounded-full bg-highlight/30"
    style={{ left: x, top: y, width: size, height: size }}
    animate={{
      y: [0, -40, 0],
      x: [0, 20, 0],
      opacity: [0.3, 0.8, 0.3],
      scale: [1, 1.5, 1],
    }}
    transition={{
      duration,
      repeat: Infinity,
      delay,
      ease: "easeInOut",
    }}
  />
);

// Animated ring component
const AnimatedRing = ({ size, delay, color }: { size: number; delay: number; color: string }) => (
  <motion.div
    className={`absolute rounded-full border-2 ${color}`}
    style={{ width: size, height: size }}
    initial={{ scale: 0.8, opacity: 0 }}
    animate={{
      scale: [0.8, 1.2, 0.8],
      opacity: [0.2, 0.5, 0.2],
      rotate: [0, 180, 360],
    }}
    transition={{
      duration: 8,
      repeat: Infinity,
      delay,
      ease: "easeInOut",
    }}
  />
);

const About = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const heroY = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.5], [1, 0.9]);

  // Staggered text animation
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30, rotateX: -15 },
    visible: {
      opacity: 1,
      y: 0,
      rotateX: 0,
      transition: { type: "spring", stiffness: 100, damping: 12 },
    },
  };

  const wordVariants = {
    hidden: { opacity: 0, y: 40, filter: "blur(10px)" },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        delay: 0.4 + i * 0.12,
        duration: 0.6,
        ease: [0.25, 0.46, 0.45, 0.94],
      },
    }),
  };

  const headingWords = [
    { text: "An", highlight: false },
    { text: "Authentic", highlight: false },
    { text: "Church", highlight: true },
    { text: "Community", highlight: true },
  ];

  return (
    <MainLayout>
      {/* Hero Section */}
      <section
        ref={heroRef}
        className="relative min-h-[90vh] flex items-center justify-center overflow-hidden pt-20"
      >
        {/* Animated Background Mesh */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Large animated orbs */}
          <motion.div
            className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-primary/20 blur-[150px]"
            animate={{
              scale: [1, 1.4, 1],
              opacity: [0.3, 0.6, 0.3],
              x: [0, 50, 0],
              y: [0, -30, 0],
            }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute -bottom-60 -left-60 w-[700px] h-[700px] rounded-full bg-highlight/20 blur-[180px]"
            animate={{
              scale: [1.3, 1, 1.3],
              opacity: [0.4, 0.2, 0.4],
              x: [0, -40, 0],
              y: [0, 60, 0],
            }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute top-1/3 left-1/4 w-[400px] h-[400px] rounded-full bg-secondary/15 blur-[120px]"
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.2, 0.5, 0.2],
              rotate: [0, 180, 360],
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          />
          <motion.div
            className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] rounded-full bg-accent/10 blur-[100px]"
            animate={{
              scale: [1.2, 0.9, 1.2],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* Floating particles */}
          {[...Array(12)].map((_, i) => (
            <FloatingParticle
              key={i}
              delay={i * 0.4}
              duration={4 + (i % 3)}
              x={`${10 + i * 7}%`}
              y={`${15 + (i % 4) * 20}%`}
              size={4 + (i % 3) * 2}
            />
          ))}

          {/* Animated rings */}
          <div className="absolute top-1/4 right-1/4 flex items-center justify-center">
            <AnimatedRing size={200} delay={0} color="border-primary/20" />
            <AnimatedRing size={280} delay={1} color="border-highlight/15" />
            <AnimatedRing size={360} delay={2} color="border-secondary/10" />
          </div>

          {/* Grid pattern overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(154,234,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(154,234,0,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
        </div>

        <motion.div
          className="container mx-auto px-4 relative z-10"
          style={{ y: heroY, opacity: heroOpacity, scale: heroScale }}
        >
          <motion.div
            className="text-center max-w-5xl mx-auto"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Badge with pulse animation */}
            <motion.span
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full glass-card text-highlight text-sm font-semibold mb-10 border border-highlight/30 relative overflow-hidden"
              variants={itemVariants}
              whileHover={{ scale: 1.05, boxShadow: "0 0 40px rgba(154, 234, 0, 0.3)" }}
            >
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-highlight/20 to-transparent"
                animate={{ x: ["-200%", "200%"] }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              />
              <motion.span
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              >
                <Sparkles className="h-4 w-4" />
              </motion.span>
              About The Discovery
              <motion.span
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Star className="h-3 w-3 fill-highlight" />
              </motion.span>
            </motion.span>

            {/* Animated heading with word reveal */}
            <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-display font-bold mb-10 tracking-tight leading-[1.1]">
              <span className="flex flex-wrap justify-center gap-x-4 md:gap-x-6">
                {headingWords.map((word, i) => (
                  <motion.span
                    key={i}
                    className={`inline-block ${word.highlight ? "text-primary" : ""}`}
                    custom={i}
                    variants={wordVariants}
                    initial="hidden"
                    animate="visible"
                    whileHover={{ 
                      scale: 1.05, 
                      color: "hsl(var(--highlight))",
                      transition: { duration: 0.2 }
                    }}
                  >
                    {word.text}
                  </motion.span>
                ))}
              </span>
            </h1>

            {/* Subtitle with word highlighting */}
            <motion.p
              className="text-xl md:text-2xl lg:text-3xl text-muted-foreground max-w-4xl mx-auto leading-relaxed"
              variants={itemVariants}
            >
              We provide an authentic church community that helps young people achieve{" "}
              <motion.span
                className="text-accent font-semibold relative inline-block"
                whileHover={{ scale: 1.1 }}
              >
                spiritual growth
                <motion.span
                  className="absolute -bottom-1 left-0 w-full h-1 bg-accent/50 rounded-full"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 1.5, duration: 0.8 }}
                />
              </motion.span>{" "}
              and{" "}
              <motion.span
                className="text-highlight font-semibold relative inline-block"
                whileHover={{ scale: 1.1 }}
              >
                supernatural experiences
                <motion.span
                  className="absolute -bottom-1 left-0 w-full h-1 bg-highlight/50 rounded-full"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 1.8, duration: 0.8 }}
                />
              </motion.span>
              .
            </motion.p>

            {/* Scroll indicator */}
            <motion.div
              className="mt-16"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2 }}
            >
              <motion.div
                className="flex flex-col items-center gap-2"
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <span className="text-sm text-muted-foreground">Scroll to explore</span>
                <motion.div
                  className="w-6 h-10 rounded-full border-2 border-highlight/40 flex items-start justify-center p-2"
                >
                  <motion.div
                    className="w-1.5 h-1.5 rounded-full bg-highlight"
                    animate={{ y: [0, 12, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                </motion.div>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* Belief, Purpose, Vision Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 discovery-pattern opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />

        {/* Animated connecting lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }}>
          <motion.path
            d="M 50% 20% Q 30% 50% 50% 80%"
            stroke="url(#gradient1)"
            strokeWidth="2"
            fill="none"
            initial={{ pathLength: 0, opacity: 0 }}
            whileInView={{ pathLength: 1, opacity: 0.3 }}
            viewport={{ once: true }}
            transition={{ duration: 2 }}
          />
          <defs>
            <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="hsl(var(--primary))" />
              <stop offset="100%" stopColor="hsl(var(--highlight))" />
            </linearGradient>
          </defs>
        </svg>

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            className="text-center mb-20"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 100 }}
          >
            <motion.div
              className="inline-block mb-6"
              initial={{ scale: 0, rotate: -180 }}
              whileInView={{ scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto shadow-lg">
                <Target className="h-8 w-8 text-white" />
              </div>
            </motion.div>
            <motion.h2
              className="text-4xl md:text-5xl lg:text-6xl font-display font-bold"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              What Drives <span className="text-accent">Us</span>
            </motion.h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-7xl mx-auto">
            {pillars.map((pillar, index) => (
              <motion.div
                key={pillar.title}
                className="relative group"
                initial={{ opacity: 0, y: 60, rotateY: -15 }}
                whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2, type: "spring", stiffness: 80 }}
              >
                {/* Glow effect behind card */}
                <motion.div
                  className={`absolute -inset-4 ${pillar.bgGlow} rounded-[2rem] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
                />

                <motion.div
                  className="glass-card-strong rounded-3xl p-10 text-center relative overflow-hidden h-full"
                  whileHover={{ y: -15, scale: 1.03, rotateY: 5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  {/* Animated border gradient */}
                  <motion.div
                    className="absolute inset-0 rounded-3xl"
                    style={{
                      background: "linear-gradient(45deg, transparent, hsl(var(--highlight) / 0.2), transparent)",
                      backgroundSize: "200% 200%",
                    }}
                    animate={{
                      backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"],
                    }}
                    transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                  />

                  {/* Icon with 3D effect */}
                  <motion.div
                    className={`w-28 h-28 mx-auto mb-8 rounded-full bg-gradient-to-br ${pillar.color} flex items-center justify-center shadow-2xl relative`}
                    whileHover={{ rotate: 15, scale: 1.15 }}
                    animate={{
                      boxShadow: [
                        "0 10px 40px rgba(154, 234, 0, 0.2)",
                        "0 20px 60px rgba(154, 234, 0, 0.4)",
                        "0 10px 40px rgba(154, 234, 0, 0.2)",
                      ],
                    }}
                    transition={{ boxShadow: { duration: 3, repeat: Infinity } }}
                  >
                    {/* Inner glow ring */}
                    <motion.div
                      className="absolute inset-2 rounded-full border-2 border-white/30"
                      animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                    <pillar.icon className="h-14 w-14 text-white relative z-10" />
                  </motion.div>

                  <motion.h3
                    className="text-2xl md:text-3xl font-display font-bold mb-5 group-hover:text-highlight transition-colors duration-300"
                    whileHover={{ letterSpacing: "0.05em" }}
                  >
                    {pillar.title}
                  </motion.h3>

                  <p className="text-muted-foreground leading-relaxed text-lg">
                    {pillar.description}
                  </p>

                  {/* Decorative corner accents */}
                  <motion.div
                    className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-highlight/30 rounded-tr-lg opacity-0 group-hover:opacity-100"
                    initial={{ scale: 0 }}
                    whileHover={{ scale: 1 }}
                    transition={{ duration: 0.3 }}
                  />
                  <motion.div
                    className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-highlight/30 rounded-bl-lg opacity-0 group-hover:opacity-100"
                    initial={{ scale: 0 }}
                    whileHover={{ scale: 1 }}
                    transition={{ duration: 0.3 }}
                  />
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Values Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-secondary/5" />

        {/* Animated background shapes */}
        <motion.div
          className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-primary/10 blur-[120px]"
          animate={{
            scale: [1, 1.3, 1],
            x: [0, 50, 0],
            y: [0, 30, 0],
          }}
          transition={{ duration: 10, repeat: Infinity }}
        />
        <motion.div
          className="absolute -bottom-40 -right-40 w-[400px] h-[400px] rounded-full bg-highlight/15 blur-[100px]"
          animate={{
            scale: [1.2, 1, 1.2],
            x: [0, -40, 0],
            y: [0, -30, 0],
          }}
          transition={{ duration: 12, repeat: Infinity }}
        />

        {/* Floating decorative elements */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={`shape-${i}`}
            className="absolute"
            style={{
              left: `${20 + i * 12}%`,
              top: `${30 + (i % 3) * 20}%`,
            }}
            animate={{
              y: [0, -30, 0],
              rotate: [0, 360],
              opacity: [0.2, 0.5, 0.2],
            }}
            transition={{
              duration: 8 + i,
              repeat: Infinity,
              delay: i * 0.5,
            }}
          >
            <Circle className="w-4 h-4 text-highlight/30" />
          </motion.div>
        ))}

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            className="text-center mb-20"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <motion.span
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass-card text-primary font-semibold text-sm uppercase tracking-wider mb-6 border border-primary/30"
              whileHover={{ scale: 1.05 }}
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", delay: 0.2 }}
            >
              <motion.span
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              >
                <Shield className="h-4 w-4" />
              </motion.span>
              Our Foundation
            </motion.span>
            <motion.h2
              className="text-4xl md:text-5xl lg:text-6xl font-display font-bold"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              Core <span className="text-secondary">Values</span>
            </motion.h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {coreValues.map((value, index) => (
              <motion.div
                key={value.title}
                className={`glass-card-strong rounded-2xl p-8 group hover-glow flex gap-6 relative overflow-hidden ${value.accentColor} transition-shadow duration-500`}
                initial={{ opacity: 0, x: index % 2 === 0 ? -60 : 60, rotateY: index % 2 === 0 ? -10 : 10 }}
                whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15, type: "spring", stiffness: 80 }}
                whileHover={{ scale: 1.03, y: -5 }}
              >
                {/* Shimmer effect */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-12"
                  initial={{ x: "-100%" }}
                  whileHover={{ x: "100%" }}
                  transition={{ duration: 0.8 }}
                />

                <motion.div
                  className={`w-20 h-20 flex-shrink-0 rounded-2xl bg-gradient-to-br ${value.color} flex items-center justify-center shadow-xl relative`}
                  whileHover={{ rotate: 15, scale: 1.1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  {/* Pulse ring */}
                  <motion.div
                    className="absolute inset-0 rounded-2xl border-2 border-white/20"
                    animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  <value.icon className="h-10 w-10 text-white relative z-10" />
                </motion.div>

                <div className="flex-1">
                  <motion.h3
                    className="text-2xl font-display font-bold mb-3 group-hover:text-highlight transition-colors duration-300"
                    whileHover={{ x: 5 }}
                  >
                    {value.title}
                  </motion.h3>
                  <p className="text-muted-foreground leading-relaxed text-lg">
                    {value.description}
                  </p>
                </div>

                {/* Number indicator */}
                <motion.span
                  className="absolute top-4 right-4 text-6xl font-display font-bold text-foreground/5 group-hover:text-highlight/10 transition-colors"
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 + 0.5 }}
                >
                  {String(index + 1).padStart(2, "0")}
                </motion.span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership Team */}
      <LeadershipTeam />

      {/* CTA Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-highlight/10" />

        {/* Animated background orbs */}
        <motion.div
          className="absolute top-1/4 left-1/4 w-80 h-80 bg-primary/20 rounded-full blur-[120px]"
          animate={{
            scale: [1, 1.4, 1],
            opacity: [0.3, 0.6, 0.3],
            x: [0, 30, 0],
            y: [0, -20, 0],
          }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-60 h-60 bg-highlight/25 rounded-full blur-[100px]"
          animate={{
            scale: [1.3, 1, 1.3],
            opacity: [0.4, 0.2, 0.4],
            x: [0, -20, 0],
            y: [0, 30, 0],
          }}
          transition={{ duration: 10, repeat: Infinity }}
        />

        {/* Floating stars */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={`star-${i}`}
            className="absolute"
            style={{
              left: `${10 + i * 10}%`,
              top: `${20 + (i % 4) * 15}%`,
            }}
            animate={{
              y: [0, -20, 0],
              rotate: [0, 180, 360],
              scale: [1, 1.3, 1],
              opacity: [0.3, 0.7, 0.3],
            }}
            transition={{
              duration: 5 + i,
              repeat: Infinity,
              delay: i * 0.3,
            }}
          >
            <Star className="w-3 h-3 text-highlight fill-highlight/50" />
          </motion.div>
        ))}

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            className="glass-card-strong rounded-[3rem] p-12 md:p-20 text-center max-w-5xl mx-auto relative overflow-hidden"
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 80 }}
          >
            {/* Animated border */}
            <motion.div
              className="absolute inset-0 rounded-[3rem] p-[2px]"
              style={{
                background: "linear-gradient(90deg, hsl(var(--highlight)), hsl(var(--primary)), hsl(var(--secondary)), hsl(var(--highlight)))",
                backgroundSize: "300% 300%",
              }}
              animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
              transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
            >
              <div className="w-full h-full rounded-[3rem] bg-card" />
            </motion.div>

            <div className="relative z-10">
              {/* Animated icon */}
              <motion.div
                className="w-24 h-24 mx-auto mb-10 rounded-full bg-gradient-to-br from-highlight via-primary to-secondary flex items-center justify-center shadow-2xl relative"
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
              >
                <motion.div
                  className="absolute inset-0 rounded-full"
                  animate={{
                    boxShadow: [
                      "0 0 30px rgba(154, 234, 0, 0.3)",
                      "0 0 60px rgba(154, 234, 0, 0.6)",
                      "0 0 30px rgba(154, 234, 0, 0.3)",
                    ],
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <Users className="h-12 w-12 text-white" />
              </motion.div>

              <motion.h2
                className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-8"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
              >
                Ready to be part of the{" "}
                <motion.span
                  className="text-highlight inline-block"
                  whileHover={{ scale: 1.1, rotate: [-2, 2, -2, 0] }}
                  transition={{ duration: 0.3 }}
                >
                  movement?
                </motion.span>
              </motion.h2>

              <motion.p
                className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
              >
                Join a community of young believers who are discovering authentic faith together.
              </motion.p>

              <motion.div
                className="flex flex-col sm:flex-row gap-5 justify-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 }}
              >
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    asChild
                    size="lg"
                    className="group text-lg px-10 py-7 rounded-full bg-highlight text-highlight-foreground hover:bg-highlight/90 glow-lime relative overflow-hidden"
                  >
                    <Link to="/communities">
                      <motion.span
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12"
                        initial={{ x: "-100%" }}
                        whileHover={{ x: "100%" }}
                        transition={{ duration: 0.6 }}
                      />
                      <span className="relative z-10 flex items-center">
                        Find Your Community
                        <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-2 transition-transform" />
                      </span>
                    </Link>
                  </Button>
                </motion.div>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="text-lg px-10 py-7 rounded-full border-highlight/40 hover:border-highlight hover:bg-highlight/10 transition-all duration-300"
                  >
                    <Link to="/events">View Upcoming Events</Link>
                  </Button>
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>
    </MainLayout>
  );
};

export default About;

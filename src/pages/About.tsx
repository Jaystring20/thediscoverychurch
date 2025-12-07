import { motion } from "framer-motion";
import { Link } from "react-router-dom";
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { MainLayout } from "@/components/layout/MainLayout";
import { LeadershipTeam } from "@/components/sections/LeadershipTeam";

const coreValues = [
  {
    title: "Discipleship",
    icon: BookOpen,
    color: "from-gray-800 to-gray-900 dark:from-gray-700 dark:to-gray-800",
    description:
      "We are a community of believers committed to following Christ's teachings and examples, and helping others become followers of Christ.",
  },
  {
    title: "Love",
    icon: Heart,
    color: "from-secondary to-teal-500",
    description:
      "We exude the love of God, and this flows through every aspect of our ministry, caring for people in our immediate and external communities.",
  },
  {
    title: "Dynamism",
    icon: Zap,
    color: "from-highlight to-lime-400",
    description:
      "We are youthful at heart and are flexible enough to identify with the times to draw young people to Christ.",
  },
  {
    title: "Authenticity",
    icon: Shield,
    color: "from-primary to-accent",
    description:
      "We are true in our faith, resolute in our beliefs and absolutely Bible based in all that we do.",
  },
];

const pillars = [
  {
    title: "Our Belief",
    icon: Heart,
    color: "from-highlight to-lime-400",
    description:
      "We believe that everyone is loved and accepted by God without exception.",
  },
  {
    title: "Our Purpose",
    icon: Target,
    color: "from-primary to-accent",
    description:
      "To disciple young people to become like Christ so that they can influence culture.",
  },
  {
    title: "Our Vision",
    icon: Eye,
    color: "from-secondary to-teal-500",
    description:
      "To become a global movement of young individuals inspiring people to follow Christ for authentic fellowship with God and others.",
  },
];

const About = () => {
  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden pt-20">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-primary/20 blur-[120px]"
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute -bottom-40 -left-40 w-[400px] h-[400px] rounded-full bg-highlight/15 blur-[120px]"
            animate={{
              scale: [1.2, 1, 1.2],
              opacity: [0.4, 0.2, 0.4],
            }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute top-1/2 right-1/3 w-[300px] h-[300px] rounded-full bg-secondary/15 blur-[100px]"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.2, 0.4, 0.2],
            }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            className="text-center max-w-5xl mx-auto"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            <motion.span
              className="inline-block px-5 py-2.5 rounded-full glass-card text-highlight text-sm font-semibold mb-8 border border-highlight/30"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: "spring" }}
            >
              <Sparkles className="inline-block h-4 w-4 mr-2" />
              About The Discovery
            </motion.span>

            <motion.h1
              className="text-5xl sm:text-6xl md:text-7xl font-display font-bold mb-8 tracking-tight leading-[1.1]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              An Authentic{" "}
              <span className="text-primary">Church Community</span>
            </motion.h1>

            <motion.p
              className="text-xl md:text-2xl text-muted-foreground max-w-4xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              We provide an authentic church community that helps young people
              achieve{" "}
              <span className="text-accent font-semibold">spiritual growth</span>{" "}
              and{" "}
              <span className="text-highlight font-semibold">
                supernatural experiences
              </span>
              .
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Belief, Purpose, Vision Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 discovery-pattern opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-display font-bold">
              What Drives <span className="text-accent">Us</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {pillars.map((pillar, index) => (
              <motion.div
                key={pillar.title}
                className="glass-card-strong rounded-3xl p-8 text-center group hover-glow"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15, type: "spring" }}
                whileHover={{ y: -10, scale: 1.02 }}
              >
                <motion.div
                  className={`w-24 h-24 mx-auto mb-8 rounded-full bg-gradient-to-br ${pillar.color} flex items-center justify-center shadow-xl`}
                  whileHover={{ rotate: 10, scale: 1.1 }}
                  animate={{
                    boxShadow: [
                      "0 0 30px rgba(154, 234, 0, 0.2)",
                      "0 0 60px rgba(154, 234, 0, 0.4)",
                      "0 0 30px rgba(154, 234, 0, 0.2)",
                    ],
                  }}
                  transition={{ boxShadow: { duration: 3, repeat: Infinity } }}
                >
                  <pillar.icon className="h-12 w-12 text-white" />
                </motion.div>
                <h3 className="text-2xl font-display font-bold mb-4 group-hover:text-highlight transition-colors">
                  {pillar.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed text-lg">
                  {pillar.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Values Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-secondary/5" />
        <motion.div
          className="absolute -top-20 -left-20 w-96 h-96 rounded-full bg-primary/10 blur-[100px]"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full bg-highlight/10 blur-[80px]"
          animate={{ scale: [1.2, 1, 1.2] }}
          transition={{ duration: 10, repeat: Infinity }}
        />

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <motion.span
              className="inline-block px-4 py-2 rounded-full glass-card text-primary font-semibold text-sm uppercase tracking-wider mb-4 border border-primary/30"
              whileHover={{ scale: 1.05 }}
            >
              Our Foundation
            </motion.span>
            <h2 className="text-4xl md:text-5xl font-display font-bold">
              Core <span className="text-secondary">Values</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {coreValues.map((value, index) => (
              <motion.div
                key={value.title}
                className="glass-card-strong rounded-2xl p-8 group hover-glow flex gap-6"
                initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, type: "spring" }}
                whileHover={{ scale: 1.02 }}
              >
                <motion.div
                  className={`w-16 h-16 flex-shrink-0 rounded-xl bg-gradient-to-br ${value.color} flex items-center justify-center shadow-lg`}
                  whileHover={{ rotate: 10, scale: 1.1 }}
                >
                  <value.icon className="h-8 w-8 text-white" />
                </motion.div>
                <div>
                  <h3 className="text-xl font-display font-bold mb-3 group-hover:text-highlight transition-colors">
                    {value.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {value.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership Team */}
      <LeadershipTeam />

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-highlight/10" />
        <motion.div
          className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/20 rounded-full blur-[100px]"
          animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 6, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-highlight/20 rounded-full blur-[80px]"
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.4, 0.2, 0.4] }}
          transition={{ duration: 8, repeat: Infinity }}
        />

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            className="glass-card-strong rounded-[2rem] p-12 md:p-16 text-center max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <motion.div
              className="w-20 h-20 mx-auto mb-8 rounded-full bg-gradient-to-br from-highlight via-primary to-secondary flex items-center justify-center shadow-lg"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <Users className="h-10 w-10 text-white" />
            </motion.div>

            <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">
              Ready to be part of the{" "}
              <span className="text-highlight">movement?</span>
            </h2>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Join a community of young believers who are discovering authentic
              faith together.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                asChild
                size="lg"
                className="group text-lg px-8 py-6 rounded-full bg-highlight text-highlight-foreground hover:bg-highlight/90 glow-lime"
              >
                <Link to="/communities">
                  Find Your Community
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="text-lg px-8 py-6 rounded-full border-highlight/40 hover:border-highlight hover:bg-highlight/10"
              >
                <Link to="/events">View Upcoming Events</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </MainLayout>
  );
};

export default About;

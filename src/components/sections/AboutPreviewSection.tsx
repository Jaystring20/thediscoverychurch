import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Target, Eye, Heart, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const pillars = [
  {
    icon: Heart,
    label: "Belief",
    color: "from-highlight to-lime-400",
    description: "Everyone is loved and accepted by God",
  },
  {
    icon: Target,
    label: "Purpose",
    color: "from-primary to-accent",
    description: "Discipling young people to influence culture",
  },
  {
    icon: Eye,
    label: "Vision",
    color: "from-secondary to-teal-400",
    description: "A global movement of authentic fellowship",
  },
];

export const AboutPreviewSection = () => {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-highlight/5" />
        <motion.div
          className="absolute top-20 right-20 w-80 h-80 rounded-full bg-highlight/10 blur-[100px]"
          animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-20 left-20 w-64 h-64 rounded-full bg-primary/10 blur-[80px]"
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.4, 0.2, 0.4] }}
          transition={{ duration: 10, repeat: Infinity }}
        />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <motion.span
              className="inline-block px-4 py-2 rounded-full glass-card text-highlight font-semibold text-sm uppercase tracking-wider mb-4 border border-highlight/30"
              whileHover={{ scale: 1.05 }}
            >
              <Sparkles className="inline-block h-4 w-4 mr-2" />
              Who We Are
            </motion.span>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-6">
              An Authentic <span className="text-primary">Church Community</span>
            </h2>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-4xl mx-auto leading-relaxed">
              We provide an authentic church community that helps young people achieve{" "}
              <span className="text-accent font-semibold">spiritual growth</span> and{" "}
              <span className="text-highlight font-semibold">supernatural experiences</span>.
            </p>
          </motion.div>

          {/* Three Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {pillars.map((pillar, index) => (
              <motion.div
                key={pillar.label}
                className="glass-card-strong rounded-2xl p-8 text-center group hover-glow"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15, type: "spring" }}
                whileHover={{ y: -8, scale: 1.02 }}
              >
                <motion.div
                  className={`w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br ${pillar.color} flex items-center justify-center shadow-lg`}
                  whileHover={{ rotate: 10, scale: 1.1 }}
                  animate={{
                    boxShadow: [
                      "0 0 20px rgba(154, 234, 0, 0.2)",
                      "0 0 40px rgba(154, 234, 0, 0.4)",
                      "0 0 20px rgba(154, 234, 0, 0.2)",
                    ],
                  }}
                  transition={{ boxShadow: { duration: 2, repeat: Infinity } }}
                >
                  <pillar.icon className="h-10 w-10 text-white" />
                </motion.div>
                <h3 className="text-2xl font-display font-bold mb-3 group-hover:text-highlight transition-colors">
                  Our {pillar.label}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {pillar.description}
                </p>
              </motion.div>
            ))}
          </div>

          {/* CTA */}
          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
          >
            <Button
              asChild
              size="lg"
              className="rounded-full group bg-highlight text-highlight-foreground hover:bg-highlight/90 glow-lime text-lg px-8 py-6"
            >
              <Link to="/about">
                Discover Our Story
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

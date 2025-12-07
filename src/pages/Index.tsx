import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { 
  MapPin, 
  Users, 
  Calendar, 
  Play, 
  MessageSquare, 
  ArrowRight, 
  ChevronDown,
  Sparkles,
  Heart,
  Trophy,
  HandHeart,
  Flame
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { MainLayout } from "@/components/layout/MainLayout";

const features = [
  {
    icon: Users,
    title: "Your Tribe Awaits",
    subtitle: "Missional Communities",
    description: "Life's too short to do faith alone. Our Missional Communities are your crew — small groups that live out faith together by praying, playing, eating, growing, and going.",
    link: "/communities",
    cta: "Find Your Community",
  },
  {
    icon: MapPin,
    title: "Your Home, Everywhere",
    subtitle: "The Discovery Across Nigeria",
    description: "From Lagos to UI, Bodija to Ekiti, The Discovery is a growing network of young believers united by faith and purpose.",
    link: "/branches",
    cta: "Explore All Branches",
  },
  {
    icon: Calendar,
    title: "Events That Ignite",
    subtitle: "What's Next",
    description: "Worship that moves you, workshops that equip you, and events that connect you with people who inspire. There's always something happening.",
    link: "/events",
    cta: "View Events",
  },
  {
    icon: Trophy,
    title: "Track Your Journey",
    subtitle: "Grow, Celebrate, Repeat",
    description: "Your faith journey is unique. Track your growth, unlock badges, and celebrate every step as you become the person God created you to be.",
    link: "/auth",
    cta: "Start Your Journey",
  },
  {
    icon: MessageSquare,
    title: "Share Your Voice",
    subtitle: "Inspire the Movement",
    description: "This isn't just our story — it's yours. Share your testimony, art, music, and thoughts. Connect, celebrate, and inspire others.",
    link: "/feed",
    cta: "Join the Conversation",
  },
  {
    icon: HandHeart,
    title: "Serve & Impact",
    subtitle: "Be the Change",
    description: "Faith without action is incomplete. Join outreach programs, volunteer, and track your impact as we work together to change communities.",
    link: "/communities",
    cta: "Get Involved",
  },
];

const Index = () => {
  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="relative min-h-[100vh] flex items-center justify-center overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 discovery-pattern" />
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-primary/20 blur-[100px]"
            animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 10, repeat: Infinity }}
          />
          <motion.div
            className="absolute -bottom-60 -left-40 w-[600px] h-[600px] rounded-full bg-secondary/15 blur-[120px]"
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.4, 0.2, 0.4] }}
            transition={{ duration: 12, repeat: Infinity }}
          />
          <motion.div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-accent/10 blur-[80px]"
            animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
            transition={{ duration: 20, repeat: Infinity }}
          />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            className="text-center max-w-5xl mx-auto"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            <motion.div
              className="inline-flex items-center gap-2 mb-8"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: "spring" }}
            >
              <span className="px-5 py-2.5 rounded-full bg-primary/10 text-primary text-sm font-semibold border border-primary/20 backdrop-blur-sm flex items-center gap-2">
                <Flame className="h-4 w-4" />
                Welcome to The Discovery
              </span>
            </motion.div>

            <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-display font-bold mb-8 tracking-tight leading-[1.1]">
              <motion.span
                className="gradient-text block"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                Break Free.
              </motion.span>
              <motion.span
                className="block"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                Find Your Purpose.
              </motion.span>
              <motion.span
                className="gradient-text block"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                Join The Movement.
              </motion.span>
            </h1>

            <motion.p
              className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-3xl mx-auto leading-relaxed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
            >
              Tired of surface-level faith? So are we. The Discovery is where real encounters 
              with God happen, where your questions are welcomed, and where you belong to a 
              community that's changing culture.
            </motion.p>

            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
            >
              <Button asChild size="lg" className="group text-lg px-8 py-6 rounded-full">
                <Link to="/branches">
                  Join a Branch Near You
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="text-lg px-8 py-6 rounded-full">
                <Link to="/communities">
                  Find Your Community
                </Link>
              </Button>
            </motion.div>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div
            className="absolute bottom-12 left-1/2 -translate-x-1/2"
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <ChevronDown className="h-10 w-10 text-primary/50" />
          </motion.div>
        </div>
      </section>

      {/* Movement Section */}
      <section className="py-24 bg-muted/30 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            className="max-w-4xl mx-auto text-center"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-primary font-semibold text-sm uppercase tracking-wider mb-4 block">
              More Than Church
            </span>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-8">
              A Movement for <span className="gradient-text">Real</span>
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto">
              Performative religion? Not here. The Discovery is a movement for young people who 
              want more than just Sunday service. We're about authentic faith, supernatural 
              experiences, and living boldly for Christ. If you're ready to explore your faith 
              without limits, ask the hard questions, and be part of a community that truly 
              gets you — <span className="text-foreground font-semibold">welcome home.</span>
            </p>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={feature.link}
                  className="group block h-full"
                >
                  <div className="glass-card h-full p-8 rounded-3xl hover:shadow-xl transition-all duration-500 hover:-translate-y-2 border border-border/50 relative overflow-hidden">
                    {/* Hover gradient */}
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    
                    <div className="relative z-10">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                        <feature.icon className="h-8 w-8 text-primary-foreground" />
                      </div>
                      
                      <span className="text-sm text-primary font-medium uppercase tracking-wider">
                        {feature.subtitle}
                      </span>
                      
                      <h3 className="text-2xl font-display font-bold mt-2 mb-4 group-hover:text-primary transition-colors">
                        {feature.title}
                      </h3>
                      
                      <p className="text-muted-foreground leading-relaxed mb-6">
                        {feature.description}
                      </p>
                      
                      <span className="inline-flex items-center text-primary font-semibold group-hover:gap-3 gap-2 transition-all">
                        {feature.cta}
                        <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Discipleship Section */}
      <section className="py-24 bg-gradient-to-br from-primary/5 via-background to-secondary/5 relative overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-primary font-semibold text-sm uppercase tracking-wider mb-4 block">
                Discipleship That Transforms
              </span>
              <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">
                Connect, Grow, <span className="gradient-text">Lead</span>
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed mb-8">
                Discipleship is at our core. Connect with leaders and peers for one-on-one 
                and group discipleship that challenges, encourages, and equips you to live 
                out your faith boldly.
              </p>
              <Button asChild size="lg" className="rounded-full group">
                <Link to="/communities">
                  Connect with a Discipler
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </motion.div>
            
            <motion.div
              className="relative"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: Heart, label: "Prayer", color: "from-red-500 to-pink-500" },
                  { icon: Sparkles, label: "Praise", color: "from-yellow-500 to-orange-500" },
                  { icon: Users, label: "Evangelism", color: "from-green-500 to-emerald-500" },
                  { icon: HandHeart, label: "Giving & Going", color: "from-blue-500 to-indigo-500" },
                ].map((item, index) => (
                  <motion.div
                    key={item.label}
                    className="glass-card p-6 rounded-2xl text-center"
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center mx-auto mb-3`}>
                      <item.icon className="h-7 w-7 text-white" />
                    </div>
                    <span className="font-semibold">{item.label}</span>
                  </motion.div>
                ))}
              </div>
              <div className="absolute -top-4 -right-4 w-32 h-32 bg-primary/20 rounded-full blur-3xl" />
              <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-secondary/20 rounded-full blur-2xl" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-secondary/10" />
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/20 rounded-full blur-[100px] animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-secondary/20 rounded-full blur-[80px] animate-pulse" />
        </motion.div>
        
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            className="text-center max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-6">
              Ready to live a faith that <span className="gradient-text">matters?</span>
            </h2>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Join The Discovery Movement Today
            </p>
            <Button asChild size="lg" className="group text-lg px-10 py-7 rounded-full shadow-lg shadow-primary/25">
              <Link to="/auth">
                <Sparkles className="mr-2 h-5 w-5" />
                Get Started Now
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>
    </MainLayout>
  );
};

export default Index;

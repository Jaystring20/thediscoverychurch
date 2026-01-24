import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { 
  Calendar, Clock, MapPin, Users, Mic2, Briefcase, Linkedin, 
  BookOpen, Handshake, Sparkles, Target, Brain, Lightbulb,
  CheckCircle2, ArrowRight, ChevronRight, Rocket, Flame, ChevronDown, ClipboardCheck,
  ExternalLink, X, Crown, FileText
} from "lucide-react";
import { trackViewContent } from "@/hooks/useMetaPixel";
import { MainLayout } from "@/components/layout/MainLayout";
import { CountdownTimer } from "@/components/CountdownTimer";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EventRegistrationForm } from "@/components/forms/EventRegistrationForm";
import HoverVideo from "@/components/ui/HoverVideo";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
 import { MarketplaceManualCarousel } from "@/components/sections/MarketplaceManualCarousel";
import speakerElijah from "@/assets/speaker-elijah-samuel.jpg";
import speakerJoshua from "@/assets/speaker-joshua-akinbanjo.jpg";
import speakerUwa from "@/assets/speaker-uwa-michael-okafor.jpg";
import speakerDotun from "@/assets/speaker-dotun-oyawoye.jpg";
import speakerJames from "@/assets/speaker-james-awojobi.jpg";
import anniversaryPromo from "@/assets/anniversary-promo.mp4";
import conferenceHighlight from "@/assets/conference-highlight.mp4";

// Career Conference: January 24, 2026, 9:00 AM WAT
const CAREER_CONFERENCE_DATE = new Date("2026-01-24T09:00:00+01:00");

// Manifesto data moved to ManifestoCarousel component

const manifestoHighlights = [
  {
    icon: Target,
    title: "Your Assignment, Not Just Your Job",
    description: "You're not just building careers; you're carrying divine assignments into secular spaces.",
  },
  {
    icon: Mic2,
    title: "Your Pulpit is Your Position",
    description: "The marketplace isn't separate from your calling—it IS your pulpit.",
  },
  {
    icon: Brain,
    title: "AI Meets Almighty Intelligence",
    description: "AI is a tool; Almighty Intelligence (God's wisdom) is your edge.",
  },
  {
    icon: Rocket,
    title: "Occupy, Don't Just Occupy Space",
    description: "The Joshua Generation doesn't just work jobs; they occupy territories for Kingdom impact.",
  },
];

const speakers = [
  {
    name: "Elijah Samuel",
    role: "Lead Pastor",
    organization: "The Discovery Lagos",
    image: speakerElijah,
    isHost: true,
    bio: "",
    linkedIn: ""
  },
  {
    name: "Joshua Akinbanjo",
    role: "Keynote Speaker",
    organization: "Chief Executive - Global Brand Marketing",
    image: speakerJoshua,
    isHost: false,
    bio: "Joshua Akinbanjo is a visionary C-suite executive and transformational leader with over 25 years of business management and strategic marketing experience, portfolio innovation, scaling brands and shaping iconic consumer identities across Africa's most competitive markets — including FMCG, Telecoms, Technology, eCommerce and Fintech, among others.\n\nHe specializes in growth strategy, product innovation, P&L optimization, brand equity development, and digital transformation.\n\nHis work and leadership have helped category leaders like Visa, Nigerian Breweries, Coca-Cola, Globacom, Transsion (Tecno), Pepsi and ALAT by Wema to achieve record-breaking brand engagement, product adoption, and revenue acceleration through data-driven, emotionally resonant campaigns.\n\nFrom building multi-market go-to-market strategies to delivering 360° integrated marketing across digital, retail, experiential, and media, Joshua connects brands with people in ways that drive lasting impact. He has successfully led P&L functions, managed global agency partnerships, and launched award-winning platforms including Gov. Akinwunmi Ambode Lagos State gubernatorial success, Coke Side of Life, Tecno's Own the Stage, Visa's Where You Shop Matters, Glo Unlimited, and Jumia across Nigeria, Sub-Saharan and Francophone Africa.\n\nAt the core, Joshua is passionate about brand storytelling, consumer behavior, and innovation — making him an ideal voice for professionals seeking to lead with purpose in the marketplace.",
    linkedIn: "https://www.linkedin.com/in/joshua-akinbanjo"
  },
  {
    name: "Uwa Michael-Okafor",
    role: "Keynote Speaker",
    organization: "Group Chief Human Resource Officer, Capital Sage Group",
    image: speakerUwa,
    isHost: false,
    bio: "Uwa Michael-Okafor is a seasoned executive leader with over 17 years of experience transforming organizations through strategic people leadership, legal insight, and regulatory excellence across the Consumer Packaged Goods (CPG), Energy, and Advisory sectors.\n\nAs Group Chief Human Resource Officer at Capital Sage Group, she drives enterprise-wide talent strategy, organizational development, and culture transformation for one of Africa's dynamic business conglomerates. Her career spans leadership roles where she has partnered with global executive teams as a trusted advisor, shaping policies and strategies that deliver sustainable growth—even in the most volatile, uncertain, complex, and ambiguous (VUCA) markets.\n\nRecognized as an HR architect, Uwa has built a reputation for accomplishing value-add strategic outcomes that align people initiatives with board-level business objectives. She is known for her ability to lead culture change, drive business transformation, and build high-performing teams that deliver measurable results.\n\nUwa holds dual professional credentials as a Chartered Accountant (ACA) and a certified Global Professional in Human Resources (GPHR), bringing a rare combination of financial acumen and people expertise to every challenge. She is an exceptional communicator, a persuasive leader, and a passionate advocate for developing talent that can thrive in the future of work.\n\nHer insights on navigating career growth, building resilience in the marketplace, and leading with purpose make her an invaluable voice for the Joshua Generation.",
    linkedIn: "https://www.linkedin.com/in/uwa-michael-okafor-aca-gphr"
  },
  {
    name: "Dotun Oyawoye",
    role: "Speaker",
    organization: "MD/CEO, UltraShift Consulting",
    image: speakerDotun,
    isHost: false,
    bio: "",
    linkedIn: ""
  },
  {
    name: "James Awojobi",
    role: "Speaker",
    organization: "COO, Geodetic Informatic Systems Limited",
    image: speakerJames,
    isHost: false,
    bio: "James is a results-oriented, seasoned business leader passionate about driving data-driven growth and empowering individuals and organizations to achieve their full potential. He possesses a unique blend of business acumen, data science expertise, and strong leadership skills.\n\nAs a former Regional Head at AXA Mansard and Managing Director of DataGuard, James has extensive experience in leading high-performing teams, developing and executing successful business strategies, and navigating complex business challenges. He has a deep understanding of various industries, including insurance, telecom, energy, and construction.\n\nA lifelong learner, James is a certified Scrum Master and holds a postgraduate diploma in Data Science and Business Analytics. He is currently pursuing a Master's in Data Science with a focus on machine learning and AI. As the founder of Out & Out Limited, James leverages his expertise to help businesses and individuals unlock their full potential through data-driven insights and innovative solutions. He is a sought-after facilitator and consultant, specializing in areas such as Sales and business development strategy, digital transformation, business analytics, and leadership development.",
    linkedIn: "https://www.linkedin.com/in/james-awojobi"
  }
];

const activationStations = [
  {
    icon: Mic2,
    title: "Business Pitch Competition",
    description: "Pitch your idea to real mentors and investors. Win exclusive mentorship slots, consultations, and resources."
  },
  {
    icon: Briefcase,
    title: "CAC Registration Support",
    description: "Get on-site guidance from CAC representatives to launch your venture legally and properly."
  },
  {
    icon: Linkedin,
    title: "LinkedIn Optimization Lab",
    description: "Transform your LinkedIn profile from bland to compelling—complete with identity-first positioning."
  },
  {
    icon: BookOpen,
    title: "Resources & Mentorship Sign-Up",
    description: "Walk away with frameworks, templates, and books. Secure your spot in our Career Mentorship Program."
  },
  {
    icon: Handshake,
    title: "Speed Networking",
    description: "Structured sessions with professionals across tech, creative economy, finance, and more."
  }
];

const clarity = [
  {
    icon: Target,
    title: "Your Marketplace Territory",
    description: "The specific industry, role, or space where you're positioned to create impact—not just earn income."
  },
  {
    icon: Lightbulb,
    title: "Your Divine Burden",
    description: "What breaks your heart in your field? What are you uniquely called to fix, build, or transform?"
  },
  {
    icon: Brain,
    title: "How AI Amplifies You",
    description: "Practical tools and strategies to leverage AI as a multiplier of your God-given strengths."
  }
];

const attendeeCriteria = [
  "You're 18-30 and navigating early to mid-career",
  "You're tired of separating your faith from your work",
  "You're intimidated by AI but know you need to understand it",
  "You're building something (or want to start)",
  "You want mentorship from people who've actually done it",
  "You're ready to stop consuming and start creating",
  "You believe your work matters to God"
];

type Speaker = typeof speakers[number];

const Anniversary = () => {
  const [activeDay, setActiveDay] = useState("day1");
  const [selectedSpeaker, setSelectedSpeaker] = useState<Speaker | null>(null);
  const [isBioDialogOpen, setIsBioDialogOpen] = useState(false);

  // Track page view for Meta Pixel
  useEffect(() => {
    trackViewContent("Future Force: Marketplace Impact 2026", "Conference", "anniversary-2026");
  }, []);

  const handleRegister = () => {
    document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' });
  };

  const openSpeakerBio = (speaker: Speaker) => {
    setSelectedSpeaker(speaker);
    setIsBioDialogOpen(true);
  };

  return (
    <MainLayout>
      {/* Hero Section - Matching Homepage Vibe */}
      <section className="relative min-h-[100vh] flex items-center justify-center overflow-hidden bg-background">
        {/* Animated Orbs - Purple/Pink/Blue (Same as Homepage) */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div 
            className="absolute -top-40 -right-40 w-[400px] h-[400px] rounded-full bg-primary/20 blur-[120px]"
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.3, 0.5, 0.3],
              x: [0, 50, 0],
              y: [0, -30, 0]
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div 
            className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-accent/15 blur-[120px]"
            animate={{
              scale: [1.2, 1, 1.2],
              opacity: [0.4, 0.2, 0.4],
              x: [0, -40, 0],
              y: [0, 40, 0]
            }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div 
            className="absolute top-1/2 right-1/3 w-[300px] h-[300px] rounded-full bg-secondary/15 blur-[100px]"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.2, 0.4, 0.2],
              rotate: [0, 180, 360]
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear"
            }}
          />
          
          {/* Additional glow for event */}
          <motion.div 
            className="absolute top-1/4 left-1/4 w-[350px] h-[350px] rounded-full bg-highlight/10 blur-[100px]"
            animate={{
              scale: [1, 1.4, 1],
              opacity: [0.2, 0.4, 0.2],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          
          {/* Floating particles */}
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full bg-highlight/40"
              style={{
                left: `${10 + i * 12}%`,
                top: `${15 + (i % 4) * 20}%`
              }}
              animate={{
                y: [0, -30, 0],
                x: [0, i % 2 === 0 ? 15 : -15, 0],
                opacity: [0.4, 0.8, 0.4],
                scale: [1, 1.5, 1]
              }}
              transition={{
                duration: 3 + i * 0.5,
                repeat: Infinity,
                delay: i * 0.3,
                ease: "easeInOut"
              }}
            />
          ))}
        </div>

        <div className="container mx-auto px-4 relative z-10">
          {/* TOP SECTION - Centered Full Width (Badge + Main Headlines) */}
          <motion.div 
            className="text-center max-w-4xl mx-auto mb-8 relative"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            {/* Decorative Elements - Floating Icons */}
            <motion.div
              className="absolute -left-8 md:-left-16 top-1/4 text-primary/30"
              animate={{ y: [0, -15, 0], rotate: [0, 10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <Rocket className="w-8 h-8 md:w-12 md:h-12" />
            </motion.div>
            <motion.div
              className="absolute -right-8 md:-right-16 top-1/3 text-accent/30"
              animate={{ y: [0, 15, 0], rotate: [0, -15, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            >
              <Target className="w-8 h-8 md:w-12 md:h-12" />
            </motion.div>
            <motion.div
              className="absolute -left-4 md:-left-12 bottom-0 text-highlight/25"
              animate={{ y: [0, 10, 0], scale: [1, 1.1, 1] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            >
              <Lightbulb className="w-6 h-6 md:w-10 md:h-10" />
            </motion.div>
            <motion.div
              className="absolute -right-4 md:-right-12 top-0 text-primary/20"
              animate={{ y: [0, -10, 0], rotate: [0, 20, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
            >
              <Brain className="w-6 h-6 md:w-10 md:h-10" />
            </motion.div>

            {/* Decorative Lines */}
            <motion.div 
              className="absolute left-1/2 -translate-x-1/2 -top-4 w-24 h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent rounded-full"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.2, duration: 0.8 }}
            />

            {/* Event Badge */}
            <motion.div 
              className="inline-flex items-center gap-2 mb-6"
              initial={{ scale: 0, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
            >
              <span className="px-5 py-2.5 rounded-full glass-card text-accent text-sm font-semibold flex items-center gap-2 animate-border-glow border border-accent/30">
                <Flame className="h-4 w-4 animate-pulse" />
                The Discovery 3rd Anniversary | Joshua Generation
              </span>
            </motion.div>

            {/* Main Headline - Future Force & Marketplace Impact */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-bold tracking-tight leading-[1.1] relative">
              {/* Glow effect behind text */}
              <div className="absolute inset-0 blur-3xl bg-gradient-to-r from-primary/20 via-accent/10 to-highlight/20 -z-10" />
              
              <motion.span 
                className="text-primary inline-flex items-center justify-center gap-2"
                initial={{ opacity: 0, x: -50, rotateX: -90 }}
                animate={{ opacity: 1, x: 0, rotateX: 0 }}
                transition={{ delay: 0.4, type: "spring", stiffness: 100 }}
                whileHover={{ scale: 1.02, textShadow: "0 0 40px hsl(var(--primary) / 0.5)" }}
              >
                Future Force!
                <motion.span 
                  className="inline-block"
                  animate={{ rotate: [0, 20, -20, 0], scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  ✨
                </motion.span>
              </motion.span>
              <motion.span 
                className="text-foreground block relative"
                initial={{ opacity: 0, scale: 0.5, filter: "blur(10px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                transition={{ delay: 0.5, type: "spring", stiffness: 100 }}
              >
                Marketplace Impact!
                {/* Underline decoration */}
                <motion.span 
                  className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-48 md:w-64 h-1 bg-gradient-to-r from-transparent via-accent to-transparent rounded-full"
                  initial={{ scaleX: 0, opacity: 0 }}
                  animate={{ scaleX: 1, opacity: 1 }}
                  transition={{ delay: 0.8, duration: 0.6 }}
                />
              </motion.span>
            </h1>

            {/* Decorative bottom line */}
            <motion.div 
              className="mt-6 flex items-center justify-center gap-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              <motion.span 
                className="w-12 h-0.5 bg-gradient-to-r from-transparent to-primary/50 rounded-full"
                animate={{ scaleX: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <Sparkles className="w-4 h-4 text-highlight animate-pulse" />
              <motion.span 
                className="w-12 h-0.5 bg-gradient-to-l from-transparent to-primary/50 rounded-full"
                animate={{ scaleX: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </motion.div>
          </motion.div>

          {/* MIDDLE SECTION - Two Column Grid (Quote + Description + Details | Video) */}
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center max-w-7xl mx-auto mb-10">
            {/* Left Column - Quote, Description, Event Details */}
            <motion.div 
              className="text-center lg:text-left"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
            >
              {/* Tagline */}
              <motion.p 
                className="text-accent text-2xl sm:text-3xl md:text-4xl font-display font-bold mb-6"
                initial={{ opacity: 0, x: 50, rotateX: 90 }}
                animate={{ opacity: 1, x: 0, rotateX: 0 }}
                transition={{ delay: 0.6, type: "spring", stiffness: 100 }}
              >
                "Empowered to Lead, Equipped to Succeed"
              </motion.p>

              {/* Hero Introduction */}
              <motion.p 
                className="text-lg md:text-xl text-muted-foreground mb-6 leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                What if your Monday morning wasn't just about clocking in, but about carrying divine assignments into the very places others call "secular"?
              </motion.p>

              {/* Event Details - Glass Cards */}
              <motion.div 
                className="flex flex-wrap justify-center lg:justify-start gap-3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >
                <div className="flex items-center gap-2 px-4 py-2 rounded-full glass-card text-foreground text-sm">
                  <Calendar className="w-4 h-4 text-primary" />
                  <span>24th - 25th Jan, 2026</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-full glass-card text-foreground text-sm">
                  <Clock className="w-4 h-4 text-primary" />
                  <span>9:00 AM</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-full glass-card text-foreground text-sm">
                  <MapPin className="w-4 h-4 text-primary" />
                  <span>Maryland, Lagos</span>
                </div>
              </motion.div>
            </motion.div>

            {/* Right Column - Video */}
            <motion.div
              className="relative"
              initial={{ opacity: 0, scale: 0.95, x: 30 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
            >
              <HoverVideo 
                src={anniversaryPromo} 
                className="w-full aspect-video"
              />
            </motion.div>
          </div>

          {/* BOTTOM SECTION - Centered Full Width (Countdown + CTA Buttons) */}
          <motion.div 
            className="text-center max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
          >
            {/* Countdown Timer */}
            <div className="mb-8">
              <p className="text-sm text-muted-foreground mb-3 uppercase tracking-wider font-medium">Conference Starts In</p>
              <div className="flex justify-center">
                <CountdownTimer targetDate={CAREER_CONFERENCE_DATE} />
              </div>
            </div>

            {/* CTA Buttons */}
            <motion.div 
              className="flex flex-col sm:flex-row gap-4 justify-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
            >
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
                <Button 
                  size="lg" 
                  onClick={handleRegister}
                  className="group text-lg px-8 py-6 rounded-full bg-highlight text-highlight-foreground hover:bg-highlight/90 hover:shadow-xl hover:shadow-highlight/30 transition-all duration-300"
                >
                  Secure Your Spot
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-2 transition-transform" />
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
                <Button 
                  variant="outline" 
                  size="lg" 
                  className="text-lg px-8 py-6 rounded-full border-highlight/40 text-foreground hover:border-highlight hover:bg-highlight/10 transition-all"
                  onClick={() => document.getElementById('speakers')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Meet The Speakers
                </Button>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div 
            className="flex justify-center mt-12"
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
          >
            <button 
              onClick={() => document.getElementById('schedule')?.scrollIntoView({ behavior: 'smooth' })}
              className="p-3 rounded-full border border-highlight/30 hover:border-highlight hover:bg-highlight/10 transition-all cursor-pointer"
            >
              <ChevronDown className="h-6 w-6 text-highlight" />
            </button>
          </motion.div>
        </div>
      </section>

      {/* Event Schedule */}
      <section id="schedule" className="py-24 relative overflow-hidden particles-container">
        <div className="absolute inset-0 discovery-pattern pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background pointer-events-none" />
        
        <div className="container px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto"
          >
            <div className="text-center mb-12">
              <motion.span 
                className="inline-block px-4 py-2 rounded-full glass-card text-accent font-semibold text-sm uppercase tracking-wider mb-6 border border-accent/20"
                whileHover={{ scale: 1.05 }}
              >
                Event Schedule
              </motion.span>
              <h2 className="text-4xl md:text-5xl font-display font-bold">
                Two Days of <span className="text-primary">Transformation!</span>
              </h2>
            </div>
            
            <Tabs value={activeDay} onValueChange={setActiveDay} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-8 p-1 bg-muted/50 rounded-xl">
                <TabsTrigger 
                  value="day1" 
                  className="text-sm md:text-base py-3 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all"
                >
                  Day 1: Career Conference
                </TabsTrigger>
                <TabsTrigger 
                  value="day2" 
                  className="text-sm md:text-base py-3 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all"
                >
                  Day 2: Anniversary
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="day1">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="glass-card-strong rounded-3xl p-6 md:p-8 hover-glow transition-all"
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                    <div>
                      <h3 className="text-2xl md:text-3xl font-display font-bold text-primary mb-2">FUTURE FORCE: MARKETPLACE IMPACT</h3>
                      <p className="text-muted-foreground">Career Conference</p>
                    </div>
                    <div className="mt-4 md:mt-0 flex flex-col items-start md:items-end gap-2">
                      <div className="flex items-center gap-2 text-foreground font-medium">
                        <Calendar className="w-4 h-4 text-accent" />
                        <span>Saturday, 24th January 2026</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground font-medium">
                        <Clock className="w-4 h-4 text-accent" />
                        <span>9:00 AM - 4:30 PM</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-muted-foreground leading-relaxed mb-6">
                    Join us for a transformative career conference featuring keynote sessions, panel discussions, 
                    business pitch competitions, LinkedIn optimization labs, and speed networking with industry leaders.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Link to="/program-agenda">
                      <Button variant="outline" className="rounded-full border-primary/30 hover:bg-primary/10">
                        <FileText className="w-4 h-4 mr-2" />
                        View Full Agenda
                      </Button>
                    </Link>
                    <Button 
                      variant="ghost" 
                      className="rounded-full text-accent hover:bg-accent/10"
                      onClick={handleRegister}
                    >
                      Register Now
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </motion.div>
              </TabsContent>
              
              <TabsContent value="day2">
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="glass-card-strong rounded-3xl p-6 md:p-8 hover-glow glow-border transition-all"
                >
                  <div className="flex flex-col items-center text-center mb-6">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-500/20 to-primary/20 flex items-center justify-center mb-4">
                      <Crown className="w-8 h-8 text-amber-400" />
                    </div>
                    <h3 className="text-2xl md:text-3xl font-display font-bold text-primary mb-2">Enthronement Sunday</h3>
                    <p className="text-amber-400 font-medium mb-2">"The Joshua Generation"</p>
                    <p className="text-muted-foreground">3rd Anniversary Celebration</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-4 mb-6">
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full glass-card text-foreground">
                      <Calendar className="w-4 h-4 text-amber-400" />
                      <span>Sunday, 25th January 2026</span>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full glass-card text-foreground">
                      <Clock className="w-4 h-4 text-amber-400" />
                      <span>2:00 PM</span>
                    </div>
                  </div>
                  <p className="text-muted-foreground leading-relaxed mb-6 text-center max-w-2xl mx-auto">
                    Celebrate our 3rd anniversary as we enthrone the Joshua Generation. 
                    A special service of worship, word, and celebration of what God has done, 
                    featuring guest ministers and powerful worship.
                  </p>
                  <div className="flex justify-center relative z-50">
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
                      <Button 
                        variant="outline" 
                        asChild
                        className="rounded-full border-amber-400/30 hover:bg-amber-400/10 text-amber-400 hover:text-amber-300 cursor-pointer"
                      >
                        <Link to="/enthronement-sunday">
                          View Enthronement Sunday Details
                          <ChevronRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </motion.div>
                  </div>
                </motion.div>
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </section>

      {/* Marketplace Manifesto - Interactive Carousel */}
      <section id="manifesto" className="py-24 relative overflow-hidden particles-container scroll-mt-24">
        <div className="absolute inset-0 discovery-pattern" />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
        
        {/* Animated background orbs */}
        <motion.div 
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl"
          animate={{ 
            x: [0, 50, 0], 
            y: [0, -30, 0],
            scale: [1, 1.2, 1]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent/10 rounded-full blur-3xl"
          animate={{ 
            x: [0, -40, 0], 
            y: [0, 40, 0],
            scale: [1.1, 1, 1.1]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        
        <div className="container px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <motion.span 
              className="inline-block px-4 py-2 rounded-full glass-card text-accent font-semibold text-sm uppercase tracking-wider mb-6 border border-accent/20"
              whileHover={{ scale: 1.05 }}
            >
              A New Paradigm
            </motion.span>
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
              The New Marketplace <span className="text-accent">Manifesto!</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Explore the four principles shaping the Joshua Generation in the marketplace
            </p>
          </motion.div>

          {/* Full manual (PDF) -> fullscreen animated slide carousel - BEFORE the principles */}
          <MarketplaceManualCarousel
            fileUrl="/downloads/marketplace-impact-manual.pdf"
            title="Marketplace Impact — Manifesto & Manual"
            subtitle="Autoplay • Keyboard navigation • Click any thumbnail to jump"
          />

          {/* Manifesto highlight cards (non-carousel) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
            {manifestoHighlights.map((item) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20%" }}
                transition={{ duration: 0.35 }}
                className="glass-card-strong rounded-2xl p-6 glow-border hover-scale"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center">
                    <item.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-xl mb-2">{item.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{item.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* The Problem / Truth Section */}
      <section className="py-24 relative">
        <div className="container px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-6">Here's What Most Young Professionals Are Facing...</h2>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                You graduated. Maybe you landed the job everyone said you should want. The pay is decent. 
                The title sounds impressive on LinkedIn. But somewhere between the morning commute and the 
                evening scroll, you started asking questions:
              </p>
              <ul className="space-y-3 text-muted-foreground">
                {[
                  "Is this it?",
                  "Am I building something that matters, or just checking boxes?",
                  "How do I stay relevant when AI is changing everything?",
                  "Where does my faith fit into all of this?"
                ].map((question, index) => (
                  <motion.li 
                    key={index}
                    className="flex items-start gap-3"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <ChevronRight className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                    <span>{question}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="glass-card-strong rounded-3xl p-8 glow-border hover-glow"
            >
              <h3 className="text-2xl font-display font-bold mb-4 text-primary">The Truth You Need to Hear</h3>
              <p className="text-lg text-foreground leading-relaxed">
                The marketplace isn't waiting for you to have it all figured out. It's waiting for you to 
                show up—with your gifts, your questions, your faith, and your willingness to build anyway.
              </p>
              <p className="text-muted-foreground mt-4 leading-relaxed">
                This conference isn't about giving you more information to consume. It's about equipping 
                you to become a builder—someone who creates value, influences culture, and carries kingdom 
                solutions into everyday work.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Experience Video Section */}
      <section className="py-24 relative overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div 
            className="absolute top-1/3 left-1/4 w-[500px] h-[500px] rounded-full bg-accent/10 blur-[150px]"
            animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div 
            className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-primary/10 blur-[120px]"
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>

        <div className="container px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <motion.span 
              className="inline-block px-4 py-2 rounded-full glass-card text-accent font-semibold text-sm uppercase tracking-wider mb-6 border border-accent/20"
              whileHover={{ scale: 1.05 }}
            >
              <Flame className="w-4 h-4 inline-block mr-2" />
              Experience the Energy
            </motion.span>
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
              This Is What You're <span className="text-primary">Walking Into</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Get a glimpse of the atmosphere, energy, and transformation that awaits you at the Joshua Generation Conference.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="max-w-4xl mx-auto"
          >
            <div className="relative">
              {/* Glow effect behind video */}
              <motion.div
                className="absolute -inset-2 rounded-3xl bg-gradient-to-r from-primary/40 via-accent/40 to-secondary/40 opacity-60 blur-xl"
                animate={{
                  backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                style={{ backgroundSize: "200% 200%" }}
              />
              
              <div className="relative rounded-2xl overflow-hidden border border-white/10">
                <HoverVideo 
                  src={conferenceHighlight} 
                  className="w-full aspect-video"
                />
              </div>
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="text-center text-muted-foreground mt-6 italic"
            >
              "Be part of something transformative — your marketplace breakthrough awaits."
            </motion.p>
          </motion.div>
        </div>
      </section>

      <section className="py-24 relative overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div 
            className="absolute top-1/4 -right-20 w-[400px] h-[400px] rounded-full bg-primary/15 blur-[120px]"
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div 
            className="absolute bottom-1/4 -left-20 w-[350px] h-[350px] rounded-full bg-accent/15 blur-[100px]"
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>

        <div className="container px-4 relative z-10">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="text-center mb-12"
            >
              <motion.span 
                className="inline-block px-4 py-2 rounded-full glass-card text-accent font-semibold text-sm uppercase tracking-wider mb-6 border border-accent/20"
                whileHover={{ scale: 1.05 }}
              >
                <ClipboardCheck className="w-4 h-4 inline-block mr-2" />
                Register Now
              </motion.span>
              <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
                Secure Your <span className="text-primary">Spot!</span>
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Join hundreds of young professionals ready to discover their marketplace calling. 
                Limited spots available — register now to be part of the Joshua Generation!
              </p>
            </motion.div>

            {/* Registration Form Card */}
            <motion.div
              id="register"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative scroll-mt-24"
            >
              {/* Glow effect */}
              <motion.div
                className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-primary/50 via-accent/50 to-secondary/50 opacity-50 blur-lg"
                animate={{
                  backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                }}
                transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                style={{ backgroundSize: "200% 200%" }}
              />
              
              <div className="relative glass-card-strong rounded-3xl p-6 md:p-10 border border-white/10">
                <EventRegistrationForm />
              </div>
            </motion.div>

            {/* Trust indicators */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="flex flex-wrap justify-center gap-6 mt-8"
            >
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                <span>Free Registration</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                <span>Limited Spots</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                <span>Confirmation via Email</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Speakers Section - Modern Grid Layout */}
      <section id="speakers" className="py-24 relative">
        <div className="absolute inset-0 discovery-pattern opacity-50" />
        <div className="container px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <motion.span 
              className="inline-block px-4 py-2 rounded-full glass-card text-accent font-semibold text-sm uppercase tracking-wider mb-4 border border-accent/20"
              whileHover={{ scale: 1.05, rotate: [-1, 1, -1, 0] }}
              transition={{ duration: 0.3 }}
            >
              Industry Leaders
            </motion.span>
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
              Meet Your <span className="text-primary">Speakers!</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Learn from leaders who've navigated the intersection of faith and work
            </p>
          </motion.div>

          {/* Host - Featured Large */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-md mx-auto mb-12"
          >
            <div 
              onClick={() => openSpeakerBio(speakers[0])}
              className="glass-card-strong rounded-3xl p-6 text-center hover-lift glow-border cursor-pointer group"
            >
              <div className="relative mb-6 mx-auto w-40 h-40 md:w-48 md:h-48">
                <motion.div 
                  className="absolute inset-0 rounded-full bg-gradient-to-br from-primary via-accent to-secondary opacity-60 blur-xl"
                  animate={{ scale: [1, 1.1, 1], opacity: [0.4, 0.7, 0.4] }}
                  transition={{ duration: 3, repeat: Infinity }}
                />
                <img
                  src={speakers[0].image}
                  alt={speakers[0].name}
                  className="relative w-full h-full object-cover object-top rounded-full border-4 border-primary/30 shadow-2xl group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-gradient-to-r from-primary to-accent text-primary-foreground text-sm font-semibold rounded-full shadow-lg">
                  Host
                </span>
              </div>
              <h3 className="text-2xl font-display font-bold mb-1 group-hover:text-accent transition-colors">{speakers[0].name}</h3>
              <p className="text-accent font-medium mb-1">{speakers[0].role}</p>
              <p className="text-sm text-muted-foreground mb-3">{speakers[0].organization}</p>
              <span className="inline-flex items-center gap-1 text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                <span>View Bio</span>
                <ChevronRight className="w-3 h-3" />
              </span>
            </div>
          </motion.div>

          {/* Other Speakers - Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {speakers.slice(1).map((speaker, index) => (
              <motion.div
                key={speaker.name}
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, type: "spring", stiffness: 100 }}
                whileHover={{ y: -8 }}
                className="group"
              >
                <div 
                  onClick={() => openSpeakerBio(speaker)}
                  className="glass-card-strong rounded-3xl p-5 text-center h-full hover-glow glow-border transition-all duration-500 cursor-pointer"
                >
                  <div className="relative mb-4 mx-auto w-28 h-28 md:w-32 md:h-32">
                    <motion.div 
                      className="absolute inset-0 rounded-full bg-gradient-to-br from-primary to-accent opacity-0 group-hover:opacity-50 transition-opacity blur-xl"
                    />
                    <img
                      src={speaker.image}
                      alt={speaker.name}
                      className="relative w-full h-full object-cover object-top rounded-full border-3 border-background shadow-lg group-hover:scale-105 transition-transform duration-300"
                    />
                    {speaker.role === "Keynote Speaker" && (
                      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-accent text-accent-foreground text-xs font-medium rounded-full">
                        Keynote
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-lg group-hover:text-accent transition-colors">{speaker.name}</h3>
                  <p className="text-sm text-primary font-medium">{speaker.role}</p>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{speaker.organization}</p>
                  <span className="inline-flex items-center gap-1 text-xs text-primary mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span>View Bio</span>
                    <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Activation Stations */}
      <section className="py-24 relative overflow-hidden particles-container">
        <div className="absolute inset-0 discovery-pattern" />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
        
        <div className="container px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <motion.span 
              className="inline-block px-4 py-2 rounded-full glass-card text-accent font-semibold text-sm uppercase tracking-wider mb-6 border border-accent/20"
              whileHover={{ scale: 1.05 }}
            >
              Career Accelerators
            </motion.span>
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
              Why You Can't Afford to <span className="text-primary">Miss This!</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              More than content—these are career accelerators
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {activationStations.map((station, index) => (
              <motion.div
                key={station.title}
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, type: "spring", stiffness: 100 }}
                whileHover={{ y: -8 }}
                className="group"
              >
                <div className="glass-card-strong h-full rounded-3xl p-6 hover-glow glow-border transition-all duration-500">
                  <motion.div 
                    className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"
                    whileHover={{ rotate: 5 }}
                  >
                    <station.icon className="w-7 h-7 text-primary" />
                  </motion.div>
                  <h3 className="text-lg font-display font-bold mb-2 group-hover:text-accent transition-colors">{station.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{station.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* What You'll Leave With */}
      <section className="py-24 relative">
        <div className="container px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
              You'll Leave With <span className="text-accent">Clarity!</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {clarity.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="text-center group"
              >
                <motion.div 
                  className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform"
                  whileHover={{ rotate: 10 }}
                >
                  <item.icon className="w-10 h-10 text-primary" />
                </motion.div>
                <h3 className="text-xl font-display font-bold mb-3 group-hover:text-accent transition-colors">{item.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* The Charge */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-accent/5 to-secondary/10" />
        <div className="absolute inset-0 discovery-pattern opacity-30" />
        
        <div className="container px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto text-center"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-6">
              The Charge to This <span className="text-primary">Generation!</span>
            </h2>
            <blockquote className="text-xl md:text-2xl text-muted-foreground italic leading-relaxed">
              "You are Future Force not because of your age, but because you carry solutions to problems 
              that haven't fully manifested yet. The marketplace is waiting for the Joshua Generation to 
              show up—not as employees, but as nation-builders."
            </blockquote>
          </motion.div>
        </div>
      </section>

      {/* Who Should Attend */}
      <section className="py-24 relative">
        <div className="container px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto"
          >
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
                Who Should <span className="text-accent">Attend?</span>
              </h2>
              <p className="text-muted-foreground text-lg">This conference is for you if:</p>
            </div>

            <div className="space-y-4">
              {attendeeCriteria.map((criteria, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="group"
                >
                  <div className="flex items-start gap-4 p-4 rounded-2xl glass-card hover-glow glow-border transition-all">
                    <CheckCircle2 className="w-6 h-6 text-primary shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                    <span className="text-foreground group-hover:text-accent transition-colors">{criteria}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Registration CTA */}
      <section className="py-24 relative overflow-hidden particles-container">
        <div className="absolute inset-0 discovery-pattern" />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
        
        <div className="container px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto text-center"
          >
            <motion.div 
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass-card text-accent font-semibold mb-6 border border-accent/30 animate-border-glow"
              whileHover={{ scale: 1.05 }}
            >
              <Users className="w-4 h-4" />
              <span>Limited Seats Available</span>
            </motion.div>

            <h2 className="text-4xl md:text-6xl font-display font-bold mb-4">
              Secure Your <span className="text-primary">Spot!</span>
            </h2>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Register now to join the Joshua Generation in the marketplace.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 mb-10">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full glass-card text-foreground">
                <Calendar className="w-4 h-4 text-primary" />
                <span>24th - 25th January, 2026</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full glass-card text-foreground">
                <MapPin className="w-4 h-4 text-primary" />
                <span>378 Ikorodu Road, Maryland, Lagos</span>
              </div>
            </div>

            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
              <Button 
                size="lg" 
                onClick={handleRegister}
                className="group text-lg px-10 py-7 rounded-full bg-highlight text-highlight-foreground hover:bg-highlight/90 hover:shadow-xl hover:shadow-highlight/30 transition-all duration-300"
              >
                Register Now
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-2 transition-transform" />
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Speaker Bio Dialog */}
      <Dialog open={isBioDialogOpen} onOpenChange={setIsBioDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-background/95 backdrop-blur-xl border border-white/10">
          {selectedSpeaker && (
            <>
              <DialogHeader className="text-center pb-4">
                <div className="relative mx-auto w-32 h-32 md:w-40 md:h-40 mb-4">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary via-accent to-secondary opacity-50 blur-xl" />
                  <img
                    src={selectedSpeaker.image}
                    alt={selectedSpeaker.name}
                    className="relative w-full h-full object-cover object-top rounded-full border-4 border-primary/30 shadow-2xl"
                  />
                  {selectedSpeaker.isHost && (
                    <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 bg-gradient-to-r from-primary to-accent text-primary-foreground text-xs font-semibold rounded-full">
                      Host
                    </span>
                  )}
                </div>
                <DialogTitle className="text-2xl md:text-3xl font-display font-bold">
                  {selectedSpeaker.name}
                </DialogTitle>
                <p className="text-accent font-semibold">{selectedSpeaker.role}</p>
                <p className="text-sm text-muted-foreground">{selectedSpeaker.organization}</p>
              </DialogHeader>

              <div className="space-y-4">
                {selectedSpeaker.bio ? (
                  <div className="prose prose-invert max-w-none">
                    {selectedSpeaker.bio.split('\n\n').map((paragraph, index) => (
                      <p key={index} className="text-foreground/90 leading-relaxed text-sm md:text-base">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-4 italic">
                    Bio coming soon...
                  </p>
                )}

                {selectedSpeaker.linkedIn && (
                  <div className="flex justify-center pt-4">
                    <Button
                      variant="outline"
                      className="gap-2 group hover:bg-primary/10 hover:border-primary/50"
                      onClick={() => window.open(selectedSpeaker.linkedIn, '_blank', 'noopener,noreferrer')}
                    >
                      <Linkedin className="w-4 h-4 text-[#0A66C2]" />
                      <span>Connect on LinkedIn</span>
                      <ExternalLink className="w-3 h-3 opacity-50 group-hover:opacity-100 transition-opacity" />
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
};

export default Anniversary;

import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Calendar, Clock, MapPin, Users, Mic2, Briefcase, Linkedin, 
  BookOpen, Handshake, Sparkles, Target, Brain, Lightbulb,
  CheckCircle2, ArrowRight, ChevronRight, Rocket
} from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { CountdownTimer } from "@/components/CountdownTimer";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import anniversaryFlier from "@/assets/anniversary-flier.png";
import enthronementHero from "@/assets/enthronement-hero.png";
import speakerElijah from "@/assets/speaker-elijah-samuel.jpg";
import speakerJoshua from "@/assets/speaker-joshua-akinbanjo.jpg";
import speakerUwa from "@/assets/speaker-uwa-michael-okafor.jpg";
import speakerDotun from "@/assets/speaker-dotun-oyawoye.jpg";
import speakerJames from "@/assets/speaker-james-awojobi.jpg";

// Career Conference: January 24, 2026, 9:00 AM WAT
const CAREER_CONFERENCE_DATE = new Date("2026-01-24T09:00:00+01:00");

const manifesto = [
  {
    icon: Target,
    title: "Your Assignment, Not Just Your Job",
    description: "You're not just building careers; you're carrying divine assignments into secular spaces."
  },
  {
    icon: Mic2,
    title: "Your Pulpit is Your Position",
    description: "The marketplace isn't separate from your calling—it IS your pulpit."
  },
  {
    icon: Brain,
    title: "AI Meets Almighty Intelligence",
    description: "AI is a tool; Almighty Intelligence (God's wisdom) is your edge."
  },
  {
    icon: Rocket,
    title: "Occupy, Don't Just Occupy Space",
    description: "The Joshua Generation doesn't just work jobs; they occupy territories for Kingdom impact."
  }
];

const speakers = [
  {
    name: "Elijah Samuel",
    role: "Host/Lead Pastor",
    organization: "The Discovery Lagos",
    image: speakerElijah,
    isHost: true
  },
  {
    name: "Joshua Akinbanjo",
    role: "Keynote Speaker",
    organization: "Chief Growth & Marketing Officer, Numuv Quest Africa",
    image: speakerJoshua,
    isHost: false
  },
  {
    name: "Uwa Michael-Okafor",
    role: "Keynote Speaker",
    organization: "Group Chief Human Resource Officer",
    image: speakerUwa,
    isHost: false
  },
  {
    name: "Dotun Oyawoye",
    role: "Speaker",
    organization: "MD/CEO, UltraShift Consulting",
    image: speakerDotun,
    isHost: false
  },
  {
    name: "James Awojobi",
    role: "Speaker",
    organization: "COO, Geodetic Informatic Systems Limited",
    image: speakerJames,
    isHost: false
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

const Anniversary = () => {
  const [activeDay, setActiveDay] = useState("day1");

  const handleRegister = () => {
    // Open Google Form in new tab - placeholder URL
    window.open("https://forms.google.com/your-form-url", "_blank");
  };

  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img 
            src={enthronementHero} 
            alt="Enthronement - The Joshua Generation" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />
        </div>

        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
            className="absolute -top-1/2 -left-1/2 w-full h-full"
          >
            <div className="absolute top-1/2 left-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-3xl" />
          </motion.div>
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 70, repeat: Infinity, ease: "linear" }}
            className="absolute -bottom-1/2 -right-1/2 w-full h-full"
          >
            <div className="absolute top-1/2 left-1/2 w-[500px] h-[500px] bg-accent/10 rounded-full blur-3xl" />
          </motion.div>
        </div>

        <div className="container relative z-10 px-4 py-20 md:py-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto text-center"
          >
            {/* Event Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 border border-primary/30 mb-6"
            >
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">The Discovery 3rd Anniversary | Joshua Generation</span>
            </motion.div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-4 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
              FUTURE FORCE:
            </h1>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-foreground">
              MARKETPLACE IMPACT
            </h2>

            {/* Tagline */}
            <p className="text-xl md:text-2xl text-muted-foreground mb-6 italic">
              "Empowered to Lead, Equipped to Succeed"
            </p>

            {/* Hero Introduction */}
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              What if your Monday morning wasn't just about clocking in, but about carrying divine assignments into the very places others call "secular"?
            </p>

            {/* Event Details */}
            <div className="flex flex-wrap justify-center gap-4 md:gap-6 mb-10 text-sm md:text-base">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-5 h-5 text-primary" />
                <span>24th - 25th January, 2026</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="w-5 h-5 text-primary" />
                <span>Career Conference: 9:00 AM</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-5 h-5 text-primary" />
                <span>378 Ikorodu Road, Maryland, Lagos</span>
              </div>
            </div>

            {/* Countdown Timer */}
            <div className="mb-10">
              <p className="text-sm text-muted-foreground mb-4 uppercase tracking-wider">Career Conference Starts In</p>
              <CountdownTimer targetDate={CAREER_CONFERENCE_DATE} />
            </div>

            {/* CTA Button */}
            <Button 
              size="lg" 
              onClick={handleRegister}
              className="text-lg px-8 py-6 rounded-full shadow-lg hover:shadow-primary/25 transition-all"
            >
              Secure Your Spot <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Event Schedule */}
      <section className="py-20 bg-muted/30">
        <div className="container px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">Event Schedule</h2>
            
            <Tabs value={activeDay} onValueChange={setActiveDay} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-8">
                <TabsTrigger value="day1" className="text-sm md:text-base py-3">
                  Day 1: Career Conference
                </TabsTrigger>
                <TabsTrigger value="day2" className="text-sm md:text-base py-3">
                  Day 2: Anniversary
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="day1">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-card rounded-2xl p-6 md:p-8 border shadow-lg"
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                    <div>
                      <h3 className="text-2xl font-bold text-primary mb-2">FUTURE FORCE: MARKETPLACE IMPACT</h3>
                      <p className="text-muted-foreground">Career Conference</p>
                    </div>
                    <div className="mt-4 md:mt-0 flex flex-col items-start md:items-end gap-1">
                      <div className="flex items-center gap-2 text-foreground">
                        <Calendar className="w-4 h-4 text-primary" />
                        <span className="font-medium">Friday, 24th January 2026</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground">
                        <Clock className="w-4 h-4 text-primary" />
                        <span className="font-medium">9:00 AM - 4:30 PM</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-muted-foreground">
                    Join us for a transformative career conference featuring keynote sessions, panel discussions, 
                    business pitch competitions, LinkedIn optimization labs, and speed networking with industry leaders.
                  </p>
                </motion.div>
              </TabsContent>
              
              <TabsContent value="day2">
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-card rounded-2xl p-6 md:p-8 border shadow-lg"
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                    <div>
                      <h3 className="text-2xl font-bold text-primary mb-2">THE ENTHRONEMENT OF THE JOSHUA GENERATION</h3>
                      <p className="text-muted-foreground">3rd Anniversary Celebration</p>
                    </div>
                    <div className="mt-4 md:mt-0 flex flex-col items-start md:items-end gap-1">
                      <div className="flex items-center gap-2 text-foreground">
                        <Calendar className="w-4 h-4 text-primary" />
                        <span className="font-medium">Saturday, 25th January 2026</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground">
                        <Clock className="w-4 h-4 text-primary" />
                        <span className="font-medium">2:00 PM</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-muted-foreground">
                    Celebrate our 3rd anniversary as we enthrone the Joshua Generation. 
                    A special service of worship, word, and celebration of what God has done.
                  </p>
                </motion.div>
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </section>

      {/* Marketplace Manifesto */}
      <section className="py-20">
        <div className="container px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">The New Marketplace Manifesto</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A new paradigm for the Joshua Generation in the marketplace
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {manifesto.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group p-6 rounded-2xl bg-card border hover:border-primary/50 hover:shadow-lg transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <item.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                <p className="text-muted-foreground">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* The Problem / Truth Section */}
      <section className="py-20 bg-muted/30">
        <div className="container px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Here's What Most Young Professionals Are Facing...</h2>
              <p className="text-lg text-muted-foreground mb-6">
                You graduated. Maybe you landed the job everyone said you should want. The pay is decent. 
                The title sounds impressive on LinkedIn. But somewhere between the morning commute and the 
                evening scroll, you started asking questions:
              </p>
              <ul className="space-y-3 text-muted-foreground">
                <li className="flex items-start gap-3">
                  <ChevronRight className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                  <span>Is this it?</span>
                </li>
                <li className="flex items-start gap-3">
                  <ChevronRight className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                  <span>Am I building something that matters, or just checking boxes?</span>
                </li>
                <li className="flex items-start gap-3">
                  <ChevronRight className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                  <span>How do I stay relevant when AI is changing everything?</span>
                </li>
                <li className="flex items-start gap-3">
                  <ChevronRight className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                  <span>Where does my faith fit into all of this?</span>
                </li>
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-primary/10 rounded-2xl p-8 border border-primary/20"
            >
              <h3 className="text-2xl font-bold mb-4 text-primary">The Truth You Need to Hear</h3>
              <p className="text-lg text-foreground">
                The marketplace isn't waiting for you to have it all figured out. It's waiting for you to 
                show up—with your gifts, your questions, your faith, and your willingness to build anyway.
              </p>
              <p className="text-muted-foreground mt-4">
                This conference isn't about giving you more information to consume. It's about equipping 
                you to become a builder—someone who creates value, influences culture, and carries kingdom 
                solutions into everyday work.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Speakers Section */}
      <section className="py-20">
        <div className="container px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Meet Your Speakers & Panelists</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Learn from industry leaders who've navigated the intersection of faith and work
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 max-w-7xl mx-auto">
            {speakers.map((speaker, index) => (
              <motion.div
                key={speaker.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group text-center"
              >
                <div className="relative mb-4 mx-auto w-32 h-32 sm:w-40 sm:h-40">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary to-accent opacity-0 group-hover:opacity-100 transition-opacity blur-xl" />
                  <img
                    src={speaker.image}
                    alt={speaker.name}
                    className="relative w-full h-full object-cover rounded-full border-4 border-background shadow-lg group-hover:scale-105 transition-transform"
                  />
                  {speaker.isHost && (
                    <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-primary-foreground text-xs font-medium rounded-full">
                      Host
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-lg">{speaker.name}</h3>
                <p className="text-sm text-primary font-medium">{speaker.role}</p>
                <p className="text-xs text-muted-foreground mt-1">{speaker.organization}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Activation Stations */}
      <section className="py-20 bg-muted/30">
        <div className="container px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why You Can't Afford to Miss This</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              More than content—these are career accelerators
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {activationStations.map((station, index) => (
              <motion.div
                key={station.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group p-6 rounded-2xl bg-card border hover:border-primary/50 hover:shadow-lg transition-all"
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <station.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-lg font-bold mb-2">{station.title}</h3>
                <p className="text-muted-foreground text-sm">{station.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* What You'll Leave With */}
      <section className="py-20">
        <div className="container px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">You'll Leave With Clarity On:</h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {clarity.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="text-center"
              >
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                  <item.icon className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                <p className="text-muted-foreground">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* The Charge */}
      <section className="py-20 bg-gradient-to-br from-primary/10 to-accent/10">
        <div className="container px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto text-center"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-6">The Charge to This Generation</h2>
            <blockquote className="text-xl md:text-2xl text-muted-foreground italic">
              "You are Future Force not because of your age, but because you carry solutions to problems 
              that haven't fully manifested yet. The marketplace is waiting for the Joshua Generation to 
              show up—not as employees, but as nation-builders."
            </blockquote>
          </motion.div>
        </div>
      </section>

      {/* Who Should Attend */}
      <section className="py-20">
        <div className="container px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">Who Should Attend?</h2>
            <p className="text-center text-muted-foreground mb-10">This conference is for you if:</p>

            <div className="space-y-4">
              {attendeeCriteria.map((criteria, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-4 p-4 rounded-xl bg-card border hover:border-primary/50 transition-colors"
                >
                  <CheckCircle2 className="w-6 h-6 text-primary shrink-0 mt-0.5" />
                  <span className="text-foreground">{criteria}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Registration CTA */}
      <section className="py-20 bg-muted/30">
        <div className="container px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 border border-primary/30 mb-6">
              <Users className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Limited Seats Available</span>
            </div>

            <h2 className="text-4xl md:text-5xl font-bold mb-4">Secure Your Spot</h2>
            <p className="text-xl text-muted-foreground mb-6">
              Register now to join the Joshua Generation in the marketplace.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-5 h-5 text-primary" />
                <span>24th - 25th January, 2025</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-5 h-5 text-primary" />
                <span>378 Ikorodu Road, Maryland, Lagos</span>
              </div>
            </div>

            <Button 
              size="lg" 
              onClick={handleRegister}
              className="text-lg px-10 py-6 rounded-full shadow-lg hover:shadow-primary/25 transition-all"
            >
              Register Now <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </motion.div>
        </div>
      </section>
    </MainLayout>
  );
};

export default Anniversary;

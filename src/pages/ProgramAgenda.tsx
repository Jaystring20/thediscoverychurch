import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { 
  Download, 
  Clock, 
  Users, 
  Mic2, 
  Coffee, 
  MessageSquare, 
  Sparkles,
  ChevronDown,
  ChevronUp,
  Utensils,
  Award,
  Linkedin,
  Building,
  BookOpen,
  Network,
  ArrowLeft,
  CalendarDays
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useMetaPixel } from "@/hooks/useMetaPixel";
import { generateAgendaPDF } from "@/utils/generateAgendaPDF";

// Speaker images
import speakerElijah from "@/assets/speaker-elijah-samuel.jpg";
import speakerJoshua from "@/assets/speaker-joshua-akinbanjo.jpg";
import speakerUwa from "@/assets/speaker-uwa-michael-okafor.jpg";
import speakerDotun from "@/assets/speaker-dotun-oyawoye.jpg";
import speakerJames from "@/assets/speaker-james-awojobi.jpg";

// Session types with their styling
const sessionTypes = {
  plenary: { 
    label: "Plenary", 
    color: "bg-lime-500/20 text-lime-400 border-lime-500/30",
    icon: Mic2 
  },
  huddle: { 
    label: "Breakout", 
    color: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    icon: Users 
  },
  panel: { 
    label: "Panel", 
    color: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    icon: MessageSquare 
  },
  open: { 
    label: "Open", 
    color: "bg-muted/50 text-muted-foreground border-muted",
    icon: Coffee 
  },
  multitrack: { 
    label: "Multi-track", 
    color: "bg-gradient-to-r from-lime-500/20 to-purple-500/20 text-foreground border-lime-500/30",
    icon: Sparkles 
  },
  performance: { 
    label: "Performance", 
    color: "bg-pink-500/20 text-pink-400 border-pink-500/30",
    icon: Sparkles 
  },
};

type SessionType = keyof typeof sessionTypes;

interface Speaker {
  name: string;
  role: string;
  image: string;
}

interface Session {
  time: string;
  title: string;
  duration: string;
  type: SessionType;
  description?: string;
  speakers?: Speaker[];
  details?: string[];
}

const schedule: Session[] = [
  {
    time: "9:00 AM",
    title: "Registration and Networking",
    duration: "15 mins",
    type: "open",
    description: "Check-in, collect materials, and connect with fellow attendees"
  },
  {
    time: "9:15 AM",
    title: "Opening/Welcome Remarks",
    duration: "15 mins",
    type: "plenary",
    description: "Welcome to Future Force: Marketplace Impact 2026"
  },
  {
    time: "9:30 AM",
    title: "Break and Networking",
    duration: "15 mins",
    type: "open",
    description: "Light refreshments and networking opportunity"
  },
  {
    time: "9:50 AM",
    title: "KEYNOTE 1: Carriers of Divine Burden",
    duration: "50 mins",
    type: "plenary",
    speakers: [
      { name: "Joshua Akinbanjo", role: "Chief Executive - Global Brand Marketing", image: speakerJoshua }
    ],
    description: "Your Marketplace Calling in the AI Age",
    details: [
      "Understanding your divine assignment in the modern workplace",
      "Navigating AI disruption with kingdom perspective",
      "Discovering your unique marketplace mandate"
    ]
  },
  {
    time: "10:50 AM",
    title: "BREAKOUT SESSION: Territory Mapping",
    duration: "30 mins",
    type: "huddle",
    description: "Burden Discovery & 30-Day Activation Planning",
    details: [
      "Map your professional territory and sphere of influence",
      "Discover your core burden for the marketplace",
      "Create a 30-day activation plan for immediate impact"
    ]
  },
  {
    time: "11:20 AM",
    title: "KEYNOTE 2: Equipped for Evolution",
    duration: "50 mins",
    type: "plenary",
    speakers: [
      { name: "Uwa Michael-Okafor", role: "Group CHRO, Capital Sage Group", image: speakerUwa }
    ],
    description: "Thriving in the Digital Marketplace",
    details: [
      "Future-proofing your career in a rapidly changing world",
      "Essential skills for the next decade",
      "Building resilience and adaptability"
    ]
  },
  {
    time: "12:30 PM",
    title: "LUNCH BREAK WITH ACTIVATION STATIONS",
    duration: "30 mins",
    type: "multitrack",
    description: "Enjoy lunch while visiting our interactive activation stations"
  },
  {
    time: "1:00 PM",
    title: "PANEL: Navigating the Marketplace as Kingdom Ambassadors",
    duration: "80 mins",
    type: "panel",
    speakers: [
      { name: "Joshua Akinbanjo", role: "Chief Executive, Global Brand Marketing", image: speakerJoshua },
      { name: "Dotun Oyawoye", role: "MD/CEO, UltraShift Consulting", image: speakerDotun },
      { name: "James Awojobi", role: "COO, Geodetic Informatic Systems", image: speakerJames },
      { name: "Uwa Michael-Okafor", role: "Group CHRO, Capital Sage Group", image: speakerUwa },
    ],
    description: "Industry leaders share practical wisdom for faith-driven professionals",
    details: [
      "Real stories from professionals across industries",
      "Q&A session with panelists",
      "Practical strategies for workplace influence"
    ]
  },
  {
    time: "2:20 PM",
    title: "Spoken Word Performance",
    duration: "15 mins",
    type: "performance",
    description: "A powerful artistic expression celebrating marketplace calling"
  },
  {
    time: "2:40 PM",
    title: "Closing Remarks & Missional Community Activation",
    duration: "50 mins",
    type: "plenary",
    description: "Commission, community formation, and next steps",
    details: [
      "Join or form a Missional Community in your industry",
      "Connect with mentors and accountability partners",
      "Receive your activation toolkit"
    ]
  },
  {
    time: "4:00 PM",
    title: "SHARP CLOSE",
    duration: "-",
    type: "open",
    description: "Event concludes - See you for Enthronement Sunday!"
  }
];

const activationStations = [
  {
    name: "Speed Networking",
    description: "Structured 5-minute sessions to connect with professionals across industries",
    icon: Network,
  },
  {
    name: "Business Pitch Competition",
    description: "Present your business idea and receive feedback from industry experts",
    icon: Award,
  },
  {
    name: "LinkedIn Optimization Lab",
    description: "Get your LinkedIn profile reviewed and optimized by professionals",
    icon: Linkedin,
  },
  {
    name: "CAC Registration Support",
    description: "Get help registering your business with the Corporate Affairs Commission",
    icon: Building,
  },
  {
    name: "Books, Resources & Mentorship",
    description: "Access curated resources and sign up for ongoing mentorship",
    icon: BookOpen,
  },
];

const ProgramAgenda = () => {
  const [expandedSessions, setExpandedSessions] = useState<number[]>([]);
  useMetaPixel();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleSession = (index: number) => {
    setExpandedSessions(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  const handleDownload = () => {
    generateAgendaPDF();
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Floating particles background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-10 w-64 h-64 bg-lime-500/5 rounded-full blur-3xl animate-float" />
        <div className="absolute top-40 right-20 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl animate-float" style={{ animationDelay: "2s" }} />
        <div className="absolute bottom-40 left-1/4 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl animate-float" style={{ animationDelay: "4s" }} />
      </div>

      {/* Hero Section */}
      <section className="relative pt-24 pb-16 px-4">
        <div className="container max-w-5xl mx-auto">
          {/* Back navigation */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-8"
          >
            <Link 
              to="/anniversary" 
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Event
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <Badge className="mb-4 bg-lime-500/20 text-lime-400 border-lime-500/30">
              <CalendarDays className="w-3 h-3 mr-1" />
              Saturday, 24th Jan 2026
            </Badge>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-4">
              Program <span className="text-lime-400">Agenda</span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-2">
              Future Force: Marketplace Impact 2026
            </p>
            
            <p className="text-lg text-purple-400 font-medium mb-8">
              "Empowered to Lead, Equipped to Succeed"
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg"
                className="bg-lime-500 hover:bg-lime-600 text-black font-semibold"
                onClick={handleDownload}
              >
                <Download className="w-5 h-5 mr-2" />
                Download PDF
              </Button>
              <Button 
                size="lg"
                variant="outline"
                className="border-purple-500/50 hover:bg-purple-500/10"
                asChild
              >
                <Link to="/anniversary#register">
                  Register Now
                </Link>
              </Button>
            </div>
          </motion.div>

          {/* Session type legend */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="flex flex-wrap justify-center gap-3 mt-12"
          >
            {Object.entries(sessionTypes).map(([key, { label, color }]) => (
              <Badge key={key} variant="outline" className={`${color} text-xs`}>
                {label}
              </Badge>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="py-12 px-4">
        <div className="container max-w-4xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-2xl md:text-3xl font-display font-bold text-center mb-12"
          >
            Conference <span className="text-lime-400">Schedule</span>
          </motion.h2>

          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-4 md:left-24 top-0 bottom-0 w-0.5 bg-gradient-to-b from-lime-500/50 via-purple-500/50 to-blue-500/50" />

            {/* Sessions */}
            <div className="space-y-4">
              {schedule.map((session, index) => {
                const SessionIcon = sessionTypes[session.type].icon;
                const isExpanded = expandedSessions.includes(index);
                const hasDetails = session.details && session.details.length > 0;

                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.05 }}
                    className="relative pl-12 md:pl-36"
                  >
                    {/* Time marker */}
                    <div className="absolute left-0 md:left-0 top-4 w-8 md:w-20 text-right">
                      <span className="text-xs md:text-sm font-mono text-muted-foreground">
                        {session.time}
                      </span>
                    </div>

                    {/* Timeline dot */}
                    <div className="absolute left-[14px] md:left-[94px] top-5 w-3 h-3 rounded-full bg-background border-2 border-lime-500 z-10" />

                    {/* Session card */}
                    <Card className={`bg-card/50 backdrop-blur-sm border-border/50 hover:border-lime-500/30 transition-all duration-300 ${hasDetails ? 'cursor-pointer' : ''}`}>
                      <Collapsible open={isExpanded} onOpenChange={() => hasDetails && toggleSession(index)}>
                        <CollapsibleTrigger asChild disabled={!hasDetails}>
                          <CardContent className="p-4 md:p-6">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex flex-wrap items-center gap-2 mb-2">
                                  <Badge 
                                    variant="outline" 
                                    className={`${sessionTypes[session.type].color} text-xs`}
                                  >
                                    <SessionIcon className="w-3 h-3 mr-1" />
                                    {sessionTypes[session.type].label}
                                  </Badge>
                                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {session.duration}
                                  </span>
                                </div>
                                
                                <h3 className="text-lg md:text-xl font-semibold mb-1">
                                  {session.title}
                                </h3>
                                
                                {/* Speaker photos and names */}
                                {session.speakers && session.speakers.length > 0 && (
                                  <div className="flex flex-wrap items-center gap-3 my-3">
                                    {session.speakers.map((speaker, idx) => (
                                      <div key={idx} className="flex items-center gap-2">
                                        <img 
                                          src={speaker.image} 
                                          alt={speaker.name}
                                          className="w-10 h-10 rounded-full object-cover border-2 border-lime-500/30"
                                        />
                                        <div className="flex flex-col">
                                          <span className="text-sm font-medium text-lime-400">{speaker.name}</span>
                                          <span className="text-xs text-muted-foreground">{speaker.role}</span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                                
                                <p className="text-sm text-muted-foreground">
                                  {session.description}
                                </p>
                              </div>

                              {hasDetails && (
                                <div className="flex-shrink-0 text-muted-foreground">
                                  {isExpanded ? (
                                    <ChevronUp className="w-5 h-5" />
                                  ) : (
                                    <ChevronDown className="w-5 h-5" />
                                  )}
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </CollapsibleTrigger>

                        {hasDetails && (
                          <CollapsibleContent>
                            <div className="px-4 md:px-6 pb-4 md:pb-6 pt-0">
                              <div className="border-t border-border/50 pt-4">
                                <ul className="space-y-2">
                                  {session.details?.map((detail, i) => (
                                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                                      <Sparkles className="w-4 h-4 text-lime-400 flex-shrink-0 mt-0.5" />
                                      {detail}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </CollapsibleContent>
                        )}
                      </Collapsible>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Activation Stations Section */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <Badge className="mb-4 bg-purple-500/20 text-purple-400 border-purple-500/30">
              <Utensils className="w-3 h-3 mr-1" />
              During Lunch Break
            </Badge>
            <h2 className="text-2xl md:text-3xl font-display font-bold">
              Activation <span className="text-purple-400">Stations</span>
            </h2>
            <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
              Make the most of your lunch break by visiting our interactive stations designed to accelerate your career
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activationStations.map((station, index) => {
              const StationIcon = station.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="h-full bg-card/50 backdrop-blur-sm border-border/50 hover:border-purple-500/30 transition-all duration-300 hover:-translate-y-1">
                    <CardContent className="p-6">
                      <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center mb-4">
                        <StationIcon className="w-6 h-6 text-purple-400" />
                      </div>
                      <h3 className="text-lg font-semibold mb-2">{station.name}</h3>
                      <p className="text-sm text-muted-foreground">{station.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4">
        <div className="container max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl md:text-3xl font-display font-bold mb-4">
              Ready to <span className="text-lime-400">Transform</span> Your Career?
            </h2>
            <p className="text-muted-foreground mb-8">
              Join hundreds of young professionals discovering their marketplace calling. Don't miss this life-changing experience.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg"
                className="bg-lime-500 hover:bg-lime-600 text-black font-semibold"
                asChild
              >
                <Link to="/anniversary#register">
                  Register for Free
                </Link>
              </Button>
              <Button 
                size="lg"
                variant="outline"
                onClick={handleDownload}
              >
                <Download className="w-5 h-5 mr-2" />
                Download Agenda
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default ProgramAgenda;

import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Users, Calendar, MessageSquare, ArrowRight, ChevronDown, Sparkles, Heart, Trophy, HandHeart, Flame, Gamepad2, Utensils, TrendingUp, ArrowRightCircle } from "lucide-react";
import { YouTubeEmbed } from "@/components/ui/YouTubeEmbed";
import { Button } from "@/components/ui/button";
import { MainLayout } from "@/components/layout/MainLayout";
import { BranchesMapSection } from "@/components/sections/BranchesMapSection";
import { LiveStreamBanner } from "@/components/sections/LiveStreamBanner";
import { UpcomingEventsPreview } from "@/components/sections/UpcomingEventsPreview";
import { FeaturedEventSection } from "@/components/sections/FeaturedEventSection";
import { LatestSermonsSection } from "@/components/sections/LatestSermonsSection";
import { TestimonialsCarousel } from "@/components/sections/TestimonialsCarousel";
import { SocialProofStats } from "@/components/sections/SocialProofStats";
import { LeadershipTeam } from "@/components/sections/LeadershipTeam";
import { FAQSection } from "@/components/sections/FAQSection";
import { NewsletterSection } from "@/components/sections/NewsletterSection";
import { AboutPreviewSection } from "@/components/sections/AboutPreviewSection";
import { TalentPoolSection } from "@/components/sections/TalentPoolSection";
import heroWorship from "@/assets/hero-worship.jpg";
import communityFellowship from "@/assets/community-fellowship.jpg";
import eventsConference from "@/assets/events-conference.jpg";
import testimonyMoment from "@/assets/testimony-moment.jpg";
import outreachService from "@/assets/outreach-service.jpg";
import worshipDance from "@/assets/worship-dance.jpg";
import pastorSpeaking from "@/assets/pastor-speaking.jpg";
import futureForceTeam from "@/assets/future-force-team.jpg";
const features = [{
  icon: Users,
  title: "Your Tribe Awaits",
  subtitle: "Missional Communities",
  description: "Life's too short to do faith alone. Our Missional Communities are your crew — small groups that live out faith together by praying, playing, eating, growing, and going.",
  link: "/communities",
  cta: "Find Your Community",
  image: futureForceTeam
}, {
  icon: Calendar,
  title: "Events That Ignite",
  subtitle: "What's Next",
  description: "Worship that moves you, workshops that equip you, and events that connect you with people who inspire. There's always something happening.",
  link: "/events",
  cta: "View Events",
  image: worshipDance
}, {
  icon: Trophy,
  title: "Track Your Journey",
  subtitle: "Grow, Celebrate, Repeat",
  description: "Your faith journey is unique. Track your growth, unlock badges, and celebrate every step as you become the person God created you to be.",
  link: "/auth",
  cta: "Start Your Journey",
  image: pastorSpeaking
}, {
  icon: MessageSquare,
  title: "Share Your Voice",
  subtitle: "Inspire the Movement",
  description: "This isn't just our story — it's yours. Share your testimony, art, music, and thoughts. Connect, celebrate, and inspire others.",
  link: "/feed",
  cta: "Join the Conversation",
  image: null
}, {
  icon: HandHeart,
  title: "Serve & Impact",
  subtitle: "Be the Change",
  description: "Faith without action is incomplete. Join outreach programs, volunteer, and track your impact as we work together to change communities.",
  link: "/communities",
  cta: "Get Involved",
  image: futureForceTeam
}];
const Index = () => {
  return <MainLayout>
      {/* Hero Section - Clean Background */}
      <section className="relative min-h-[100vh] flex items-center justify-center overflow-hidden bg-background">
        {/* Animated Orbs - Subtle Purple/Pink/Blue */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div className="absolute -top-40 -right-40 w-[400px] h-[400px] rounded-full bg-primary/20 blur-[120px]" animate={{
          scale: [1, 1.3, 1],
          opacity: [0.3, 0.5, 0.3],
          x: [0, 50, 0],
          y: [0, -30, 0]
        }} transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut"
        }} />
          <motion.div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-accent/15 blur-[120px]" animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.4, 0.2, 0.4],
          x: [0, -40, 0],
          y: [0, 40, 0]
        }} transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut"
        }} />
          <motion.div className="absolute top-1/2 right-1/3 w-[300px] h-[300px] rounded-full bg-secondary/15 blur-[100px]" animate={{
          scale: [1, 1.2, 1],
          opacity: [0.2, 0.4, 0.2],
          rotate: [0, 180, 360]
        }} transition={{
          duration: 20,
          repeat: Infinity,
          ease: "linear"
        }} />
          
          {/* Floating particles */}
          {[...Array(6)].map((_, i) => <motion.div key={i} className="absolute w-2 h-2 rounded-full bg-highlight/40" style={{
          left: `${15 + i * 15}%`,
          top: `${20 + i % 3 * 25}%`
        }} animate={{
          y: [0, -30, 0],
          x: [0, i % 2 === 0 ? 15 : -15, 0],
          opacity: [0.4, 0.8, 0.4],
          scale: [1, 1.5, 1]
        }} transition={{
          duration: 3 + i * 0.5,
          repeat: Infinity,
          delay: i * 0.3,
          ease: "easeInOut"
        }} />)}
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <motion.div className="text-center max-w-5xl mx-auto" initial={{
          opacity: 0,
          y: 40
        }} animate={{
          opacity: 1,
          y: 0
        }} transition={{
          duration: 1
        }}>
            <motion.div className="inline-flex items-center gap-2 mb-8" initial={{
            scale: 0,
            rotate: -10
          }} animate={{
            scale: 1,
            rotate: 0
          }} transition={{
            delay: 0.3,
            type: "spring",
            stiffness: 200
          }}>
              <span className="px-5 py-2.5 rounded-full glass-card text-accent text-sm font-semibold flex items-center gap-2 animate-border-glow border border-accent/30">
                <Flame className="h-4 w-4 animate-pulse" />
                Welcome to The Discovery!
              </span>
            </motion.div>

            <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-display font-bold mb-8 tracking-tight leading-[1.1]">
              <motion.span className="text-primary block relative" initial={{
              opacity: 0,
              x: -50,
              rotateX: -90
            }} animate={{
              opacity: 1,
              x: 0,
              rotateX: 0
            }} transition={{
              delay: 0.4,
              type: "spring",
              stiffness: 100
            }} whileHover={{
              scale: 1.05,
              textShadow: "0 0 40px hsl(var(--primary) / 0.5)"
            }}>
                Break Free!
                <motion.span className="absolute -right-8 top-0" animate={{
                rotate: [0, 20, -20, 0],
                scale: [1, 1.2, 1]
              }} transition={{
                duration: 2,
                repeat: Infinity
              }}>
                  ✨
                </motion.span>
              </motion.span>
              <motion.span className="text-foreground block" initial={{
              opacity: 0,
              scale: 0.5,
              filter: "blur(10px)"
            }} animate={{
              opacity: 1,
              scale: 1,
              filter: "blur(0px)"
            }} transition={{
              delay: 0.5,
              type: "spring",
              stiffness: 100
            }} whileHover={{
              letterSpacing: "0.05em"
            }}>
                Find Your Purpose!
              </motion.span>
              <motion.span className="text-accent block" initial={{
              opacity: 0,
              x: 50,
              rotateX: 90
            }} animate={{
              opacity: 1,
              x: 0,
              rotateX: 0
            }} transition={{
              delay: 0.6,
              type: "spring",
              stiffness: 100
            }} whileHover={{
              scale: 1.05,
              textShadow: "0 0 40px hsl(var(--accent) / 0.5)"
            }}>
                Join The Movement!
              </motion.span>
            </h1>

            <motion.p className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-3xl mx-auto leading-relaxed" initial={{
            opacity: 0,
            y: 20
          }} animate={{
            opacity: 1,
            y: 0
          }} transition={{
            delay: 0.7
          }}>Join The Discovery — a global movement of disciple making youths committed to following christ's teachings and examples, and helping others become followers of Christ. This is not surface-level faith; this is real transformation, real community, and real impact.</motion.p>

            <motion.div className="flex flex-col sm:flex-row gap-4 justify-center mb-16" initial={{
            opacity: 0,
            y: 20
          }} animate={{
            opacity: 1,
            y: 0
          }} transition={{
            delay: 0.8
          }}>
              <motion.div whileHover={{
              scale: 1.05
            }} whileTap={{
              scale: 0.98
            }}>
                <Button asChild size="lg" className="group text-lg px-8 py-6 rounded-full bg-highlight text-highlight-foreground hover:bg-highlight/90 hover:shadow-xl hover:shadow-highlight/30 transition-all duration-300">
                  <a href="#branches">
                    Explore Branches
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-2 transition-transform" />
                  </a>
                </Button>
              </motion.div>
              <motion.div whileHover={{
              scale: 1.05
            }} whileTap={{
              scale: 0.98
            }}>
                <Button asChild variant="outline" size="lg" className="text-lg px-8 py-6 rounded-full border-highlight/40 text-foreground hover:border-highlight hover:bg-highlight/10 transition-all">
                  <Link to="/communities">
                    Find Your Community
                  </Link>
                </Button>
              </motion.div>
            </motion.div>

            {/* Scroll indicator - Now below buttons */}
            <motion.div className="flex justify-center" animate={{
            y: [0, 10, 0]
          }} transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut"
          }} initial={{
            opacity: 0
          }} whileInView={{
            opacity: 1
          }}>
              <a href="#branches" className="p-3 rounded-full border border-highlight/30 hover:border-highlight hover:bg-highlight/10 transition-all cursor-pointer">
                <ChevronDown className="h-6 w-6 text-highlight" />
              </a>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Live Stream Banner */}
      <LiveStreamBanner />

      {/* About Preview Section */}
      <AboutPreviewSection />

      {/* Movement Section with Glassmorphism */}
      <section className="py-24 relative overflow-hidden particles-container">
        <div className="absolute inset-0 discovery-pattern" />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
        
        <div className="container mx-auto px-4 relative z-10">
          <motion.div className="max-w-4xl mx-auto text-center" initial={{
          opacity: 0,
          y: 30
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} transition={{
          duration: 0.8
        }}>
            <motion.span className="inline-block px-4 py-2 rounded-full glass-card text-accent font-semibold text-sm uppercase tracking-wider mb-6 border border-accent/20" whileHover={{
            scale: 1.05
          }}>
              More Than Church!
            </motion.span>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-8">
              A Movement for <span className="text-accent">Real!</span>
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto">
              Performative religion? Not here! The Discovery is a movement for young people who 
              want more than just Sunday service. We're about authentic faith, supernatural 
              experiences, and living boldly for Christ! If you're ready to explore your faith 
              without limits, ask the hard questions, and be part of a community that truly 
              gets you — <span className="text-accent font-semibold">welcome home!</span>
            </p>
          </motion.div>
        </div>
      </section>

      {/* Upcoming Events Preview */}
      <UpcomingEventsPreview />

      {/* Featured Event */}
      <FeaturedEventSection />

      {/* Features Grid with Images */}
      <section className="py-24 relative">
        <div className="absolute inset-0 discovery-pattern opacity-50" />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div className="text-center mb-16" initial={{
          opacity: 0,
          y: 20
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }}>
            <motion.span className="inline-block px-4 py-2 rounded-full glass-card text-accent font-semibold text-sm uppercase tracking-wider mb-4 border border-accent/20" whileHover={{
            scale: 1.05,
            rotate: [-1, 1, -1, 0]
          }} transition={{
            duration: 0.3
          }}>
              Get Involved!
            </motion.span>
            <h2 className="text-4xl md:text-5xl font-display font-bold">
              Experience The <span className="text-primary">Movement!</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => <motion.div key={feature.title} initial={{
            opacity: 0,
            y: 40,
            scale: 0.95
          }} whileInView={{
            opacity: 1,
            y: 0,
            scale: 1
          }} viewport={{
            once: true
          }} transition={{
            delay: index * 0.1,
            type: "spring",
            stiffness: 100
          }} whileHover={{
            y: -8
          }}>
                <Link to={feature.link} className="group block h-full">
                  <div className="glass-card-strong h-full rounded-3xl overflow-hidden hover-glow glow-border transition-all duration-500">
                    {/* Image Header */}
                    {feature.image ? <div className="relative h-48 overflow-hidden">
                        <motion.img src={feature.image} alt={feature.title} className="w-full h-full object-cover" whileHover={{
                    scale: 1.15
                  }} transition={{
                    duration: 0.6
                  }} />
                        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent" />
                        <div className="absolute bottom-4 left-4">
                          <motion.div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary via-accent to-secondary flex items-center justify-center shadow-lg" whileHover={{
                      rotate: 10,
                      scale: 1.1
                    }} animate={{
                      boxShadow: ["0 0 20px hsl(336 100% 67% / 0.3)", "0 0 40px hsl(336 100% 67% / 0.6)", "0 0 20px hsl(336 100% 67% / 0.3)"]
                    }} transition={{
                      boxShadow: {
                        duration: 2,
                        repeat: Infinity
                      }
                    }}>
                            <feature.icon className="h-6 w-6 text-primary-foreground" />
                          </motion.div>
                        </div>
                      </div> : <div className="relative h-48 overflow-hidden bg-gradient-to-br from-primary/20 via-accent/20 to-secondary/20">
                        <div className="absolute inset-0 flex items-center justify-center">
                          <motion.div className="w-24 h-24 rounded-full bg-gradient-to-br from-accent/40 to-primary/40 blur-2xl" animate={{
                      scale: [1, 1.3, 1],
                      rotate: [0, 180, 360]
                    }} transition={{
                      duration: 6,
                      repeat: Infinity
                    }} />
                        </div>
                        <div className="absolute bottom-4 left-4">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary via-accent to-secondary flex items-center justify-center shadow-lg animate-glow">
                            <feature.icon className="h-6 w-6 text-primary-foreground" />
                          </div>
                        </div>
                      </div>}
                    
                    <div className="p-6">
                      <span className="text-sm text-accent font-medium uppercase tracking-wider">
                        {feature.subtitle}
                      </span>
                      
                      <h3 className="text-2xl font-display font-bold mt-2 mb-4 group-hover:text-accent transition-colors duration-300">
                        {feature.title}
                      </h3>
                      
                      <p className="text-muted-foreground leading-relaxed mb-6">
                        {feature.description}
                      </p>
                      
                      <motion.span className="inline-flex items-center text-accent font-semibold group-hover:gap-3 gap-2 transition-all" whileHover={{
                    x: 5
                  }}>
                        {feature.cta}
                        <ArrowRight className="h-4 w-4 group-hover:translate-x-2 transition-transform duration-300" />
                      </motion.span>
                    </div>
                  </div>
                </Link>
              </motion.div>)}
          </div>
        </div>
      </section>

      {/* Discipleship Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-secondary/5" />
          <motion.div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-primary/10 blur-[100px]" animate={{
          scale: [1, 1.2, 1]
        }} transition={{
          duration: 8,
          repeat: Infinity
        }} />
          <motion.div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-secondary/10 blur-[80px]" animate={{
          scale: [1.2, 1, 1.2]
        }} transition={{
          duration: 10,
          repeat: Infinity
        }} />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
            <motion.div initial={{
            opacity: 0,
            x: -30
          }} whileInView={{
            opacity: 1,
            x: 0
          }} viewport={{
            once: true
          }}>
              <span className="inline-block px-4 py-2 rounded-full glass-card text-primary font-semibold text-sm uppercase tracking-wider mb-6">
                Discipleship That Transforms
              </span>
              <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">
                Connect, Grow, <span className="text-secondary">Lead</span>
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed mb-8">
                Watch how discipleship works at The Discovery. We believe in doing life together — 
                growing through authentic relationships, accountability, and living out our faith 
                in everyday moments.
              </p>
              <Button asChild size="lg" className="rounded-full group bg-highlight text-highlight-foreground hover:bg-highlight/90 glow-lime">
                <Link to="/communities">
                  Connect with a Clan    
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </motion.div>
            
            {/* YouTube Video Embed */}
            <div className="relative">
              <YouTubeEmbed videoId="EE_fxv_bCdo" title="What is discipleship at The Discovery?" />
              <div className="absolute -top-4 -right-4 w-32 h-32 bg-primary/20 rounded-full blur-3xl animate-float" />
              <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-secondary/20 rounded-full blur-2xl animate-float-delayed" />
            </div>
          </div>

          {/* PPEGG Pillars Strip */}
          <motion.div className="glass-card-strong rounded-2xl p-6 md:p-8" initial={{
          opacity: 0,
          y: 30
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }}>
            <motion.p className="text-center text-sm text-muted-foreground uppercase tracking-wider mb-6" initial={{
            opacity: 0
          }} whileInView={{
            opacity: 1
          }} viewport={{
            once: true
          }}>
              The 5 Rhythms of Community Life — <span className="text-primary font-semibold">PPEGG</span>
            </motion.p>
            <div className="flex flex-wrap justify-center gap-4 md:gap-6">
              {[{
              icon: Heart,
              label: "Pray",
              color: "from-red-500 to-pink-500"
            }, {
              icon: Gamepad2,
              label: "Play",
              color: "from-yellow-500 to-orange-500"
            }, {
              icon: Utensils,
              label: "Eat",
              color: "from-green-500 to-emerald-500"
            }, {
              icon: TrendingUp,
              label: "Grow",
              color: "from-blue-500 to-cyan-500"
            }, {
              icon: ArrowRightCircle,
              label: "Go Together",
              color: "from-purple-500 to-indigo-500"
            }].map((item, index) => <motion.div key={item.label} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-background/50 border border-border/50 hover:border-primary/30 transition-all" initial={{
              opacity: 0,
              y: 20,
              scale: 0.9
            }} whileInView={{
              opacity: 1,
              y: 0,
              scale: 1
            }} viewport={{
              once: true
            }} transition={{
              delay: index * 0.1,
              type: "spring"
            }} whileHover={{
              scale: 1.05,
              y: -2
            }}>
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center shadow-lg`}>
                    <item.icon className="h-5 w-5 text-white" />
                  </div>
                  <span className="font-semibold text-sm md:text-base">{item.label}</span>
                </motion.div>)}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Latest Sermons */}
      <LatestSermonsSection />

      {/* Testimonials */}
      <TestimonialsCarousel />

      {/* Talent Pool */}
      <TalentPoolSection />

      {/* Social Proof Stats */}
      <SocialProofStats />

      {/* FAQ Section */}
      <FAQSection />

      {/* Branches Map Section */}
      <BranchesMapSection />

      {/* Newsletter Section */}
      <NewsletterSection />

      {/* CTA Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-secondary/10" />
        <motion.div className="absolute inset-0" initial={{
        opacity: 0
      }} whileInView={{
        opacity: 1
      }} viewport={{
        once: true
      }}>
          <motion.div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/20 rounded-full blur-[100px]" animate={{
          scale: [1, 1.3, 1],
          opacity: [0.3, 0.5, 0.3]
        }} transition={{
          duration: 6,
          repeat: Infinity
        }} />
          <motion.div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-secondary/20 rounded-full blur-[80px]" animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.4, 0.2, 0.4]
        }} transition={{
          duration: 8,
          repeat: Infinity
        }} />
        </motion.div>
        
        <div className="container mx-auto px-4 relative z-10">
          <motion.div className="glass-card-strong rounded-[2rem] p-12 md:p-16 text-center max-w-4xl mx-auto" initial={{
          opacity: 0,
          y: 30
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }}>
            <motion.div animate={{
            rotate: [0, 360]
          }} transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }} className="w-20 h-20 mx-auto mb-8 rounded-full bg-gradient-to-br from-primary via-secondary to-accent p-[2px]">
              <div className="w-full h-full rounded-full bg-card flex items-center justify-center">
                <Sparkles className="h-8 w-8 text-primary" />
              </div>
            </motion.div>

            <h2 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-6">
              Ready to live a faith that <span className="text-accent">matters?</span>
            </h2>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Join The Discovery Movement Today
            </p>
            <Button asChild size="lg" className="group text-lg px-10 py-7 rounded-full bg-highlight text-highlight-foreground hover:bg-highlight/90 glow-lime">
              <Link to="/auth">
                <Sparkles className="mr-2 h-5 w-5" />
                Get Started Now
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>
    </MainLayout>;
};
export default Index;
import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { 
  Calendar, MapPin, Clock, ArrowLeft, Users, Sparkles, Crown, Flag, 
  ChevronRight, ArrowRight, Linkedin
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { MainLayout } from "@/components/layout/MainLayout";
import { CountdownTimer } from "@/components/CountdownTimer";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import enthronementFlier from "@/assets/enthronement-sunday-flier.png";
import speakerDotunOyawoye from "@/assets/speaker-dotun-oyawoye.jpg";
import pastorElijahSamuel from "@/assets/pastor-elijah-samuel.jpg";
import ministerSeundede from "@/assets/minister-seundede.jpg";
import pastorEmmanuelAihevba from "@/assets/pastor-emmanuel-aihevba.jpg";

const speakers = [
  {
    name: "Pastor Emmanuel Aihevba",
    role: "Guest Minister",
    organization: "International Speaker",
    image: pastorEmmanuelAihevba,
    bio: "A dynamic minister of the gospel with a powerful anointing for the Word. Pastor Emmanuel Aihevba carries a mantle for transformation and revival, ministering with authority and compassion across nations.",
    linkedIn: "",
    isHost: false
  },
  {
    name: "Pastor Dotun Oyawoye",
    role: "National Lead Pastor",
    organization: "The Discovery",
    image: speakerDotunOyawoye,
    bio: "Leading The Discovery to impact the marketplace with kingdom values. Pastor Dotun Oyawoye is passionate about raising a generation that carries God's presence into every sphere of influence.",
    linkedIn: "",
    isHost: false
  },
  {
    name: "Minister Seundede",
    role: "Worship Leader",
    organization: "The Discovery",
    image: ministerSeundede,
    bio: "Anointed worship leader leading us into God's presence. Minister Seundede carries a unique grace to usher congregations into deep, transformative encounters with God through worship.",
    linkedIn: "",
    isHost: false
  },
  {
    name: "Pastor Elijah Samuel",
    role: "Host",
    organization: "Lead Pastor, The Discovery Lagos",
    image: pastorElijahSamuel,
    bio: "Passionate about raising the Joshua Generation in Lagos. Pastor Elijah Samuel leads The Discovery Lagos with a vision to see young professionals impact the marketplace for Christ.",
    linkedIn: "",
    isHost: true
  },
];

const themePoints = [
  {
    icon: Crown,
    title: "Take Territory",
    description: "Be empowered to advance and possess your God-given inheritance"
  },
  {
    icon: Flag,
    title: "Stand Strong",
    description: "Build unshakeable faith that withstands every challenge"
  },
  {
    icon: Sparkles,
    title: "Lead Boldly",
    description: "Rise as a leader who impacts your generation for Christ"
  }
];

type Speaker = typeof speakers[number];

const EnthronementSunday = () => {
  const eventDate = new Date("2026-01-25T14:00:00+01:00");
  const [selectedSpeaker, setSelectedSpeaker] = useState<Speaker | null>(null);
  const [isBioDialogOpen, setIsBioDialogOpen] = useState(false);

  const openSpeakerBio = (speaker: Speaker) => {
    setSelectedSpeaker(speaker);
    setIsBioDialogOpen(true);
  };
  
  return (
    <MainLayout>
      <div className="min-h-screen bg-background">
        {/* Hero Section - Matching Anniversary Style */}
        <section className="relative min-h-[90vh] flex items-center overflow-hidden">
          {/* Animated Orbs - Matching Anniversary */}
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
            
            {/* Gold/Amber accent for Enthronement theme */}
            <motion.div 
              className="absolute top-1/4 left-1/4 w-[350px] h-[350px] rounded-full bg-amber-500/10 blur-[100px]"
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
                className="absolute w-2 h-2 rounded-full bg-amber-400/40"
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

          {/* Discovery Pattern Overlay */}
          <div className="absolute inset-0 discovery-pattern opacity-30" />

          <div className="container mx-auto px-4 relative z-10 py-12">
            {/* Back Button & Day Switcher */}
            <motion.div 
              className="flex flex-wrap items-center justify-between gap-4 mb-8"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Button 
                variant="ghost" 
                size="sm" 
                asChild
                className="hover:bg-primary/10"
              >
                <Link to="/events">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Events
                </Link>
              </Button>

              {/* Day Switcher Badge */}
              <Link 
                to="/anniversary"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-accent text-sm font-medium hover:bg-primary/10 transition-colors border border-accent/20"
              >
                <span>← Day 1: Career Conference</span>
              </Link>
            </motion.div>

            <div className="grid lg:grid-cols-2 gap-8 md:gap-12 items-center">
              {/* Flier Image */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6 }}
                className="relative order-2 lg:order-1"
              >
                <div className="relative rounded-3xl overflow-hidden shadow-2xl glow-border">
                  <img 
                    src={enthronementFlier} 
                    alt="Enthronement Sunday - The Joshua Generation" 
                    className="w-full h-auto"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
                </div>
              </motion.div>

              {/* Event Info */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-center lg:text-left order-1 lg:order-2"
              >
                {/* Event Badge */}
                <motion.div 
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass-card text-amber-400 text-sm font-semibold mb-6 border border-amber-400/30 animate-border-glow"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3, type: "spring" }}
                >
                  <Crown className="h-4 w-4" />
                  3rd Anniversary • Day 2
                </motion.div>

                <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-4 tracking-tight">
                  <motion.span 
                    className="text-primary block"
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    Enthronement
                  </motion.span>
                  <motion.span 
                    className="text-foreground block"
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    Sunday
                  </motion.span>
                </h1>
                
                <motion.p 
                  className="text-xl md:text-2xl text-accent mb-6 font-light italic"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                >
                  "The Joshua Generation"
                </motion.p>

                <motion.div 
                  className="flex items-center justify-center lg:justify-start gap-2 mb-8"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7 }}
                >
                  <Flag className="h-5 w-5 text-amber-400" />
                  <span className="text-muted-foreground">Raising a generation that takes territories for Christ</span>
                </motion.div>

                {/* Countdown Timer */}
                <div className="mb-8">
                  <p className="text-sm text-muted-foreground mb-4">Event starts in:</p>
                  <CountdownTimer targetDate={eventDate} />
                </div>

                {/* Event Details - Glass Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                  <div className="flex items-center gap-3 p-4 rounded-xl glass-card border border-primary/20">
                    <Calendar className="h-5 w-5 text-primary" />
                    <div className="text-left">
                      <p className="text-xs text-muted-foreground">Date</p>
                      <p className="font-semibold">Sun, Jan 25, 2026</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 rounded-xl glass-card border border-primary/20">
                    <Clock className="h-5 w-5 text-primary" />
                    <div className="text-left">
                      <p className="text-xs text-muted-foreground">Time</p>
                      <p className="font-semibold">2:00 PM</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 rounded-xl glass-card border border-primary/20">
                    <MapPin className="h-5 w-5 text-primary" />
                    <div className="text-left">
                      <p className="text-xs text-muted-foreground">Venue</p>
                      <p className="font-semibold text-sm">378, Ikorodu Road</p>
                    </div>
                  </div>
                </div>

                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
                  <Button 
                    size="lg" 
                    asChild
                    className="rounded-full bg-highlight text-highlight-foreground hover:bg-highlight/90 px-8 shadow-lg hover:shadow-highlight/30 transition-all"
                  >
                    <Link to="/anniversary#register">
                      Register for Anniversary Weekend
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Day 1 Cross-Navigation Banner */}
        <section className="py-6 relative">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="glass-card-strong rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 border border-primary/20"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Also happening on Day 1</p>
                  <h3 className="font-display font-bold text-lg">Future Force: Marketplace Impact</h3>
                </div>
              </div>
              <Button variant="outline" asChild className="rounded-full border-primary/30 hover:bg-primary/10">
                <Link to="/anniversary">
                  View Career Conference
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </motion.div>
          </div>
        </section>

        {/* Speakers Section - Matching Anniversary Style */}
        <section className="py-24 relative">
          <div className="absolute inset-0 discovery-pattern opacity-50" />
          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <motion.span 
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-accent font-semibold text-sm uppercase tracking-wider mb-4 border border-accent/20"
                whileHover={{ scale: 1.05 }}
              >
                <Users className="h-4 w-4" />
                Ministering
              </motion.span>
              <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
                Anointed <span className="text-primary">Ministers</span>
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                Join us as these anointed men and women of God minister the Word with power
              </p>
            </motion.div>

            {/* Host - Featured Large */}
            {speakers.filter(s => s.isHost).map((speaker) => (
              <motion.div
                key={speaker.name}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="max-w-md mx-auto mb-12"
              >
                <div 
                  onClick={() => openSpeakerBio(speaker)}
                  className="glass-card-strong rounded-3xl p-6 text-center hover-lift glow-border cursor-pointer group"
                >
                  <div className="relative mb-6 mx-auto w-40 h-40 md:w-48 md:h-48">
                    <motion.div 
                      className="absolute inset-0 rounded-full bg-gradient-to-br from-primary via-accent to-amber-500 opacity-60 blur-xl"
                      animate={{ scale: [1, 1.1, 1], opacity: [0.4, 0.7, 0.4] }}
                      transition={{ duration: 3, repeat: Infinity }}
                    />
                    <img
                      src={speaker.image}
                      alt={speaker.name}
                      className="relative w-full h-full object-cover object-top rounded-full border-4 border-primary/30 shadow-2xl group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-gradient-to-r from-primary to-accent text-primary-foreground text-sm font-semibold rounded-full shadow-lg">
                      Host
                    </span>
                  </div>
                  <h3 className="text-2xl font-display font-bold mb-1 group-hover:text-accent transition-colors">{speaker.name}</h3>
                  <p className="text-accent font-medium mb-1">{speaker.role}</p>
                  <p className="text-sm text-muted-foreground mb-3">{speaker.organization}</p>
                  <span className="inline-flex items-center gap-1 text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                    <span>View Bio</span>
                    <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </motion.div>
            ))}

            {/* Other Speakers - Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {speakers.filter(s => !s.isHost).map((speaker, index) => (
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
                      {speaker.role === "Guest Minister" && (
                        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-amber-500 text-white text-xs font-medium rounded-full">
                          Guest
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

        {/* About the Theme Section - Matching Anniversary Style */}
        <section className="py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-accent/5 to-amber-500/10" />
          <div className="absolute inset-0 discovery-pattern opacity-30" />
          
          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="max-w-4xl mx-auto text-center"
            >
              <motion.span 
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-amber-400 font-semibold text-sm uppercase tracking-wider mb-6 border border-amber-400/20"
                whileHover={{ scale: 1.05 }}
              >
                <Sparkles className="h-4 w-4" />
                The Theme
              </motion.span>
              <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">
                The Joshua <span className="text-primary">Generation</span>
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed mb-12">
                Just as Joshua led Israel into the Promised Land after Moses, God is raising a generation 
                that will boldly step into new territories, conquer giants, and establish His kingdom 
                in every sphere of influence. This Enthronement Sunday, we declare and celebrate 
                the enthronement of Christ in our hearts, homes, and the marketplace.
              </p>
              
              <div className="grid md:grid-cols-3 gap-6">
                {themePoints.map((point, index) => (
                  <motion.div
                    key={point.title}
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.15 }}
                    whileHover={{ y: -8 }}
                    className="group"
                  >
                    <div className="glass-card-strong p-6 rounded-3xl h-full hover-glow glow-border transition-all duration-500">
                      <motion.div 
                        className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/20 to-primary/20 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform"
                        whileHover={{ rotate: 5 }}
                      >
                        <point.icon className="w-7 h-7 text-amber-400" />
                      </motion.div>
                      <h3 className="font-display font-bold text-xl mb-2 text-amber-400 group-hover:text-accent transition-colors">{point.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {point.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Location Section - Glass Style */}
        <section className="py-16 relative">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="max-w-2xl mx-auto text-center"
            >
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-6">
                Join Us at <span className="text-primary">The Discovery Lagos</span>
              </h2>
              <div className="glass-card-strong p-8 rounded-3xl glow-border">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-4">
                  <MapPin className="h-8 w-8 text-primary" />
                </div>
                <p className="text-xl font-semibold mb-2">
                  378, Ikorodu Road, Maryland
                </p>
                <p className="text-muted-foreground mb-6">
                  (After Maryland BRT Terminal, Lagos)
                </p>
                <Button 
                  variant="outline" 
                  asChild
                  className="rounded-full border-primary/30 hover:bg-primary/10"
                >
                  <a 
                    href="https://maps.google.com/?q=378+Ikorodu+Road+Maryland+Lagos" 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    Get Directions
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </a>
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* CTA Section - Matching Anniversary */}
        <section className="py-24 relative overflow-hidden">
          <div className="absolute inset-0 discovery-pattern" />
          <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
          
          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative rounded-3xl overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-primary via-accent to-primary" />
              <div className="absolute inset-0 bg-[url('/noise.png')] opacity-20" />
              
              <div className="relative p-8 md:p-16 text-center text-white">
                <motion.div 
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 text-white font-semibold mb-6 border border-white/20"
                  whileHover={{ scale: 1.05 }}
                >
                  <Crown className="w-4 h-4" />
                  <span>Enthronement Sunday</span>
                </motion.div>
                
                <h2 className="text-3xl md:text-5xl font-display font-bold mb-4">
                  Be Part of History
                </h2>
                <p className="text-lg opacity-90 max-w-2xl mx-auto mb-8">
                  This Enthronement Sunday marks a pivotal moment for The Discovery Lagos. 
                  Come celebrate 3 years of God's faithfulness and step into a new season of impact.
                </p>
                <p className="text-sm opacity-75 mb-8">
                  One registration covers both Day 1 (Career Conference) and Day 2 (Enthronement Sunday)
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
                    <Button 
                      size="lg" 
                      variant="secondary"
                      asChild
                      className="rounded-full bg-white text-primary hover:bg-white/90 px-8"
                    >
                      <Link to="/anniversary#register">
                        Register Now
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </motion.div>
                  <Button 
                    size="lg" 
                    variant="outline"
                    asChild
                    className="rounded-full border-white/30 text-white hover:bg-white/10"
                  >
                    <Link to="/events">
                      See All Events
                    </Link>
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </div>

      {/* Speaker Bio Dialog - Same as Anniversary */}
      <Dialog open={isBioDialogOpen} onOpenChange={setIsBioDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-background/95 backdrop-blur-xl border border-white/10">
          {selectedSpeaker && (
            <>
              <DialogHeader className="text-center pb-4">
                <div className="relative mx-auto w-32 h-32 md:w-40 md:h-40 mb-4">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary via-accent to-amber-500 opacity-50 blur-xl" />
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
                  <p className="text-muted-foreground text-center italic">
                    Bio coming soon...
                  </p>
                )}

                {selectedSpeaker.linkedIn && (
                  <div className="flex justify-center pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-full border-primary/30 hover:bg-primary/10"
                      onClick={() => window.open(selectedSpeaker.linkedIn, '_blank')}
                    >
                      <Linkedin className="w-4 h-4 mr-2" />
                      Connect on LinkedIn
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

export default EnthronementSunday;

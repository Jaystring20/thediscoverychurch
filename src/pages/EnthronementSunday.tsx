import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Calendar, MapPin, Clock, ArrowLeft, Users, Sparkles, Crown, Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MainLayout } from "@/components/layout/MainLayout";
import { CountdownTimer } from "@/components/CountdownTimer";
import enthronementFlier from "@/assets/enthronement-sunday-flier.png";
import speakerDotunOyawoye from "@/assets/speaker-dotun-oyawoye.jpg";
import pastorElijahSamuel from "@/assets/pastor-elijah-samuel.jpg";

// Placeholder for speakers whose images will be provided
const speakerPlaceholder = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face";

const speakers = [
  {
    name: "Pastor Emmanuel Aihevba",
    role: "Guest Minister",
    image: speakerPlaceholder, // Will be replaced with actual image
    description: "A dynamic minister of the gospel with a powerful anointing for the Word."
  },
  {
    name: "Pastor Dotun Oyawoye",
    role: "National Lead Pastor, The Discovery",
    image: speakerDotunOyawoye,
    description: "Leading The Discovery to impact the marketplace with kingdom values."
  },
  {
    name: "Minister Seundede",
    role: "Worship Leader",
    image: speakerPlaceholder, // Will be replaced with actual image
    description: "Anointed worship leader leading us into God's presence."
  },
  {
    name: "Pastor Elijah Samuel",
    role: "Host • Lead Pastor, The Discovery Lagos",
    image: pastorElijahSamuel,
    description: "Passionate about raising the Joshua Generation in Lagos."
  },
];

const EnthronementSunday = () => {
  const eventDate = new Date("2026-01-25T14:00:00");
  
  return (
    <MainLayout>
      <div className="min-h-screen bg-background">
        {/* Hero Section with Flier */}
        <section className="relative py-12 md:py-20 overflow-hidden">
          {/* Background Gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-green-900/30 via-background to-background" />
          
          {/* Animated Orbs */}
          <motion.div
            className="absolute top-20 left-10 w-72 h-72 rounded-full bg-green-500/20 blur-[100px]"
            animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <motion.div
            className="absolute bottom-20 right-10 w-56 h-56 rounded-full bg-accent/20 blur-[80px]"
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.4, 0.2, 0.4] }}
            transition={{ duration: 10, repeat: Infinity }}
          />

          <div className="container mx-auto px-4 relative z-10">
            {/* Back Button */}
            <motion.div 
              className="mb-8"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Button 
                variant="ghost" 
                size="sm" 
                asChild
                className="hover:bg-green-500/10"
              >
                <Link to="/events">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Events
                </Link>
              </Button>
            </motion.div>

            <div className="grid lg:grid-cols-2 gap-8 md:gap-12 items-center">
              {/* Flier Image */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6 }}
                className="relative order-2 lg:order-1"
              >
                <div className="relative rounded-2xl overflow-hidden shadow-2xl">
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
                <motion.div 
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/20 border border-green-500/30 text-green-400 text-sm font-semibold mb-6"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3, type: "spring" }}
                >
                  <Crown className="h-4 w-4" />
                  3rd Anniversary Special Service
                </motion.div>

                <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-4">
                  <span className="text-green-400">Enthronement</span>
                  <br />
                  <span className="text-foreground">Sunday</span>
                </h1>
                
                <p className="text-xl md:text-2xl text-muted-foreground mb-6 font-light italic">
                  "The Joshua Generation"
                </p>

                <div className="flex items-center justify-center lg:justify-start gap-2 mb-8">
                  <Flag className="h-5 w-5 text-green-400" />
                  <span className="text-muted-foreground">Raising a generation that takes territories for Christ</span>
                </div>

                {/* Countdown Timer */}
                <div className="mb-8">
                  <p className="text-sm text-muted-foreground mb-4">Event starts in:</p>
                  <CountdownTimer targetDate={eventDate} />
                </div>

                {/* Event Details */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-green-500/10 border border-green-500/20">
                    <Calendar className="h-5 w-5 text-green-400" />
                    <div className="text-left">
                      <p className="text-xs text-muted-foreground">Date</p>
                      <p className="font-semibold">Sun, Jan 25, 2026</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-green-500/10 border border-green-500/20">
                    <Clock className="h-5 w-5 text-green-400" />
                    <div className="text-left">
                      <p className="text-xs text-muted-foreground">Time</p>
                      <p className="font-semibold">2:00 PM</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-green-500/10 border border-green-500/20">
                    <MapPin className="h-5 w-5 text-green-400" />
                    <div className="text-left">
                      <p className="text-xs text-muted-foreground">Venue</p>
                      <p className="font-semibold text-sm">378, Ikorodu Road</p>
                    </div>
                  </div>
                </div>

                <Button 
                  size="lg" 
                  asChild
                  className="rounded-full bg-green-500 hover:bg-green-600 text-white px-8"
                >
                  <Link to="/anniversary">
                    Register for Anniversary Weekend
                  </Link>
                </Button>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Speakers Section */}
        <section className="py-16 md:py-24 bg-gradient-to-b from-background via-green-950/10 to-background">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/20 border border-green-500/30 text-green-400 text-sm font-semibold mb-6">
                <Users className="h-4 w-4" />
                Ministering
              </span>
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
                Anointed <span className="text-green-400">Ministers</span>
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Join us as these anointed men and women of God minister the Word with power
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {speakers.map((speaker, index) => (
                <motion.div
                  key={speaker.name}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="group"
                >
                  <div className="relative rounded-2xl overflow-hidden bg-gradient-to-b from-green-900/30 to-background border border-green-500/20 hover:border-green-500/40 transition-all duration-300">
                    {/* Speaker Image */}
                    <div className="aspect-square overflow-hidden">
                      <img 
                        src={speaker.image} 
                        alt={speaker.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
                    </div>
                    
                    {/* Speaker Info */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 text-center">
                      <h3 className="font-display font-bold text-lg text-foreground mb-1">
                        {speaker.name}
                      </h3>
                      <p className="text-sm text-green-400 font-medium">
                        {speaker.role}
                      </p>
                    </div>

                    {/* Host Badge */}
                    {speaker.role.includes("Host") && (
                      <div className="absolute top-4 right-4">
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-500 text-white">
                          HOST
                        </span>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Note about missing images */}
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-center text-xs text-muted-foreground mt-8"
            >
              * Speaker images for Pastor Emmanuel Aihevba and Minister Seundede will be updated soon
            </motion.p>
          </div>
        </section>

        {/* About the Theme Section */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="max-w-4xl mx-auto text-center"
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/20 border border-green-500/30 text-green-400 text-sm font-semibold mb-6">
                <Sparkles className="h-4 w-4" />
                The Theme
              </span>
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-6">
                The Joshua <span className="text-green-400">Generation</span>
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed mb-8">
                Just as Joshua led Israel into the Promised Land after Moses, God is raising a generation 
                that will boldly step into new territories, conquer giants, and establish His kingdom 
                in every sphere of influence. This Enthronement Sunday, we declare and celebrate 
                the enthronement of Christ in our hearts, homes, and the marketplace.
              </p>
              
              <div className="grid md:grid-cols-3 gap-6 mt-12">
                <div className="p-6 rounded-2xl bg-green-500/10 border border-green-500/20">
                  <h3 className="font-display font-bold text-xl mb-2 text-green-400">Take Territory</h3>
                  <p className="text-sm text-muted-foreground">
                    Be empowered to advance and possess your God-given inheritance
                  </p>
                </div>
                <div className="p-6 rounded-2xl bg-green-500/10 border border-green-500/20">
                  <h3 className="font-display font-bold text-xl mb-2 text-green-400">Stand Strong</h3>
                  <p className="text-sm text-muted-foreground">
                    Build unshakeable faith that withstands every challenge
                  </p>
                </div>
                <div className="p-6 rounded-2xl bg-green-500/10 border border-green-500/20">
                  <h3 className="font-display font-bold text-xl mb-2 text-green-400">Lead Boldly</h3>
                  <p className="text-sm text-muted-foreground">
                    Rise as a leader who impacts your generation for Christ
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Location Section */}
        <section className="py-16 bg-gradient-to-b from-background to-green-950/20">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="max-w-2xl mx-auto text-center"
            >
              <h2 className="text-2xl md:text-3xl font-display font-bold mb-6">
                Join Us at <span className="text-green-400">The Discovery Lagos</span>
              </h2>
              <div className="p-6 rounded-2xl bg-card/50 border border-green-500/20">
                <MapPin className="h-8 w-8 text-green-400 mx-auto mb-4" />
                <p className="text-lg font-semibold mb-2">
                  378, Ikorodu Road, Maryland
                </p>
                <p className="text-muted-foreground mb-4">
                  (After Maryland BRT Terminal, Lagos)
                </p>
                <Button 
                  variant="outline" 
                  asChild
                  className="rounded-full border-green-500/30 hover:bg-green-500/10"
                >
                  <a 
                    href="https://maps.google.com/?q=378+Ikorodu+Road+Maryland+Lagos" 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    Get Directions
                  </a>
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative rounded-3xl overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-green-600 via-green-500 to-green-600" />
              <div className="absolute inset-0 bg-[url('/noise.png')] opacity-20" />
              
              <div className="relative p-8 md:p-16 text-center text-white">
                <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
                  Be Part of History
                </h2>
                <p className="text-lg opacity-90 max-w-2xl mx-auto mb-8">
                  This Enthronement Sunday marks a pivotal moment for The Discovery Lagos. 
                  Come celebrate 3 years of God's faithfulness and step into a new season of impact.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button 
                    size="lg" 
                    variant="secondary"
                    asChild
                    className="rounded-full bg-white text-green-600 hover:bg-white/90"
                  >
                    <Link to="/anniversary">
                      Register Now
                    </Link>
                  </Button>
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
    </MainLayout>
  );
};

export default EnthronementSunday;

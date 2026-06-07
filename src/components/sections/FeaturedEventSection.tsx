import { motion } from "framer-motion";
import { Calendar, MapPin, Clock, Users, ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import enthronementFlier from "@/assets/enthronement-flier-cropped.png";

export const FeaturedEventSection = () => {
  const { data: featuredEvent, isLoading } = useQuery({
    queryKey: ['featured-event'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('is_featured', true)
        .gte('start_date', new Date().toISOString())
        .order('start_date', { ascending: true })
        .limit(1)
        .single();
      
      if (error && error.code !== 'PGRST116') throw error;
      return data;
    }
  });

  if (isLoading) {
    return (
      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="h-96 bg-card/50 rounded-3xl animate-pulse" />
        </div>
      </section>
    );
  }

  if (!featuredEvent) return null;

  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-accent/5" />
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative"
        >
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            {/* Image */}
            <motion.div 
              className="relative group"
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 200 }}
            >
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <img 
                  src={featuredEvent.image_url || enthronementFlier} 
                  alt={featuredEvent.title}
                  className="w-full h-80 lg:h-[500px] object-cover object-top"
                />
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
              </div>

              {/* Badge */}
              <motion.div 
                className="absolute top-4 left-4 bg-accent text-accent-foreground px-4 py-2 rounded-full font-semibold text-sm"
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                Featured Event
              </motion.div>
            </motion.div>

            {/* Content */}
            <div className="lg:pl-8">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2, duration: 0.6 }}
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary mb-6">
                  <Calendar className="h-4 w-4" />
                  <span className="text-sm font-medium">
                    {format(new Date(featuredEvent.start_date), 'EEEE, MMMM d, yyyy')}
                  </span>
                </div>

                <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
                  {featuredEvent.title}
                </h2>

                <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                  {featuredEvent.description}
                </p>

                {/* Event details */}
                <div className="grid sm:grid-cols-2 gap-4 mb-8">
                  <div className="flex items-center gap-3 p-4 bg-card/50 backdrop-blur-sm rounded-xl border border-border/50">
                    <div className="p-2 bg-accent/10 rounded-lg">
                      <Clock className="h-5 w-5 text-accent" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Time</p>
                      <p className="font-semibold">{format(new Date(featuredEvent.start_date), 'h:mm a')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-card/50 backdrop-blur-sm rounded-xl border border-border/50">
                    <div className="p-2 bg-secondary/10 rounded-lg">
                      <MapPin className="h-5 w-5 text-secondary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Location</p>
                      <p className="font-semibold line-clamp-1">{featuredEvent.location || 'TBA'}</p>
                    </div>
                  </div>
                </div>

                {/* CTAs */}
                <div className="flex flex-wrap gap-4">
                  {(featuredEvent as any).registration_url ? (
                    <Button
                      asChild
                      size="lg"
                      className="rounded-full bg-highlight text-highlight-foreground hover:bg-highlight/90 group"
                    >
                      <a href={(featuredEvent as any).registration_url} target="_blank" rel="noopener noreferrer">
                        Register Now
                        <ArrowUpRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </a>
                    </Button>
                  ) : (
                    <Button
                      asChild
                      size="lg"
                      className="rounded-full bg-highlight text-highlight-foreground hover:bg-highlight/90 group"
                    >
                      <Link to="/events">
                        RSVP Now
                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </Button>
                  )}
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="rounded-full border-primary/30 hover:border-primary"
                  >
                    <Link to="/events">
                      <Users className="mr-2 h-4 w-4" />
                      See Who's Going
                    </Link>
                  </Button>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

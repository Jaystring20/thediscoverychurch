import { motion } from "framer-motion";
import { Calendar, MapPin, Clock, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";

export const UpcomingEventsPreview = () => {
  const { data: events, isLoading } = useQuery({
    queryKey: ['upcoming-events-preview'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .gte('start_date', new Date().toISOString())
        .order('start_date', { ascending: true })
        .limit(4);
      
      if (error) throw error;
      return data;
    }
  });

  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/5 to-background" />
      <motion.div 
        className="absolute top-20 right-10 w-72 h-72 bg-accent/10 rounded-full blur-3xl"
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 8, repeat: Infinity }}
      />
      <motion.div 
        className="absolute bottom-20 left-10 w-80 h-80 bg-primary/10 rounded-full blur-3xl"
        animate={{ scale: [1.2, 1, 1.2], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 10, repeat: Infinity }}
      />

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <motion.div 
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent mb-6"
            whileHover={{ scale: 1.05 }}
          >
            <Calendar className="h-4 w-4" />
            <span className="text-sm font-medium">Upcoming Events</span>
          </motion.div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Don't Miss <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent via-primary to-secondary">What's Next</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Join us for powerful gatherings, life-changing encounters, and community experiences
          </p>
        </motion.div>

        {/* Events Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-64 bg-card/50 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {events?.map((event, index) => {
              const isCampMeeting = event.title.toLowerCase().includes('camp meeting');
              const isAnniversary = event.title.toLowerCase().includes('anniversary');
              const linkTo = isCampMeeting ? '/camp-meeting' : isAnniversary ? '/anniversary' : `/events/${event.id}`;
              
              return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 50, rotateY: -15 }}
                whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15, duration: 0.6, type: "spring" }}
              >
                <Link to={linkTo}>
                  <motion.div
                    className="group relative h-full bg-card/40 backdrop-blur-xl border border-border/50 rounded-2xl overflow-hidden cursor-pointer"
                    whileHover={{ 
                      y: -12, 
                      scale: 1.03,
                      boxShadow: "0 25px 50px -12px hsl(var(--primary) / 0.25)",
                    }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  >
                    {/* Animated border */}
                    <motion.div 
                      className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none"
                      style={{
                        background: "linear-gradient(45deg, hsl(var(--primary)), hsl(var(--accent)), hsl(var(--secondary)), hsl(var(--primary)))",
                        backgroundSize: "300% 300%",
                        padding: "2px",
                      }}
                      animate={{
                        backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                      }}
                      transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    />
                    
                    {/* Thumbnail Image */}
                    <div className="relative h-32 w-full overflow-hidden">
                      {event.image_url ? (
                        <img 
                          src={event.image_url} 
                          alt={event.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary/20 via-accent/20 to-secondary/20 flex items-center justify-center">
                          <Calendar className="h-10 w-10 text-primary/40" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-card via-card/50 to-transparent" />
                      
                      {/* Date badge overlay */}
                      <div className="absolute top-3 left-3">
                        <div className="inline-flex flex-col items-center bg-background/90 backdrop-blur-sm border border-primary/20 rounded-xl px-3 py-1.5 shadow-lg">
                          <span className="text-xl font-bold text-primary">
                            {format(new Date(event.start_date), 'd')}
                          </span>
                          <span className="text-xs uppercase text-primary/80">
                            {format(new Date(event.start_date), 'MMM')}
                          </span>
                        </div>
                      </div>
                      
                      {event.is_featured && (
                        <motion.div 
                          className="absolute top-3 right-3 bg-highlight text-highlight-foreground p-1.5 rounded-full shadow-lg"
                          animate={{ rotate: [0, 15, -15, 0] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          <Sparkles className="h-3 w-3" />
                        </motion.div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <h3 className="font-bold text-lg mb-3 group-hover:text-primary transition-colors line-clamp-2">
                        {event.title}
                      </h3>
                      
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-accent" />
                          <span>{format(new Date(event.start_date), 'h:mm a')}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-secondary" />
                          <span className="line-clamp-1">{event.location || 'TBA'}</span>
                        </div>
                      </div>

                      {/* Hover arrow */}
                      <motion.div 
                        className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100"
                        initial={{ x: -10 }}
                        whileHover={{ x: 0 }}
                      >
                        <ArrowRight className="h-5 w-5 text-primary" />
                      </motion.div>
                    </div>
                  </motion.div>
                </Link>
              </motion.div>
              );
            })}
          </div>
        )}

        {/* CTA */}
        <motion.div 
          className="text-center mt-12"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
        >
          <Button 
            asChild 
            size="lg" 
            variant="outline"
            className="rounded-full border-primary/30 hover:border-primary hover:bg-primary/5 group"
          >
            <Link to="/events">
              View All Events
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

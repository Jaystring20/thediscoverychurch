import { motion } from "framer-motion";
import { Play, Clock, Eye, ArrowRight, Mic2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import testimonyImg from "@/assets/testimony-moment.jpg";

export const LatestSermonsSection = () => {
  const { data: sermons, isLoading } = useQuery({
    queryKey: ['latest-sermons'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sermons')
        .select('*')
        .order('published_date', { ascending: false })
        .limit(4);
      
      if (error) throw error;
      return data;
    }
  });

  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-primary/5 to-background" />
      <motion.div 
        className="absolute top-40 left-20 w-96 h-96 bg-secondary/10 rounded-full blur-3xl"
        animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
        transition={{ duration: 15, repeat: Infinity }}
      />
      <motion.div 
        className="absolute bottom-20 right-20 w-80 h-80 bg-accent/10 rounded-full blur-3xl"
        animate={{ x: [0, -30, 0], y: [0, 20, 0] }}
        transition={{ duration: 12, repeat: Infinity }}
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
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 border border-secondary/20 text-secondary mb-6"
            whileHover={{ scale: 1.05 }}
          >
            <Mic2 className="h-4 w-4" />
            <span className="text-sm font-medium">Latest Messages</span>
          </motion.div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Fresh <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary via-primary to-accent">Word</span> For Your Week
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Catch up on powerful messages that will transform your perspective and ignite your faith
          </p>
        </motion.div>

        {/* Sermons Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-80 bg-card/50 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {sermons?.map((sermon, index) => (
              <motion.div
                key={sermon.id}
                initial={{ opacity: 0, y: 40, scale: 0.9 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.12, duration: 0.5, type: "spring" }}
              >
                <motion.div
                  className="group relative h-full bg-card/40 backdrop-blur-xl border border-border/50 rounded-2xl overflow-hidden cursor-pointer"
                  whileHover={{ 
                    y: -10, 
                    rotateY: 5,
                    boxShadow: "0 30px 60px -15px hsl(var(--secondary) / 0.3)",
                  }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  {/* Thumbnail */}
                  <div className="relative h-48 overflow-hidden">
                    <motion.img 
                      src={sermon.thumbnail_url || testimonyImg} 
                      alt={sermon.title}
                      className="w-full h-full object-cover"
                      whileHover={{ scale: 1.15 }}
                      transition={{ duration: 0.6 }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-card/50 to-transparent" />
                    
                    {/* Play button */}
                    <motion.div 
                      className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      whileHover={{ scale: 1.1 }}
                    >
                      <div className="w-14 h-14 bg-highlight/90 rounded-full flex items-center justify-center cursor-pointer shadow-lg shadow-highlight/30">
                        <Play className="h-6 w-6 text-highlight-foreground fill-current ml-0.5" />
                      </div>
                    </motion.div>

                    {/* Duration badge */}
                    {sermon.duration_minutes && (
                      <div className="absolute bottom-3 right-3 bg-background/80 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {sermon.duration_minutes} min
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    {sermon.series_name && (
                      <span className="text-xs font-medium text-primary uppercase tracking-wider">
                        {sermon.series_name}
                      </span>
                    )}
                    <h3 className="font-bold text-lg mt-2 mb-2 group-hover:text-primary transition-colors line-clamp-2">
                      {sermon.title}
                    </h3>
                    
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>{sermon.speaker}</span>
                      {sermon.view_count && sermon.view_count > 0 && (
                        <span className="flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {sermon.view_count}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Featured indicator */}
                  {sermon.is_featured && (
                    <div className="absolute top-3 left-3 bg-accent text-accent-foreground px-2 py-1 rounded-full text-xs font-semibold">
                      Featured
                    </div>
                  )}
                </motion.div>
              </motion.div>
            ))}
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
            className="rounded-full border-secondary/30 hover:border-secondary hover:bg-secondary/5 group"
          >
            <Link to="/worship">
              Browse All Messages
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

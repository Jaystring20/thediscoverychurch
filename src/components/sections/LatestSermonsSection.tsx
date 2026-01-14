import { motion } from "framer-motion";
import { Play, ArrowRight, Mic2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";

// Discovery Lagos Sermons
const latestSermons = [
  { id: "k_xxR6IAjuM", title: "Sunday Service", channel: "The Discovery Lagos" },
  { id: "5Oi2K2I758A", title: "Sunday Service", channel: "The Discovery Lagos" },
  { id: "DBYlOYh9ue4", title: "Sunday Service", channel: "The Discovery Lagos" },
  { id: "eXdMLqwX3-E", title: "Sunday Service", channel: "The Discovery Lagos" },
];

export const LatestSermonsSection = () => {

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
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {latestSermons.map((sermon, index) => (
            <motion.div
              key={sermon.id}
              initial={{ opacity: 0, y: 40, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.12, duration: 0.5, type: "spring" }}
            >
              <motion.a
                href={`https://www.youtube.com/watch?v=${sermon.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative h-full bg-card/40 backdrop-blur-xl border border-border/50 rounded-2xl overflow-hidden cursor-pointer block"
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
                    src={`https://img.youtube.com/vi/${sermon.id}/mqdefault.jpg`} 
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
                    <div className="w-14 h-14 bg-red-600 rounded-full flex items-center justify-center cursor-pointer shadow-lg shadow-red-600/30">
                      <Play className="h-6 w-6 text-white fill-white ml-0.5" />
                    </div>
                  </motion.div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <Badge variant="outline" className="text-xs mb-2">
                    {sermon.channel}
                  </Badge>
                  <h3 className="font-bold text-lg mt-2 mb-2 group-hover:text-primary transition-colors line-clamp-2">
                    {sermon.title}
                  </h3>
                </div>
              </motion.a>
            </motion.div>
          ))}
        </div>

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

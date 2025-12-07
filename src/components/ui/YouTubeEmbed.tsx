import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play } from "lucide-react";
import videoThumbnail from "@/assets/video-thumbnail.jpg";

interface YouTubeEmbedProps {
  videoId: string;
  title?: string;
  customThumbnail?: string;
}

export const YouTubeEmbed = ({ videoId, title = "YouTube video", customThumbnail }: YouTubeEmbedProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const thumbnailUrl = customThumbnail || videoThumbnail;

  return (
    <motion.div
      className="relative w-full rounded-2xl overflow-hidden"
      initial={{ opacity: 0, scale: 0.95, x: 30 }}
      whileInView={{ opacity: 1, scale: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, type: "spring" }}
    >
      {/* Animated glow border */}
      <motion.div
        className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-primary via-accent to-secondary opacity-70 blur-md"
        animate={{
          backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
        }}
        transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
        style={{ backgroundSize: "200% 200%" }}
      />
      
      {/* Inner glow pulse */}
      <motion.div
        className="absolute -inset-2 rounded-3xl bg-gradient-to-r from-accent/40 via-primary/40 to-secondary/40 blur-xl"
        animate={{
          opacity: [0.4, 0.7, 0.4],
          scale: [1, 1.02, 1],
        }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />
      
      {/* Video container with glassmorphism */}
      <div className="relative bg-card/80 backdrop-blur-xl rounded-2xl p-1 border border-white/10">
        <div className="relative w-full aspect-video rounded-xl overflow-hidden">
          <AnimatePresence mode="wait">
            {!isPlaying ? (
              <motion.div
                key="thumbnail"
                className="absolute inset-0 cursor-pointer group"
                onClick={() => setIsPlaying(true)}
                initial={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                transition={{ duration: 0.4 }}
              >
                {/* Thumbnail image */}
                <img
                  src={thumbnailUrl}
                  alt={title}
                  className="w-full h-full object-cover"
                />
                
                {/* Dark overlay */}
                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors duration-300" />
                
                {/* Play button */}
                <motion.div
                  className="absolute inset-0 flex items-center justify-center"
                  whileHover={{ scale: 1.05 }}
                >
                  <motion.div
                    className="relative"
                    animate={{
                      scale: [1, 1.1, 1],
                    }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  >
                    {/* Glow ring */}
                    <div className="absolute -inset-4 rounded-full bg-gradient-to-r from-primary via-accent to-secondary opacity-60 blur-lg group-hover:opacity-80 transition-opacity" />
                    
                    {/* Button background */}
                    <div className="relative w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-2xl group-hover:shadow-primary/50 transition-shadow duration-300">
                      <Play className="w-8 h-8 md:w-10 md:h-10 text-primary-foreground fill-current ml-1" />
                    </div>
                  </motion.div>
                </motion.div>
                
                {/* Watch now text */}
                <motion.div
                  className="absolute bottom-4 left-1/2 -translate-x-1/2"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <span className="px-4 py-2 rounded-full bg-background/80 backdrop-blur-sm text-sm font-medium text-foreground border border-border/50">
                    Click to watch
                  </span>
                </motion.div>
              </motion.div>
            ) : (
              <motion.iframe
                key="video"
                src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&autoplay=1`}
                title={title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};
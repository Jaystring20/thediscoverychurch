import { motion } from "framer-motion";
import { Radio, Play, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";

export const LiveStreamBanner = () => {
  const [isLive, setIsLive] = useState(false);
  
  // Simulate live stream check - in production, this would check actual stream status
  useEffect(() => {
    // For demo purposes, you can toggle this to show the banner
    const checkLiveStatus = () => {
      // This could be replaced with an actual API call
      const simulateLive = false; // Set to true to show the banner
      setIsLive(simulateLive);
    };
    
    checkLiveStatus();
    const interval = setInterval(checkLiveStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  if (!isLive) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden"
    >
      <div className="bg-gradient-to-r from-accent via-primary to-secondary py-4">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <motion.div 
                className="flex items-center gap-2 bg-destructive/90 text-destructive-foreground px-3 py-1.5 rounded-full"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Radio className="h-4 w-4" />
                <span className="text-sm font-bold uppercase tracking-wider">Live Now</span>
              </motion.div>
              <div className="text-primary-foreground">
                <p className="font-semibold">Sunday Celebration Service</p>
                <p className="text-sm opacity-90">Join thousands worshipping together</p>
              </div>
            </div>
            <Button 
              asChild
              className="bg-background text-foreground hover:bg-background/90 rounded-full group"
            >
              <Link to="/worship">
                <Play className="h-4 w-4 mr-2 fill-current" />
                Watch Live
                <ExternalLink className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
      
      {/* Animated background elements */}
      <motion.div 
        className="absolute inset-0 pointer-events-none"
        initial={{ opacity: 0.3 }}
        animate={{ opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <div className="absolute top-0 left-1/4 w-32 h-32 bg-highlight/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-40 h-40 bg-accent/20 rounded-full blur-3xl" />
      </motion.div>
    </motion.div>
  );
};

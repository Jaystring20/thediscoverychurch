import { motion } from "framer-motion";
import { Download, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import marketplaceCover from "@/assets/marketplace-manual-cover.png";

type MarketplaceManualCarouselProps = {
  fileUrl: string;
  title: string;
  subtitle?: string;
};

export function MarketplaceManualCarousel({
  fileUrl,
  title,
  subtitle,
}: MarketplaceManualCarouselProps) {
  return (
    <div className="w-full">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="relative max-w-4xl mx-auto"
      >
        {/* Cover Image Card */}
        <div className="relative rounded-2xl overflow-hidden border border-primary/20 glass-card-strong glow-border group">
          {/* Glow effect on hover */}
          <motion.div
            className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-primary/30 via-accent/20 to-primary/30 opacity-0 group-hover:opacity-100 blur-2xl transition-opacity duration-500 -z-10"
          />
          
          {/* Cover Image */}
          <img 
            src={marketplaceCover} 
            alt={title}
            className="w-full h-auto object-cover"
          />
        </div>
        
        {/* Download Button and subtitle BELOW the card */}
        <div className="flex flex-col items-center gap-3 mt-6">
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button
              size="lg"
              asChild
              className="rounded-full px-8 gap-2 shadow-lg shadow-primary/25"
            >
              <a href={fileUrl} download="Marketplace-Impact-Manual.pdf" target="_blank" rel="noreferrer">
                <Download className="h-5 w-5" />
                Download Full Manual (15 slides)
              </a>
            </Button>
          </motion.div>
          
          {/* Alternative view link */}
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="gap-2 text-muted-foreground hover:text-foreground"
          >
            <a href={fileUrl} target="_blank" rel="noreferrer">
              <FileText className="h-4 w-4" />
              View in Browser
            </a>
          </Button>
          
          {subtitle && (
            <p className="text-sm text-muted-foreground text-center max-w-md px-4">
              {subtitle}
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}

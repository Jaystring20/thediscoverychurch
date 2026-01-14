import { motion } from "framer-motion";
import { Mail, Send, Instagram, Youtube, Facebook, Twitter, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { toast } from "sonner";

const socialLinks = [
  { icon: Instagram, href: "#", label: "Instagram", color: "hover:text-pink-500" },
  { icon: Youtube, href: "#", label: "YouTube", color: "hover:text-red-500" },
  { icon: Facebook, href: "#", label: "Facebook", color: "hover:text-blue-500" },
  { icon: Twitter, href: "#", label: "Twitter", color: "hover:text-sky-500" },
];

export const NewsletterSection = () => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      toast.error("Please enter your email address");
      return;
    }

    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast.success("Welcome to The Discovery! Check your inbox for updates.");
    setEmail("");
    setIsLoading(false);
  };

  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-primary/5 to-background" />
      <motion.div 
        className="absolute top-0 left-1/4 w-80 h-80 bg-accent/10 rounded-full blur-3xl"
        animate={{ y: [0, 30, 0] }}
        transition={{ duration: 8, repeat: Infinity }}
      />
      <motion.div 
        className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl"
        animate={{ y: [0, -30, 0] }}
        transition={{ duration: 10, repeat: Infinity }}
      />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, type: "spring", stiffness: 100 }}
            className="bg-card/40 backdrop-blur-xl border border-border/50 rounded-3xl p-8 md:p-12 relative overflow-hidden"
          >
            {/* Animated gradient border */}
            <motion.div 
              className="absolute inset-0 rounded-3xl opacity-50"
              style={{
                background: "linear-gradient(45deg, hsl(var(--highlight)), hsl(var(--primary)), hsl(var(--accent)), hsl(var(--highlight)))",
                backgroundSize: "400% 400%",
                padding: "1px",
              }}
              animate={{
                backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
              }}
              transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            />
            <div className="absolute inset-[1px] bg-card rounded-3xl" />
            <div className="grid md:grid-cols-2 gap-12 items-center relative z-10">
              {/* Left - Content */}
              <div>
                <motion.div 
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-highlight/10 border border-highlight/20 text-highlight mb-6"
                  whileHover={{ scale: 1.05 }}
                >
                  <Mail className="h-4 w-4" />
                  <span className="text-sm font-medium">Stay Connected</span>
                </motion.div>
                
                <h2 className="text-3xl md:text-4xl font-bold mb-4">
                  Never Miss a <span className="text-transparent bg-clip-text bg-gradient-to-r from-highlight via-primary to-accent">Beat</span>
                </h2>
                
                <p className="text-muted-foreground mb-6">
                  Subscribe to get the latest updates on events, sermons, community news, 
                  and exclusive content delivered straight to your inbox.
                </p>

                {/* Social Links */}
                <div className="flex gap-3">
                  {socialLinks.map((social) => (
                    <motion.a
                      key={social.label}
                      href={social.href}
                      className={`p-3 bg-card/60 border border-border/50 rounded-xl text-muted-foreground ${social.color} transition-colors`}
                      whileHover={{ y: -4, scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <social.icon className="h-5 w-5" />
                    </motion.a>
                  ))}
                </div>
              </div>

              {/* Right - Form */}
              <div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="relative">
                    <Input
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-14 pl-5 pr-14 rounded-full bg-background/50 border-border/50 focus:border-primary text-base"
                    />
                    <Button
                      type="submit"
                      size="icon"
                      disabled={isLoading}
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-highlight text-highlight-foreground hover:bg-highlight/90"
                    >
                      {isLoading ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        >
                          <Send className="h-4 w-4" />
                        </motion.div>
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground text-center">
                    By subscribing, you agree to receive emails from The Discovery. 
                    Unsubscribe anytime.
                  </p>
                </form>

                {/* Quick Links */}
                <div className="mt-8 pt-8 border-t border-border/30">
                  <p className="text-sm font-medium mb-4">Quick Contact</p>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p>📍 Lagos, Nigeria</p>
                    <p>📧 thediscoverymaryland@gmail.com</p>
                    <p>📱 +234 701 2739625</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

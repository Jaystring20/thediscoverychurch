import { motion, AnimatePresence } from "framer-motion";
import { Quote, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import futureForceTeam from "@/assets/future-force-team.jpg";

const testimonials = [
  {
    id: 1,
    quote: "The Discovery changed my life! I went from feeling lost and purposeless to discovering my identity in Christ and my calling. The community here is genuine — not just Sunday friends, but real family.",
    author: "Oluwaseun Adeyemi",
    role: "Young Professional",
    branch: "Lagos",
    image: futureForceTeam,
  },
  {
    id: 2,
    quote: "I was skeptical about church, but The Discovery felt different. No pretense, no pressure — just authentic people pursuing God together. My missional community has become my second family.",
    author: "Chidinma Okafor",
    role: "University Student",
    branch: "Lagos",
    image: futureForceTeam,
  },
  {
    id: 3,
    quote: "Being part of The Discovery has transformed how I see faith. It's not about religious routines — it's about real relationship with God and genuine community. I've never grown so much spiritually!",
    author: "Emeka Nwosu",
    role: "Entrepreneur",
    branch: "Lagos",
    image: futureForceTeam,
  },
  {
    id: 4,
    quote: "What I love about The Discovery is the balance of depth and fun. We tackle hard questions, grow in discipleship, but also celebrate life together. This is what church should be!",
    author: "Aisha Bello",
    role: "Creative Professional",
    branch: "Lagos",
    image: futureForceTeam,
  },
];

export const TestimonialsCarousel = () => {
  const [current, setCurrent] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    if (!autoPlay) return;
    
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % testimonials.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [autoPlay]);

  const next = () => {
    setAutoPlay(false);
    setCurrent((prev) => (prev + 1) % testimonials.length);
  };

  const prev = () => {
    setAutoPlay(false);
    setCurrent((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-accent/5 to-background" />
      <motion.div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl"
        animate={{ scale: [1, 1.1, 1], rotate: [0, 180, 360] }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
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
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-highlight/10 border border-highlight/20 text-highlight mb-6"
            whileHover={{ scale: 1.05 }}
          >
            <Star className="h-4 w-4 fill-current" />
            <span className="text-sm font-medium">Real Stories</span>
          </motion.div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Lives <span className="text-transparent bg-clip-text bg-gradient-to-r from-highlight via-accent to-primary">Transformed</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Hear from people whose lives have been changed through The Discovery movement
          </p>
        </motion.div>

        {/* Carousel */}
        <div className="max-w-4xl mx-auto relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 100, rotateY: 20, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, rotateY: 0, scale: 1 }}
              exit={{ opacity: 0, x: -100, rotateY: -20, scale: 0.9 }}
              transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="relative"
            >
              <div className="bg-card/40 backdrop-blur-xl border border-border/50 rounded-3xl p-8 md:p-12">
                {/* Quote icon */}
                <motion.div 
                  className="absolute -top-6 left-8 w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center"
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <Quote className="h-6 w-6 text-white" />
                </motion.div>

                {/* Quote */}
                <blockquote className="text-xl md:text-2xl font-medium leading-relaxed mb-8 mt-4">
                  "{testimonials[current].quote}"
                </blockquote>

                {/* Author */}
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-primary/30">
                    <img 
                      src={testimonials[current].image} 
                      alt={testimonials[current].author}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-bold text-lg">{testimonials[current].author}</p>
                    <p className="text-muted-foreground">
                      {testimonials[current].role} • {testimonials[current].branch} Branch
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <Button
              variant="outline"
              size="icon"
              onClick={prev}
              className="rounded-full border-primary/30 hover:border-primary hover:bg-primary/5"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>

            {/* Dots */}
            <div className="flex gap-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setAutoPlay(false);
                    setCurrent(index);
                  }}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    index === current 
                      ? 'w-8 bg-primary' 
                      : 'w-2 bg-primary/30 hover:bg-primary/50'
                  }`}
                />
              ))}
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={next}
              className="rounded-full border-primary/30 hover:border-primary hover:bg-primary/5"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

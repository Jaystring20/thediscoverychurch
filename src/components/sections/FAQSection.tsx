import { motion } from "framer-motion";
import { HelpCircle, Plus, Minus } from "lucide-react";
import { useState } from "react";

const faqs = [
  {
    question: "What is The Discovery?",
    answer: "The Discovery is a movement of young people passionate about authentic faith. We're more than a church — we're a community committed to real relationships with God and each other, intentional discipleship, and living out our faith boldly in every area of life.",
  },
  {
    question: "What are Missional Communities?",
    answer: "Missional Communities are small groups of 6-12 people who do life together throughout the week. They're designed for deeper relationships, accountability, and spiritual growth. Each community meets regularly for fellowship, prayer, Bible study, and to support each other's journey.",
  },
  {
    question: "Where can I find a Discovery branch?",
    answer: "We currently have 6 branches across Nigeria: Lagos (our pilot), UI (Ibadan), Bodija, Ring Road (Ibadan), Ago-Iwoye, and Ekiti. You can explore our locations on the interactive map on this page and find the branch closest to you.",
  },
  {
    question: "Do I need to be a Christian to attend?",
    answer: "Absolutely not! The Discovery welcomes everyone — seekers, skeptics, and believers alike. Whether you're exploring faith for the first time or looking for a community to grow deeper in your relationship with God, there's a place for you here.",
  },
  {
    question: "How do I get connected?",
    answer: "Getting connected is easy! Start by attending any of our Sunday services or events. You can also join a Missional Community to experience authentic community life. Simply create an account on this platform to explore communities and events near you.",
  },
  {
    question: "What is PPEGG?",
    answer: "PPEGG stands for Prayer, Play, Eat, Grow, and Go Together. These are the five core rhythms that shape life in our Missional Communities at The Discovery. Every community gathers to pray together, play and enjoy fellowship, eat and share meals, grow through Scripture, and go together on mission.",
  },
];

export const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-accent/5 to-background" />
      <motion.div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl"
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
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
            <HelpCircle className="h-4 w-4" />
            <span className="text-sm font-medium">Got Questions?</span>
          </motion.div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Frequently Asked <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent via-primary to-secondary">Questions</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Everything you need to know about The Discovery movement
          </p>
        </motion.div>

        {/* FAQ Accordion */}
        <div className="max-w-3xl mx-auto space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30, y: 20 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08, duration: 0.5, type: "spring" }}
            >
              <motion.div
                className={`bg-card/40 backdrop-blur-xl border rounded-2xl overflow-hidden transition-all duration-300 ${
                  openIndex === index 
                    ? 'border-primary/30 shadow-lg shadow-primary/10' 
                    : 'border-border/50 hover:border-primary/20'
                }`}
                whileHover={{ 
                  scale: openIndex === index ? 1 : 1.02,
                  boxShadow: "0 20px 40px -15px hsl(var(--accent) / 0.2)",
                }}
                whileTap={{ scale: 0.98 }}
              >
                <button
                  onClick={() => setOpenIndex(openIndex === index ? null : index)}
                  className="w-full p-6 flex items-center justify-between text-left"
                >
                  <span className="font-semibold text-lg pr-4">{faq.question}</span>
                  <motion.div
                    animate={{ rotate: openIndex === index ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                    className={`flex-shrink-0 p-2 rounded-full ${
                      openIndex === index 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-primary/10 text-primary'
                    }`}
                  >
                    {openIndex === index ? (
                      <Minus className="h-4 w-4" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                  </motion.div>
                </button>
                
                <motion.div
                  initial={false}
                  animate={{
                    height: openIndex === index ? "auto" : 0,
                    opacity: openIndex === index ? 1 : 0,
                  }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <div className="px-6 pb-6">
                    <p className="text-muted-foreground leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </motion.div>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

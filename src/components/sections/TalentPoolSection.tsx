import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import banner from "@/assets/talent-pool-banner.jpg";

// Home page invitation to the Talent Pool and the opportunities board.
export function TalentPoolSection() {
  return (
    <section className="relative py-20">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          className="glass-card grid items-center gap-8 overflow-hidden rounded-3xl p-6 md:grid-cols-2 md:p-10"
        >
          <div className="overflow-hidden rounded-2xl border border-primary/20 shadow-xl shadow-primary/10">
            <img
              src={banner}
              alt="The Discovery Marketplace Talent Pool"
              width={1600}
              height={900}
              loading="lazy"
              className="aspect-video w-full object-cover"
            />
          </div>
          <div className="space-y-5">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">The Discovery Marketplace</p>
            <h2 className="font-display text-3xl font-bold md:text-4xl">Your gifts, connected to opportunities</h2>
            <p className="text-lg text-muted-foreground">
              Jobs, gigs, collaborations and mentoring come through our community every week. Join the Talent Pool and we'll match
              you when something fits. It takes about 3 minutes.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full">
                <Link to="/talent-pool">
                  Join the Talent Pool
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full">
                <Link to="/talent-pool/opportunities">
                  <Briefcase className="mr-2 h-4 w-4" />
                  See opportunities
                </Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
